import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import type { IClientOptions, IClientPublishOptions, MqttClient } from 'mqtt';
import mqtt from 'mqtt';
import { Subject } from 'rxjs';
import {
  MQTT_TOPIC_SENSOR_BME280,
  MQTT_TOPIC_SYNC_REQUEST,
  MqttTopic,
} from './mqtt-topics.enum';
// IMPORTANT: keep these as `import type` only. The runtime classes are
// resolved through string tokens via ModuleRef.get below — pulling them in
// as values would create a circular TS module load with DevicesService and
// poison Nest's `design:paramtypes` metadata.
import type { DevicesService } from '../devices/devices.service';
import type { DevicesGateway } from '../devices/devices.gateway';
import type { CreateDeviceRecordDto } from '../devices/dto/create-device-record.dto';
import { DeviceStateDeviceType } from '../devices/schemas/device-state-record.schema';
import type { DeviceRoomName } from '../devices/schemas/device.schema';
import {
  DEVICES_GATEWAY_TOKEN,
  DEVICES_SERVICE_TOKEN,
} from '../devices/devices.tokens';

export type MqttInboundMessage = {
  topic: string;
  payload: Buffer;
};

type CommandKind = 'lights' | 'fans' | 'curtains';

type ParsedCommandTopic = {
  kind: CommandKind;
  room: DeviceRoomName;
};

type ParsedCommandPayload = {
  isOn: boolean;
  intensity: number;
};

const COMMAND_TOPIC_REGEX =
  /^smarthome\/(lights|fans|curtains)\/([^/]+)\/command$/;

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttService.name);
  private client: MqttClient | null = null;

  /** Emits one value per received MQTT message (only while connected). */
  readonly inbound$ = new Subject<MqttInboundMessage>();

  /** Last (isOn, intensity) seen per (kind, room) — drops duplicate spam. */
  private readonly lastApplied = new Map<string, ParsedCommandPayload>();

  /**
   * Last time we honoured a `smarthome/sync/request`. Used to debounce bursts
   * (e.g. an ESP32 reconnecting in a tight loop) so we don't hammer Mongo or
   * HiveMQ with redundant snapshots.
   */
  private lastSyncRequestAtMs = 0;
  private static readonly SYNC_DEBOUNCE_MS = 1000;

  /**
   * Resolved lazily in `onModuleInit` via ModuleRef to avoid a circular
   * DI graph between MqttService and DevicesService/DevicesGateway
   * (DevicesService already injects MqttService for outbound publishes).
   */
  private devices?: DevicesService;
  private gateway?: DevicesGateway;

  constructor(
    private readonly config: ConfigService,
    private readonly moduleRef: ModuleRef,
  ) {}

  onModuleInit(): void {
    try {
      this.devices = this.moduleRef.get<DevicesService>(
        DEVICES_SERVICE_TOKEN,
        { strict: false },
      );
      this.gateway = this.moduleRef.get<DevicesGateway>(
        DEVICES_GATEWAY_TOKEN,
        { strict: false },
      );
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      this.logger.warn(
        `Could not resolve DevicesService / DevicesGateway: ${m}. ` +
          `Incoming MQTT commands won't be persisted or broadcast.`,
      );
    }

    const raw = this.config.get<string>('MQTT_BROKER_URL')?.trim();
    if (!raw) {
      this.logger.warn(
        'MQTT_BROKER_URL is unset; skipping MQTT (set URL to enable).',
      );
      return;
    }
    const url = this.resolveBrokerUrl(raw);
    if (!url) {
      this.logger.error(
        `MQTT_BROKER_URL is invalid. Use mqtt://host:port or mqtts://host:port (TLS). You may omit the scheme and use host:port — mqtt:// is assumed.`,
      );
      return;
    }
    this.connect(url);
  }

  async onModuleDestroy(): Promise<void> {
    await this.disconnect();
    this.inbound$.complete();
  }

  isConnected(): boolean {
    return this.client?.connected === true;
  }

  publish(
    topic: MqttTopic | string,
    message: string | Buffer,
    options?: IClientPublishOptions,
  ): Promise<void> {
    const c = this.client;
    if (!c?.connected) {
      return Promise.reject(new Error('MQTT client is not connected'));
    }
    return new Promise((resolve, reject) => {
      c.publish(String(topic), message, options ?? {}, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  subscribe(topic: MqttTopic | string, qos: 0 | 1 | 2 = 0): Promise<void> {
    const c = this.client;
    if (!c?.connected) {
      return Promise.reject(new Error('MQTT client is not connected'));
    }
    return new Promise((resolve, reject) => {
      c.subscribe(String(topic), { qos }, (err) => {
        if (err) reject(err);
        else {
          this.logger.log(`Subscribed: ${topic} (qos ${qos})`);
          resolve();
        }
      });
    });
  }

  private connect(url: string): void {
    const opts: IClientOptions = {
      reconnectPeriod: 4000,
      connectTimeout: 30_000,
    };

    const username = this.config.get<string>('MQTT_USERNAME')?.trim();
    const password = this.config.get<string>('MQTT_PASSWORD');
    if (username) opts.username = username;
    if (password !== undefined && password !== '') opts.password = password;

    const clientId = this.config.get<string>('MQTT_CLIENT_ID')?.trim();
    opts.clientId =
      clientId && clientId.length > 0
        ? clientId
        : `smarthome-api-${process.pid}`;

    this.client = mqtt.connect(url, opts);

    this.client.on('connect', () => {
      this.logger.log(`MQTT connected to ${this.maskUrl(url)}`);
      void this.applyInitialSubscriptions();
    });

    this.client.on('message', (topic, payload) => {
      if (topic === MQTT_TOPIC_SENSOR_BME280) {
        // Sensor telemetry — keep the existing log path.
        const text = payload.toString('utf8');
        this.logger.log(`[${MQTT_TOPIC_SENSOR_BME280}] ${text}`);
      } else if (topic === MQTT_TOPIC_SYNC_REQUEST) {
        // ESP32 (or any client) is asking us to push the canonical DB state
        // back over MQTT. Replaces the old 5-second reconcile cron.
        void this.handleSyncRequest(payload);
      } else {
        // Device commands (lights / fans / curtains): broadcast to the
        // dashboards over Socket.IO first (UI feels instant), then persist
        // to Mongo. Errors in either step are isolated.
        void this.handleDeviceCommandMessage(topic, payload);
      }
      this.inbound$.next({ topic, payload });
    });

    this.client.on('error', (err) => {
      this.logger.error(err.message);
    });

    this.client.on('close', () => {
      this.logger.warn('MQTT connection closed');
    });

    this.client.on('reconnect', () => {
      this.logger.log('MQTT reconnecting…');
    });
  }

  /**
   * Triggered when an MQTT client publishes to `smarthome/sync/request`.
   * Asks the DevicesService to republish every room's current DB state over
   * MQTT so late-joining devices (notably the ESP32 after a reboot) catch up.
   * Debounced to avoid hammering the broker on flappy reconnects.
   */
  private async handleSyncRequest(payload: Buffer): Promise<void> {
    const now = Date.now();
    if (now - this.lastSyncRequestAtMs < MqttService.SYNC_DEBOUNCE_MS) {
      return;
    }
    this.lastSyncRequestAtMs = now;

    const text = payload.toString('utf8').slice(0, 256);
    this.logger.log(
      `[MQTT ←] ${MQTT_TOPIC_SYNC_REQUEST} : ${text || '<empty>'}  → pushing DB state`,
    );

    if (!this.devices) {
      this.logger.warn(
        'Sync request ignored: DevicesService is not resolved yet.',
      );
      return;
    }
    try {
      await this.devices.syncDatabaseStateToHiveMqtt();
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Sync push failed: ${m}`);
    }
  }

  private async handleDeviceCommandMessage(
    topic: string,
    payload: Buffer,
  ): Promise<void> {
    const parsed = this.parseCommandTopic(topic);
    if (!parsed) return;

    const text = payload.toString('utf8');
    const body = this.parseCommandPayload(text);
    if (!body) {
      this.logger.warn(
        `[MQTT ←] ${topic} : ${text}  (could not parse payload)`,
      );
      return;
    }

    const key = `${parsed.kind}:${parsed.room}`;
    const last = this.lastApplied.get(key);
    if (last && last.isOn === body.isOn && last.intensity === body.intensity) {
      // Duplicate (e.g. retained re-delivery, or pot publishing the same %).
      // Already broadcast and persisted last time — nothing to do.
      return;
    }
    this.lastApplied.set(key, body);

    this.logger.log(
      `[MQTT ←] ${parsed.kind}/${parsed.room.toLowerCase()}: isOn=${body.isOn} intensity=${body.intensity}  (topic=${topic})`,
    );

    // 1) Push to all connected web dashboards FIRST so the UI is instant.
    if (this.gateway) {
      try {
        this.gateway.broadcastDeviceState({
          kind: parsed.kind,
          room: parsed.room,
          isOn: body.isOn,
          intensity: body.intensity,
          ts: Date.now(),
        });
      } catch (err) {
        const m = err instanceof Error ? err.message : String(err);
        this.logger.warn(`WS broadcast failed for ${topic}: ${m}`);
      }
    }

    // 2) Then persist to Mongo (raw record + transition + snapshot).
    if (this.devices) {
      const dto: CreateDeviceRecordDto = {
        room: parsed.room,
        isOn: body.isOn,
        intensity: body.intensity,
      };
      try {
        await this.devices.applyDeviceCommandFromMqtt(
          this.kindToDeviceType(parsed.kind),
          dto,
        );
      } catch (err) {
        const m = err instanceof Error ? err.message : String(err);
        this.logger.warn(`DB persist failed for ${topic}: ${m}`);
      }
    }
  }

  private parseCommandTopic(topic: string): ParsedCommandTopic | null {
    const m = topic.match(COMMAND_TOPIC_REGEX);
    if (!m) return null;
    const kind = m[1] as CommandKind;
    let room: DeviceRoomName | null = null;
    switch (m[2].toLowerCase()) {
      case 'living':
        room = 'Living';
        break;
      case 'kitchen':
        room = 'Kitchen';
        break;
      case 'bedroom':
        room = 'Bedroom';
        break;
    }
    if (!room) return null;
    return { kind, room };
  }

  private parseCommandPayload(text: string): ParsedCommandPayload | null {
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return null;
    }
    if (!body || typeof body !== 'object') return null;
    const obj = body as Record<string, unknown>;

    let isOn: boolean | null = null;
    if (typeof obj.isOn === 'boolean') {
      isOn = obj.isOn;
    } else if (typeof obj.isOn === 'string') {
      const v = obj.isOn.toLowerCase();
      if (v === 'true' || v === '1' || v === 'on') isOn = true;
      else if (v === 'false' || v === '0' || v === 'off') isOn = false;
    } else if (typeof obj.isOn === 'number') {
      isOn = obj.isOn !== 0;
    }

    let intensity: number | null = null;
    const rawI = obj.intensity;
    if (typeof rawI === 'number' && Number.isFinite(rawI)) {
      intensity = rawI;
    } else if (typeof rawI === 'string') {
      const n = parseFloat(rawI);
      if (Number.isFinite(n)) intensity = n;
    }

    if (isOn === null && intensity === null) return null;
    if (intensity === null) intensity = isOn ? 100 : 0;
    if (isOn === null) isOn = intensity > 0;

    intensity = Math.max(0, Math.min(100, Math.round(intensity)));
    return { isOn, intensity };
  }

  private kindToDeviceType(kind: CommandKind): DeviceStateDeviceType {
    switch (kind) {
      case 'lights':
        return DeviceStateDeviceType.LIGHT;
      case 'fans':
        return DeviceStateDeviceType.FAN;
      case 'curtains':
        return DeviceStateDeviceType.CURTAIN;
    }
  }

  private async applyInitialSubscriptions(): Promise<void> {
    const topics = Object.values(MqttTopic) as string[];
    const c = this.client;
    if (!c) return;
    for (const topic of topics) {
      try {
        await new Promise<void>((resolve, reject) => {
          c.subscribe(topic, { qos: 0 }, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
        this.logger.log(`Subscribed: ${topic}`);
      } catch (e) {
        this.logger.error(`Subscribe failed for ${topic}`, e);
      }
    }
  }

  private async disconnect(): Promise<void> {
    const c = this.client;
    if (!c) return;
    this.client = null;
    await new Promise<void>((resolve) => {
      c.end(false, {}, () => resolve());
    });
    this.logger.log('MQTT disconnected');
  }

  /** mqtt.js requires a full URL including mqtt:// or mqtts://. */
  private resolveBrokerUrl(raw: string): string | null {
    let candidate = raw.trim();
    if (!candidate) return null;

    if (!/^mqtts?:\/\//i.test(candidate)) {
      if (candidate.includes('://')) {
        this.logger.error(
          `MQTT_BROKER_URL must start with mqtt:// or mqtts:// (not ${candidate.split('://')[0] ?? 'unknown'}://).`,
        );
        return null;
      }
      candidate = `mqtt://${candidate}`;
    }

    try {
      const u = new URL(candidate);
      if (u.protocol !== 'mqtt:' && u.protocol !== 'mqtts:') {
        return null;
      }
      if (!u.hostname) {
        return null;
      }
      return candidate;
    } catch {
      return null;
    }
  }

  private maskUrl(url: string): string {
    try {
      const u = new URL(url);
      if (u.password) u.password = '***';
      if (u.username) u.username = '***';
      return u.toString();
    } catch {
      return '(invalid url)';
    }
  }
}
