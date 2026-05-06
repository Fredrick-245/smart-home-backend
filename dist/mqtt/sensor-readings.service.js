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
var SensorReadingsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SensorReadingsService = void 0;
const common_1 = require("@nestjs/common");
const mqtt_topics_enum_1 = require("./mqtt-topics.enum");
const mqtt_service_1 = require("./mqtt.service");
function pickNumber(o, keys) {
    for (const k of keys) {
        const v = o[k];
        if (typeof v === 'number' && Number.isFinite(v))
            return v;
        if (typeof v === 'string') {
            const n = parseFloat(v.trim());
            if (Number.isFinite(n))
                return n;
        }
    }
    return null;
}
function parseBme280Payload(text) {
    const trimmed = text.trim();
    if (!trimmed)
        return { temperatureC: null, humidityPct: null };
    try {
        const j = JSON.parse(trimmed);
        const temperatureC = pickNumber(j, [
            'temperature',
            'temperatureC',
            'temp_c',
            'tempC',
            'temp',
            't',
            'c',
        ]);
        const humidityPct = pickNumber(j, [
            'humidity',
            'humidityPct',
            'humidity_pct',
            'hum',
            'h',
            'rh',
        ]);
        return { temperatureC, humidityPct };
    }
    catch {
        return { temperatureC: null, humidityPct: null };
    }
}
let SensorReadingsService = SensorReadingsService_1 = class SensorReadingsService {
    mqtt;
    logger = new common_1.Logger(SensorReadingsService_1.name);
    sub;
    snapshot = {
        temperatureC: null,
        humidityPct: null,
        updatedAt: null,
    };
    constructor(mqtt) {
        this.mqtt = mqtt;
    }
    onModuleInit() {
        this.sub = this.mqtt.inbound$.subscribe((msg) => {
            if (msg.topic !== mqtt_topics_enum_1.MQTT_TOPIC_SENSOR_BME280)
                return;
            const text = msg.payload.toString('utf8');
            const { temperatureC, humidityPct } = parseBme280Payload(text);
            if (temperatureC === null && humidityPct === null) {
                this.logger.debug(`BME280 parse yielded no numbers; raw: ${text}`);
                return;
            }
            this.snapshot = {
                temperatureC,
                humidityPct,
                updatedAt: new Date().toISOString(),
            };
        });
    }
    onModuleDestroy() {
        this.sub?.unsubscribe();
        this.sub = undefined;
    }
    getClimateSnapshot() {
        return { ...this.snapshot };
    }
};
exports.SensorReadingsService = SensorReadingsService;
exports.SensorReadingsService = SensorReadingsService = SensorReadingsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mqtt_service_1.MqttService])
], SensorReadingsService);
//# sourceMappingURL=sensor-readings.service.js.map