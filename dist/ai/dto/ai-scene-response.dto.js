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
exports.AiSceneResponseDto = exports.AiRoomSceneDto = exports.AiDeviceSlotDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class AiDeviceSlotDto {
    isOn;
    intensity;
    static _OPENAPI_METADATA_FACTORY() {
        return { isOn: { required: true, type: () => Boolean }, intensity: { required: true, type: () => Number } };
    }
}
exports.AiDeviceSlotDto = AiDeviceSlotDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], AiDeviceSlotDto.prototype, "isOn", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 55, minimum: 0, maximum: 100 }),
    __metadata("design:type", Number)
], AiDeviceSlotDto.prototype, "intensity", void 0);
class AiRoomSceneDto {
    room;
    light;
    fan;
    curtain;
    static _OPENAPI_METADATA_FACTORY() {
        return { room: { required: true, type: () => Object }, light: { required: true, type: () => require("./ai-scene-response.dto").AiDeviceSlotDto }, fan: { required: true, type: () => require("./ai-scene-response.dto").AiDeviceSlotDto }, curtain: { required: true, type: () => require("./ai-scene-response.dto").AiDeviceSlotDto } };
    }
}
exports.AiRoomSceneDto = AiRoomSceneDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['Living', 'Kitchen', 'Bedroom'] }),
    __metadata("design:type", String)
], AiRoomSceneDto.prototype, "room", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: AiDeviceSlotDto }),
    __metadata("design:type", AiDeviceSlotDto)
], AiRoomSceneDto.prototype, "light", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: AiDeviceSlotDto }),
    __metadata("design:type", AiDeviceSlotDto)
], AiRoomSceneDto.prototype, "fan", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: AiDeviceSlotDto }),
    __metadata("design:type", AiDeviceSlotDto)
], AiRoomSceneDto.prototype, "curtain", void 0);
class AiSceneResponseDto {
    generatedAt;
    timeOfDay;
    rationale;
    rooms;
    model;
    static _OPENAPI_METADATA_FACTORY() {
        return { generatedAt: { required: true, type: () => String }, timeOfDay: { required: true, type: () => Object }, rationale: { required: true, type: () => String }, rooms: { required: true, type: () => [require("./ai-scene-response.dto").AiRoomSceneDto] }, model: { required: true, type: () => String } };
    }
}
exports.AiSceneResponseDto = AiSceneResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2026-05-05T17:06:00.000Z',
        description: 'When the scene was generated (UTC).',
    }),
    __metadata("design:type", String)
], AiSceneResponseDto.prototype, "generatedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'evening',
        description: 'Coarse time-of-day bucket the model reasoned about.',
    }),
    __metadata("design:type", String)
], AiSceneResponseDto.prototype, "timeOfDay", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Evening hours with fading daylight – warm dim lighting, fans low, curtains mostly open.',
        description: 'Short rationale from the model for transparency in the UI.',
    }),
    __metadata("design:type", String)
], AiSceneResponseDto.prototype, "rationale", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [AiRoomSceneDto] }),
    __metadata("design:type", Array)
], AiSceneResponseDto.prototype, "rooms", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'gpt-4o-mini',
        description: 'Underlying OpenAI model that produced the scene.',
    }),
    __metadata("design:type", String)
], AiSceneResponseDto.prototype, "model", void 0);
//# sourceMappingURL=ai-scene-response.dto.js.map