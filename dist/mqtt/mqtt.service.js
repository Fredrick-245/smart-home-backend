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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var MqttService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MqttService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const mqtt_1 = __importDefault(require("mqtt"));
const rxjs_1 = require("rxjs");
const mqtt_topics_enum_1 = require("./mqtt-topics.enum");
const device_state_record_schema_1 = require("../devices/schemas/device-state-record.schema");
const devices_tokens_1 = require("../devices/devices.tokens");
const COMMAND_TOPIC_REGEX = /^smarthome\/(lights|fans|curtains)\/([^/]+)\/command$/;
let MqttService = class MqttService {
    static { MqttService_1 = this; }
    config;
    moduleRef;
    logger = new common_1.Logger(MqttService_1.name);
    client = null;
    inbound$ = new rxjs_1.Subject();
    lastApplied = new Map();
    lastSyncRequestAtMs = 0;
    static SYNC_DEBOUNCE_MS = 1000;
    devices;
    gateway;
    constructor(config, moduleRef) {
        this.config = config;
        this.moduleRef = moduleRef;
    }
    onModuleInit() {
        try {
            this.devices = this.moduleRef.get(devices_tokens_1.DEVICES_SERVICE_TOKEN, { strict: false });
            this.gateway = this.moduleRef.get(devices_tokens_1.DEVICES_GATEWAY_TOKEN, { strict: false });
        }
        catch (err) {
            const m = err instanceof Error ? err.message : String(err);
            this.logger.warn(`Could not resolve DevicesService / DevicesGateway: ${m}. ` +
                `Incoming MQTT commands won't be persisted or broadcast.`);
        }
        const raw = this.config.get('MQTT_BROKER_URL')?.trim();
        if (!raw) {
            this.logger.warn('MQTT_BROKER_URL is unset; skipping MQTT (set URL to enable).');
            return;
        }
        const url = this.resolveBrokerUrl(raw);
        if (!url) {
            this.logger.error(`MQTT_BROKER_URL is invalid. Use mqtt://host:port or mqtts://host:port (TLS). You may omit the scheme and use host:port — mqtt:// is assumed.`);
            return;
        }
        this.connect(url);
    }
    async onModuleDestroy() {
        await this.disconnect();
        this.inbound$.complete();
    }
    isConnected() {
        return this.client?.connected === true;
    }
    publish(topic, message, options) {
        const c = this.client;
        if (!c?.connected) {
            return Promise.reject(new Error('MQTT client is not connected'));
        }
        return new Promise((resolve, reject) => {
            c.publish(String(topic), message, options ?? {}, (err) => {
                if (err)
                    reject(err);
                else
                    resolve();
            });
        });
    }
    subscribe(topic, qos = 0) {
        const c = this.client;
        if (!c?.connected) {
            return Promise.reject(new Error('MQTT client is not connected'));
        }
        return new Promise((resolve, reject) => {
            c.subscribe(String(topic), { qos }, (err) => {
                if (err)
                    reject(err);
                else {
                    this.logger.log(`Subscribed: ${topic} (qos ${qos})`);
                    resolve();
                }
            });
        });
    }
    connect(url) {
        const opts = {
            reconnectPeriod: 4000,
            connectTimeout: 30_000,
        };
        const username = this.config.get('MQTT_USERNAME')?.trim();
        const password = this.config.get('MQTT_PASSWORD');
        if (username)
            opts.username = username;
        if (password !== undefined && password !== '')
            opts.password = password;
        const clientId = this.config.get('MQTT_CLIENT_ID')?.trim();
        opts.clientId =
            clientId && clientId.length > 0
                ? clientId
                : `smarthome-api-${process.pid}`;
        this.client = mqtt_1.default.connect(url, opts);
        this.client.on('connect', () => {
            this.logger.log(`MQTT connected to ${this.maskUrl(url)}`);
            void this.applyInitialSubscriptions();
        });
        this.client.on('message', (topic, payload) => {
            if (topic === mqtt_topics_enum_1.MQTT_TOPIC_SENSOR_BME280) {
                const text = payload.toString('utf8');
                this.logger.log(`[${mqtt_topics_enum_1.MQTT_TOPIC_SENSOR_BME280}] ${text}`);
            }
            else if (topic === mqtt_topics_enum_1.MQTT_TOPIC_SYNC_REQUEST) {
                void this.handleSyncRequest(payload);
            }
            else {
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
    async handleSyncRequest(payload) {
        const now = Date.now();
        if (now - this.lastSyncRequestAtMs < MqttService_1.SYNC_DEBOUNCE_MS) {
            return;
        }
        this.lastSyncRequestAtMs = now;
        const text = payload.toString('utf8').slice(0, 256);
        this.logger.log(`[MQTT ←] ${mqtt_topics_enum_1.MQTT_TOPIC_SYNC_REQUEST} : ${text || '<empty>'}  → pushing DB state`);
        if (!this.devices) {
            this.logger.warn('Sync request ignored: DevicesService is not resolved yet.');
            return;
        }
        try {
            await this.devices.syncDatabaseStateToHiveMqtt();
        }
        catch (err) {
            const m = err instanceof Error ? err.message : String(err);
            this.logger.warn(`Sync push failed: ${m}`);
        }
    }
    async handleDeviceCommandMessage(topic, payload) {
        const parsed = this.parseCommandTopic(topic);
        if (!parsed)
            return;
        const text = payload.toString('utf8');
        const body = this.parseCommandPayload(text);
        if (!body) {
            this.logger.warn(`[MQTT ←] ${topic} : ${text}  (could not parse payload)`);
            return;
        }
        const key = `${parsed.kind}:${parsed.room}`;
        const last = this.lastApplied.get(key);
        if (last && last.isOn === body.isOn && last.intensity === body.intensity) {
            return;
        }
        this.lastApplied.set(key, body);
        this.logger.log(`[MQTT ←] ${parsed.kind}/${parsed.room.toLowerCase()}: isOn=${body.isOn} intensity=${body.intensity}  (topic=${topic})`);
        if (this.gateway) {
            try {
                this.gateway.broadcastDeviceState({
                    kind: parsed.kind,
                    room: parsed.room,
                    isOn: body.isOn,
                    intensity: body.intensity,
                    ts: Date.now(),
                });
            }
            catch (err) {
                const m = err instanceof Error ? err.message : String(err);
                this.logger.warn(`WS broadcast failed for ${topic}: ${m}`);
            }
        }
        if (this.devices) {
            const dto = {
                room: parsed.room,
                isOn: body.isOn,
                intensity: body.intensity,
            };
            try {
                await this.devices.applyDeviceCommandFromMqtt(this.kindToDeviceType(parsed.kind), dto);
            }
            catch (err) {
                const m = err instanceof Error ? err.message : String(err);
                this.logger.warn(`DB persist failed for ${topic}: ${m}`);
            }
        }
    }
    parseCommandTopic(topic) {
        const m = topic.match(COMMAND_TOPIC_REGEX);
        if (!m)
            return null;
        const kind = m[1];
        let room = null;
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
        if (!room)
            return null;
        return { kind, room };
    }
    parseCommandPayload(text) {
        let body;
        try {
            body = JSON.parse(text);
        }
        catch {
            return null;
        }
        if (!body || typeof body !== 'object')
            return null;
        const obj = body;
        let isOn = null;
        if (typeof obj.isOn === 'boolean') {
            isOn = obj.isOn;
        }
        else if (typeof obj.isOn === 'string') {
            const v = obj.isOn.toLowerCase();
            if (v === 'true' || v === '1' || v === 'on')
                isOn = true;
            else if (v === 'false' || v === '0' || v === 'off')
                isOn = false;
        }
        else if (typeof obj.isOn === 'number') {
            isOn = obj.isOn !== 0;
        }
        let intensity = null;
        const rawI = obj.intensity;
        if (typeof rawI === 'number' && Number.isFinite(rawI)) {
            intensity = rawI;
        }
        else if (typeof rawI === 'string') {
            const n = parseFloat(rawI);
            if (Number.isFinite(n))
                intensity = n;
        }
        if (isOn === null && intensity === null)
            return null;
        if (intensity === null)
            intensity = isOn ? 100 : 0;
        if (isOn === null)
            isOn = intensity > 0;
        intensity = Math.max(0, Math.min(100, Math.round(intensity)));
        return { isOn, intensity };
    }
    kindToDeviceType(kind) {
        switch (kind) {
            case 'lights':
                return device_state_record_schema_1.DeviceStateDeviceType.LIGHT;
            case 'fans':
                return device_state_record_schema_1.DeviceStateDeviceType.FAN;
            case 'curtains':
                return device_state_record_schema_1.DeviceStateDeviceType.CURTAIN;
        }
    }
    async applyInitialSubscriptions() {
        const topics = Object.values(mqtt_topics_enum_1.MqttTopic);
        const c = this.client;
        if (!c)
            return;
        for (const topic of topics) {
            try {
                await new Promise((resolve, reject) => {
                    c.subscribe(topic, { qos: 0 }, (err) => {
                        if (err)
                            reject(err);
                        else
                            resolve();
                    });
                });
                this.logger.log(`Subscribed: ${topic}`);
            }
            catch (e) {
                this.logger.error(`Subscribe failed for ${topic}`, e);
            }
        }
    }
    async disconnect() {
        const c = this.client;
        if (!c)
            return;
        this.client = null;
        await new Promise((resolve) => {
            c.end(false, {}, () => resolve());
        });
        this.logger.log('MQTT disconnected');
    }
    resolveBrokerUrl(raw) {
        let candidate = raw.trim();
        if (!candidate)
            return null;
        if (!/^mqtts?:\/\//i.test(candidate)) {
            if (candidate.includes('://')) {
                this.logger.error(`MQTT_BROKER_URL must start with mqtt:// or mqtts:// (not ${candidate.split('://')[0] ?? 'unknown'}://).`);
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
        }
        catch {
            return null;
        }
    }
    maskUrl(url) {
        try {
            const u = new URL(url);
            if (u.password)
                u.password = '***';
            if (u.username)
                u.username = '***';
            return u.toString();
        }
        catch {
            return '(invalid url)';
        }
    }
};
exports.MqttService = MqttService;
exports.MqttService = MqttService = MqttService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        core_1.ModuleRef])
], MqttService);
//# sourceMappingURL=mqtt.service.js.map