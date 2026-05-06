"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevicesModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const light_record_schema_1 = require("./schemas/light-record.schema");
const fan_record_schema_1 = require("./schemas/fan-record.schema");
const curtain_record_schema_1 = require("./schemas/curtain-record.schema");
const device_state_record_schema_1 = require("./schemas/device-state-record.schema");
const device_schema_1 = require("./schemas/device.schema");
const devices_controller_1 = require("./devices.controller");
const devices_service_1 = require("./devices.service");
const analytics_service_1 = require("./analytics.service");
const devices_gateway_1 = require("./devices.gateway");
const devices_tokens_1 = require("./devices.tokens");
let DevicesModule = class DevicesModule {
};
exports.DevicesModule = DevicesModule;
exports.DevicesModule = DevicesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: light_record_schema_1.LightRecord.name, schema: light_record_schema_1.LightRecordSchema },
                { name: fan_record_schema_1.FanRecord.name, schema: fan_record_schema_1.FanRecordSchema },
                { name: curtain_record_schema_1.CurtainRecord.name, schema: curtain_record_schema_1.CurtainRecordSchema },
                { name: device_state_record_schema_1.DeviceStateRecord.name, schema: device_state_record_schema_1.DeviceStateRecordSchema },
                { name: device_schema_1.Device.name, schema: device_schema_1.DeviceSchema },
            ]),
        ],
        controllers: [devices_controller_1.DevicesController],
        providers: [
            devices_service_1.DevicesService,
            analytics_service_1.AnalyticsService,
            devices_gateway_1.DevicesGateway,
            { provide: devices_tokens_1.DEVICES_SERVICE_TOKEN, useExisting: devices_service_1.DevicesService },
            { provide: devices_tokens_1.DEVICES_GATEWAY_TOKEN, useExisting: devices_gateway_1.DevicesGateway },
        ],
        exports: [
            devices_service_1.DevicesService,
            analytics_service_1.AnalyticsService,
            devices_gateway_1.DevicesGateway,
            devices_tokens_1.DEVICES_SERVICE_TOKEN,
            devices_tokens_1.DEVICES_GATEWAY_TOKEN,
        ],
    })
], DevicesModule);
//# sourceMappingURL=devices.module.js.map