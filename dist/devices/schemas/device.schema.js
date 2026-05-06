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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceSchema = exports.Device = exports.RoomDeviceStateSchema = exports.RoomDeviceState = exports.DEVICE_ROOMS = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const device_state_record_schema_1 = require("./device-state-record.schema");
exports.DEVICE_ROOMS = ['Living', 'Kitchen', 'Bedroom'];
let RoomDeviceState = class RoomDeviceState {
    room;
    isOn;
    intensity;
};
exports.RoomDeviceState = RoomDeviceState;
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: [...exports.DEVICE_ROOMS],
        required: true,
    }),
    __metadata("design:type", String)
], RoomDeviceState.prototype, "room", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: false }),
    __metadata("design:type", Boolean)
], RoomDeviceState.prototype, "isOn", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0, min: 0, max: 100 }),
    __metadata("design:type", Number)
], RoomDeviceState.prototype, "intensity", void 0);
exports.RoomDeviceState = RoomDeviceState = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], RoomDeviceState);
exports.RoomDeviceStateSchema = mongoose_1.SchemaFactory.createForClass(RoomDeviceState);
let Device = class Device {
    deviceType;
    rooms;
};
exports.Device = Device;
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: Object.values(device_state_record_schema_1.DeviceStateDeviceType),
        required: true,
    }),
    __metadata("design:type", String)
], Device.prototype, "deviceType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [exports.RoomDeviceStateSchema], required: true }),
    __metadata("design:type", Array)
], Device.prototype, "rooms", void 0);
exports.Device = Device = __decorate([
    (0, mongoose_1.Schema)({ collection: 'devices', timestamps: true, versionKey: false })
], Device);
exports.DeviceSchema = mongoose_1.SchemaFactory.createForClass(Device);
exports.DeviceSchema.index({ deviceType: 1 }, { unique: true });
//# sourceMappingURL=device.schema.js.map