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
exports.CurrentDevicesStateDto = exports.RoomDeviceStateDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class RoomDeviceStateDto {
    room;
    isOn;
    intensity;
    static _OPENAPI_METADATA_FACTORY() {
        return { room: { required: true, type: () => String }, isOn: { required: true, type: () => Boolean }, intensity: { required: true, type: () => Number } };
    }
}
exports.RoomDeviceStateDto = RoomDeviceStateDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['Living', 'Kitchen', 'Bedroom'] }),
    __metadata("design:type", String)
], RoomDeviceStateDto.prototype, "room", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], RoomDeviceStateDto.prototype, "isOn", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ minimum: 0, maximum: 100 }),
    __metadata("design:type", Number)
], RoomDeviceStateDto.prototype, "intensity", void 0);
class CurrentDevicesStateDto {
    lights;
    fans;
    curtains;
    static _OPENAPI_METADATA_FACTORY() {
        return { lights: { required: true, type: () => [require("./devices-state.dto").RoomDeviceStateDto] }, fans: { required: true, type: () => [require("./devices-state.dto").RoomDeviceStateDto] }, curtains: { required: true, type: () => [require("./devices-state.dto").RoomDeviceStateDto] } };
    }
}
exports.CurrentDevicesStateDto = CurrentDevicesStateDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [RoomDeviceStateDto],
        description: 'Per-room light levels (intensity) and on state',
    }),
    __metadata("design:type", Array)
], CurrentDevicesStateDto.prototype, "lights", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [RoomDeviceStateDto],
        description: 'Per-room fan speed and on state',
    }),
    __metadata("design:type", Array)
], CurrentDevicesStateDto.prototype, "fans", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [RoomDeviceStateDto],
        description: 'Per-room curtain openness and on state',
    }),
    __metadata("design:type", Array)
], CurrentDevicesStateDto.prototype, "curtains", void 0);
//# sourceMappingURL=devices-state.dto.js.map