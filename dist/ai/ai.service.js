"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const openai_1 = __importDefault(require("openai"));
const device_state_record_schema_1 = require("../devices/schemas/device-state-record.schema");
const device_schema_1 = require("../devices/schemas/device.schema");
const HISTORY_DAYS = 7;
const HISTORY_LIMIT = 60;
const DEFAULT_MODEL = 'gpt-4o-mini';
const KIND_BY_DEVICE = {
    [device_state_record_schema_1.DeviceStateDeviceType.LIGHT]: 'light',
    [device_state_record_schema_1.DeviceStateDeviceType.FAN]: 'fan',
    [device_state_record_schema_1.DeviceStateDeviceType.CURTAIN]: 'curtain',
};
function clampIntensity(n) {
    if (typeof n !== 'number' || !Number.isFinite(n))
        return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
}
function timeBucket(hour) {
    if (hour >= 5 && hour < 12)
        return 'morning';
    if (hour >= 12 && hour < 17)
        return 'afternoon';
    if (hour >= 17 && hour < 22)
        return 'evening';
    return 'night';
}
let AiService = AiService_1 = class AiService {
    config;
    deviceStateModel;
    logger = new common_1.Logger(AiService_1.name);
    client = null;
    model;
    constructor(config, deviceStateModel) {
        this.config = config;
        this.deviceStateModel = deviceStateModel;
        const apiKey = this.config.get('OPENAI_API_KEY') ??
            this.config.get('OPEN_API_KEY');
        this.model = this.config.get('OPENAI_MODEL') ?? DEFAULT_MODEL;
        if (apiKey) {
            this.client = new openai_1.default({ apiKey });
        }
        else {
            this.logger.warn('OPENAI_API_KEY (or OPEN_API_KEY) is not set — AI mode will fall back to a heuristic scene.');
        }
    }
    async generateScene(body) {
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
                rationale: 'AI key not configured — applied a safe heuristic scene based on the current time of day.',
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
                rationale: (typeof parsed.rationale === 'string' && parsed.rationale.trim()) ||
                    `Scene tuned for ${bucket} based on recent usage patterns.`,
                rooms,
                model: this.model,
            };
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            this.logger.error(`OpenAI scene generation failed: ${msg}`);
            throw new common_1.InternalServerErrorException('Could not generate AI scene right now. Please try again in a moment.');
        }
    }
    async askModel(args) {
        const { now, timezone, localHour, bucket, body, history } = args;
        const client = this.client;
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
            location: body.lat != null && body.lng != null
                ? { lat: body.lat, lng: body.lng }
                : null,
            rooms: device_schema_1.DEVICE_ROOMS,
            historyDays: HISTORY_DAYS,
            historyHint: 'Most recent state changes first. `intensity` is 0-100. `endedAt: null` means still active. Use this to learn habits (when the user typically turns lights/fans on, how open curtains tend to be at this hour, etc.).',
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
        let parsed;
        try {
            parsed = JSON.parse(raw);
        }
        catch {
            throw new Error('OpenAI returned non-JSON content.');
        }
        return parsed;
    }
    normaliseRooms(rooms) {
        const byRoom = new Map();
        for (const r of rooms ?? []) {
            if (r && typeof r.room === 'string') {
                byRoom.set(r.room, r);
            }
        }
        return device_schema_1.DEVICE_ROOMS.map((name) => {
            const r = byRoom.get(name);
            const slot = (s) => {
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
    heuristicScene(bucket) {
        const off = { isOn: false, intensity: 0 };
        if (bucket === 'morning') {
            return device_schema_1.DEVICE_ROOMS.map((room) => ({
                room,
                light: { isOn: true, intensity: room === 'Bedroom' ? 30 : 60 },
                fan: { isOn: false, intensity: 0 },
                curtain: { isOn: true, intensity: 100 },
            }));
        }
        if (bucket === 'afternoon') {
            return device_schema_1.DEVICE_ROOMS.map((room) => ({
                room,
                light: off,
                fan: { isOn: true, intensity: room === 'Kitchen' ? 70 : 50 },
                curtain: { isOn: true, intensity: 100 },
            }));
        }
        if (bucket === 'evening') {
            return device_schema_1.DEVICE_ROOMS.map((room) => ({
                room,
                light: { isOn: true, intensity: room === 'Bedroom' ? 35 : 70 },
                fan: {
                    isOn: room !== 'Bedroom',
                    intensity: room !== 'Bedroom' ? 40 : 0,
                },
                curtain: { isOn: true, intensity: 60 },
            }));
        }
        return device_schema_1.DEVICE_ROOMS.map((room) => ({
            room,
            light: room === 'Bedroom' ? { isOn: true, intensity: 10 } : off,
            fan: off,
            curtain: off,
        }));
    }
    normaliseBucket(v) {
        if (v === 'morning' ||
            v === 'afternoon' ||
            v === 'evening' ||
            v === 'night') {
            return v;
        }
        return null;
    }
    localHour(now, timezone) {
        if (!timezone)
            return now.getUTCHours();
        try {
            const fmt = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone,
                hour12: false,
                hour: '2-digit',
            });
            const part = fmt.format(now);
            const n = parseInt(part, 10);
            if (Number.isFinite(n))
                return ((n % 24) + 24) % 24;
        }
        catch {
        }
        return now.getUTCHours();
    }
    guessTimezoneFromOffset() {
        return 'UTC';
    }
    async loadRecentHistory(now) {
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
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, mongoose_1.InjectModel)(device_state_record_schema_1.DeviceStateRecord.name)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        mongoose_2.Model])
], AiService);
//# sourceMappingURL=ai.service.js.map