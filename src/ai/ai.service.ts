import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import OpenAI from 'openai';
import {
  DeviceStateDeviceType,
  DeviceStateRecord,
  DeviceStateRecordDocument,
} from '../devices/schemas/device-state-record.schema';
import { DEVICE_ROOMS } from '../devices/schemas/device.schema';
import { AiSceneRequestDto } from './dto/ai-scene-request.dto';
import {
  AiRoomSceneDto,
  AiSceneResponseDto,
} from './dto/ai-scene-response.dto';

const HISTORY_DAYS = 7;
const HISTORY_LIMIT = 60;
const DEFAULT_MODEL = 'gpt-4o-mini';

type SlotKind = 'light' | 'fan' | 'curtain';

const KIND_BY_DEVICE: Record<DeviceStateDeviceType, SlotKind> = {
  [DeviceStateDeviceType.LIGHT]: 'light',
  [DeviceStateDeviceType.FAN]: 'fan',
  [DeviceStateDeviceType.CURTAIN]: 'curtain',
};

type HistoryRow = {
  room: string;
  kind: SlotKind;
  isOn: boolean;
  intensity: number;
  startedAt: string;
  endedAt: string | null;
};

type ModelRoomScene = {
  room: string;
  light: { isOn: boolean; intensity: number };
  fan: { isOn: boolean; intensity: number };
  curtain: { isOn: boolean; intensity: number };
};

type ModelResponse = {
  timeOfDay?: string;
  rationale?: string;
  rooms?: ModelRoomScene[];
};

function clampIntensity(n: unknown): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function timeBucket(
  hour: number,
): 'morning' | 'afternoon' | 'evening' | 'night' {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private client: OpenAI | null = null;
  private readonly model: string;

  constructor(
    private readonly config: ConfigService,
    @InjectModel(DeviceStateRecord.name)
    private readonly deviceStateModel: Model<DeviceStateRecordDocument>,
  ) {
    const apiKey =
      this.config.get<string>('OPENAI_API_KEY') ??
      this.config.get<string>('OPEN_API_KEY');
    this.model = this.config.get<string>('OPENAI_MODEL') ?? DEFAULT_MODEL;
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    } else {
      this.logger.warn(
        'OPENAI_API_KEY (or OPEN_API_KEY) is not set — AI mode will fall back to a heuristic scene.',
      );
    }
  }

  async generateScene(body: AiSceneRequestDto): Promise<AiSceneResponseDto> {
    const now = new Date();
    const timezone = body.timezone ?? this.guessTimezoneFromOffset();
    const localHour = this.localHour(now, timezone);
    const bucket = timeBucket(localHour);
    const history = await this.loadRecentHistory(now);

    if (!this.client) {
      const fallback = this.heuristicScene(bucket);
      return {
        generatedAt: now.toISOString(),
        timeOfDay: bucket,
        rationale:
          'AI key not configured — applied a safe heuristic scene based on the current time of day.',
        rooms: fallback,
        model: 'heuristic-fallback',
      };
    }

    try {
      const parsed = await this.askModel({
        now,
        timezone,
        localHour,
        bucket,
        body,
        history,
      });
      const rooms = this.normaliseRooms(parsed.rooms ?? []);
      return {
        generatedAt: now.toISOString(),
        timeOfDay: this.normaliseBucket(parsed.timeOfDay) ?? bucket,
        rationale:
          (typeof parsed.rationale === 'string' && parsed.rationale.trim()) ||
          `Scene tuned for ${bucket} based on recent usage patterns.`,
        rooms,
        model: this.model,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`OpenAI scene generation failed: ${msg}`);
      throw new InternalServerErrorException(
        'Could not generate AI scene right now. Please try again in a moment.',
      );
    }
  }

  private async askModel(args: {
    now: Date;
    timezone: string;
    localHour: number;
    bucket: 'morning' | 'afternoon' | 'evening' | 'night';
    body: AiSceneRequestDto;
    history: HistoryRow[];
  }): Promise<ModelResponse> {
    const { now, timezone, localHour, bucket, body, history } = args;
    const client = this.client!;

    const system = [
      'You are the brain of a 3-room smart home (Living, Kitchen, Bedroom).',
      'For each room you decide three devices: light, fan, curtain.',
      'Each device has { isOn: boolean, intensity: integer 0-100 }. Curtains: intensity = how open (0 closed, 100 fully open).',
      "Reason about the time of day, the user's location (latitude/longitude / timezone) and their recent usage history.",
      'Prefer comfort + energy savings: lights low or off in daylight, fans only when warm/active hours, curtains open during the day, closed at night.',
      'Bedroom should be quieter at night (dim warm light, fan low or off, curtains closed).',
      'Output STRICTLY a JSON object that matches the requested schema. No prose outside JSON.',
    ].join(' ');

    const schemaHint = {
      timeOfDay: 'morning|afternoon|evening|night',
      rationale: 'short string (<= 200 chars) explaining the scene',
      rooms: [
        {
          room: 'Living|Kitchen|Bedroom',
          light: { isOn: 'boolean', intensity: 'integer 0-100' },
          fan: { isOn: 'boolean', intensity: 'integer 0-100' },
          curtain: { isOn: 'boolean', intensity: 'integer 0-100' },
        },
      ],
    };

    const user = {
      nowUtc: now.toISOString(),
      timezone,
      localHour24: localHour,
      timeOfDay: bucket,
      location:
        body.lat != null && body.lng != null
          ? { lat: body.lat, lng: body.lng }
          : null,
      rooms: DEVICE_ROOMS,
      historyDays: HISTORY_DAYS,
      historyHint:
        'Most recent state changes first. `intensity` is 0-100. `endedAt: null` means still active. Use this to learn habits (when the user typically turns lights/fans on, how open curtains tend to be at this hour, etc.).',
      history,
      requestedSchema: schemaHint,
    };

    const completion = await client.chat.completions.create({
      model: this.model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          content: JSON.stringify(user),
        },
      ],
    });

    const raw = completion.choices?.[0]?.message?.content ?? '{}';
    let parsed: ModelResponse;
    try {
      parsed = JSON.parse(raw) as ModelResponse;
    } catch {
      throw new Error('OpenAI returned non-JSON content.');
    }
    return parsed;
  }

  private normaliseRooms(rooms: ModelRoomScene[]): AiRoomSceneDto[] {
    const byRoom = new Map<string, ModelRoomScene>();
    for (const r of rooms ?? []) {
      if (r && typeof r.room === 'string') {
        byRoom.set(r.room, r);
      }
    }
    return DEVICE_ROOMS.map((name) => {
      const r = byRoom.get(name);
      const slot = (s?: { isOn?: unknown; intensity?: unknown }) => {
        const intensity = clampIntensity(s?.intensity);
        const isOn = typeof s?.isOn === 'boolean' ? s.isOn : intensity > 0;
        return {
          isOn: isOn && intensity > 0 ? true : isOn,
          intensity: isOn ? intensity : 0,
        };
      };
      return {
        room: name,
        light: slot(r?.light),
        fan: slot(r?.fan),
        curtain: slot(r?.curtain),
      };
    });
  }

  private heuristicScene(
    bucket: 'morning' | 'afternoon' | 'evening' | 'night',
  ): AiRoomSceneDto[] {
    const off = { isOn: false, intensity: 0 };
    if (bucket === 'morning') {
      return DEVICE_ROOMS.map((room) => ({
        room,
        light: { isOn: true, intensity: room === 'Bedroom' ? 30 : 60 },
        fan: { isOn: false, intensity: 0 },
        curtain: { isOn: true, intensity: 100 },
      }));
    }
    if (bucket === 'afternoon') {
      return DEVICE_ROOMS.map((room) => ({
        room,
        light: off,
        fan: { isOn: true, intensity: room === 'Kitchen' ? 70 : 50 },
        curtain: { isOn: true, intensity: 100 },
      }));
    }
    if (bucket === 'evening') {
      return DEVICE_ROOMS.map((room) => ({
        room,
        light: { isOn: true, intensity: room === 'Bedroom' ? 35 : 70 },
        fan: {
          isOn: room !== 'Bedroom',
          intensity: room !== 'Bedroom' ? 40 : 0,
        },
        curtain: { isOn: true, intensity: 60 },
      }));
    }
    return DEVICE_ROOMS.map((room) => ({
      room,
      light: room === 'Bedroom' ? { isOn: true, intensity: 10 } : off,
      fan: off,
      curtain: off,
    }));
  }

  private normaliseBucket(
    v: unknown,
  ): 'morning' | 'afternoon' | 'evening' | 'night' | null {
    if (
      v === 'morning' ||
      v === 'afternoon' ||
      v === 'evening' ||
      v === 'night'
    ) {
      return v;
    }
    return null;
  }

  private localHour(now: Date, timezone: string | undefined): number {
    if (!timezone) return now.getUTCHours();
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour12: false,
        hour: '2-digit',
      });
      const part = fmt.format(now);
      const n = parseInt(part, 10);
      if (Number.isFinite(n)) return ((n % 24) + 24) % 24;
    } catch {
      /* fall through */
    }
    return now.getUTCHours();
  }

  private guessTimezoneFromOffset(): string {
    return 'UTC';
  }

  private async loadRecentHistory(now: Date): Promise<HistoryRow[]> {
    const since = new Date(now.getTime() - HISTORY_DAYS * 86_400_000);
    const docs = await this.deviceStateModel
      .find({
        $or: [{ createdAt: { $gte: since } }, { endedAt: null }],
      })
      .sort({ createdAt: -1 })
      .limit(HISTORY_LIMIT)
      .lean()
      .exec();
    return docs.map((d) => ({
      room: d.room,
      kind: KIND_BY_DEVICE[d.deviceType],
      isOn: d.isOn,
      intensity: d.intensity,
      startedAt: new Date(d.createdAt).toISOString(),
      endedAt: d.endedAt ? new Date(d.endedAt).toISOString() : null,
    }));
  }
}
