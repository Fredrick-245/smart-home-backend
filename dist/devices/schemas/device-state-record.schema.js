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
exports.DeviceStateRecordSchema = exports.DeviceStateRecord = exports.DeviceStateDeviceType = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var DeviceStateDeviceType;
(function (DeviceStateDeviceType) {
    DeviceStateDeviceType["LIGHT"] = "light";
    DeviceStateDeviceType["FAN"] = "fan";
    DeviceStateDeviceType["CURTAIN"] = "curtain";
})(DeviceStateDeviceType || (exports.DeviceStateDeviceType = DeviceStateDeviceType = {}));
let DeviceStateRecord = class DeviceStateRecord {
    deviceType;
    sourceEventId;
    room;
    wasOn;
    isOn;
    intensity;
    createdAt;
    endedAt;
};
exports.DeviceStateRecord = DeviceStateRecord;
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: Object.values(DeviceStateDeviceType),
        required: true,
        index: true,
    }),
    __metadata("design:type", String)
], DeviceStateRecord.prototype, "deviceType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DeviceStateRecord.prototype, "sourceEventId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], DeviceStateRecord.prototype, "room", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Boolean)
], DeviceStateRecord.prototype, "wasOn", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Boolean)
], DeviceStateRecord.prototype, "isOn", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0, max: 100 }),
    __metadata("design:type", Number)
], DeviceStateRecord.prototype, "intensity", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], DeviceStateRecord.prototype, "createdAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, default: null }),
    __metadata("design:type", Object)
], DeviceStateRecord.prototype, "endedAt", void 0);
exports.DeviceStateRecord = DeviceStateRecord = __decorate([
    (0, mongoose_1.Schema)({ collection: 'device_state_records', timestamps: false })
], DeviceStateRecord);
exports.DeviceStateRecordSchema = mongoose_1.SchemaFactory.createForClass(DeviceStateRecord);
exports.DeviceStateRecordSchema.index({
    deviceType: 1,
    room: 1,
    endedAt: 1,
    createdAt: -1,
});
//# sourceMappingURL=device-state-record.schema.js.map