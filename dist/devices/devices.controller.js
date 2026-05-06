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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevicesController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const sensor_readings_service_1 = require("../mqtt/sensor-readings.service");
const devices_service_1 = require("./devices.service");
const analytics_service_1 = require("./analytics.service");
const create_device_record_dto_1 = require("./dto/create-device-record.dto");
const analytics_responses_dto_1 = require("./dto/analytics-responses.dto");
const device_record_created_dto_1 = require("./dto/device-record-created.dto");
const climate_snapshot_dto_1 = require("./dto/climate-snapshot.dto");
const devices_state_dto_1 = require("./dto/devices-state.dto");
const DAYS_QUERY = {
    name: 'days',
    required: false,
    enum: ['1', '7', '14', '30'],
    description: 'Rolling window in days (default 7)',
};
let DevicesController = class DevicesController {
    devices;
    analytics;
    sensorReadings;
    constructor(devices, analytics, sensorReadings) {
        this.devices = devices;
        this.analytics = analytics;
        this.sensorReadings = sensorReadings;
    }
    currentState() {
        return this.devices.getCurrentDevicesState();
    }
    climateSnapshot() {
        return this.sensorReadings.getClimateSnapshot();
    }
    createLight(dto) {
        return this.devices.createLightRecord(dto);
    }
    createFan(dto) {
        return this.devices.createFanRecord(dto);
    }
    createCurtain(dto) {
        return this.devices.createCurtainRecord(dto);
    }
    lightAnalytics(days) {
        return this.analytics.getLightAnalytics(days);
    }
    fanAnalytics(days) {
        return this.analytics.getFanAnalytics(days);
    }
    curtainAnalytics(days) {
        return this.analytics.getCurtainAnalytics(days);
    }
    summary(days) {
        return this.analytics.getDashboardSummary(days);
    }
};
exports.DevicesController = DevicesController;
__decorate([
    (0, common_1.Get)('current'),
    (0, swagger_1.ApiOperation)({
        summary: 'Current device state for all rooms',
        description: 'Source of truth for lights, fans, and curtains (on/off and intensity per room).',
    }),
    (0, swagger_1.ApiOkResponse)({ type: devices_state_dto_1.CurrentDevicesStateDto }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "currentState", null);
__decorate([
    (0, common_1.Get)('sensors/climate'),
    (0, swagger_1.ApiOperation)({
        summary: 'Latest indoor temperature and humidity',
        description: 'Last values received on MQTT topic smarthome/sensors/bme280 (JSON with temperature / humidity fields). Null until a message arrives.',
    }),
    (0, swagger_1.ApiOkResponse)({ type: climate_snapshot_dto_1.ClimateSnapshotDto }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", climate_snapshot_dto_1.ClimateSnapshotDto)
], DevicesController.prototype, "climateSnapshot", null);
__decorate([
    (0, common_1.Post)('lights'),
    (0, swagger_1.ApiOperation)({ summary: 'Log a light state sample' }),
    (0, swagger_1.ApiBody)({ type: create_device_record_dto_1.CreateDeviceRecordDto }),
    (0, swagger_1.ApiOkResponse)({ type: device_record_created_dto_1.DeviceRecordCreatedDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_device_record_dto_1.CreateDeviceRecordDto]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "createLight", null);
__decorate([
    (0, common_1.Post)('fans'),
    (0, swagger_1.ApiOperation)({ summary: 'Log a fan state sample' }),
    (0, swagger_1.ApiBody)({ type: create_device_record_dto_1.CreateDeviceRecordDto }),
    (0, swagger_1.ApiOkResponse)({ type: device_record_created_dto_1.DeviceRecordCreatedDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_device_record_dto_1.CreateDeviceRecordDto]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "createFan", null);
__decorate([
    (0, common_1.Post)('curtains'),
    (0, swagger_1.ApiOperation)({ summary: 'Log a curtain state sample' }),
    (0, swagger_1.ApiBody)({ type: create_device_record_dto_1.CreateDeviceRecordDto }),
    (0, swagger_1.ApiOkResponse)({ type: device_record_created_dto_1.DeviceRecordCreatedDto }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_device_record_dto_1.CreateDeviceRecordDto]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "createCurtain", null);
__decorate([
    (0, common_1.Get)('lights/analytics'),
    (0, swagger_1.ApiOperation)({ summary: 'Light usage and energy analytics' }),
    (0, swagger_1.ApiQuery)(DAYS_QUERY),
    (0, swagger_1.ApiOkResponse)({ type: analytics_responses_dto_1.LightAnalyticsDto }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "lightAnalytics", null);
__decorate([
    (0, common_1.Get)('fans/analytics'),
    (0, swagger_1.ApiOperation)({ summary: 'Fan runtime analytics' }),
    (0, swagger_1.ApiQuery)(DAYS_QUERY),
    (0, swagger_1.ApiOkResponse)({ type: analytics_responses_dto_1.FanAnalyticsDto }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "fanAnalytics", null);
__decorate([
    (0, common_1.Get)('curtains/analytics'),
    (0, swagger_1.ApiOperation)({ summary: 'Curtain open-time analytics' }),
    (0, swagger_1.ApiQuery)(DAYS_QUERY),
    (0, swagger_1.ApiOkResponse)({ type: analytics_responses_dto_1.CurtainAnalyticsDto }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "curtainAnalytics", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, swagger_1.ApiOperation)({ summary: 'Dashboard summary across device types' }),
    (0, swagger_1.ApiQuery)(DAYS_QUERY),
    (0, swagger_1.ApiOkResponse)({ type: analytics_responses_dto_1.DashboardSummaryDto }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DevicesController.prototype, "summary", null);
exports.DevicesController = DevicesController = __decorate([
    (0, swagger_1.ApiTags)('Devices'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('devices'),
    __metadata("design:paramtypes", [devices_service_1.DevicesService,
        analytics_service_1.AnalyticsService,
        sensor_readings_service_1.SensorReadingsService])
], DevicesController);
//# sourceMappingURL=devices.controller.js.map