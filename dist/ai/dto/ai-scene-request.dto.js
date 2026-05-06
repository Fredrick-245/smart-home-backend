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
exports.AiSceneRequestDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class AiSceneRequestDto {
    lat;
    lng;
    timezone;
    static _OPENAPI_METADATA_FACTORY() {
        return { lat: { required: false, type: () => Number, minimum: -90, maximum: 90 }, lng: { required: false, type: () => Number, minimum: -180, maximum: 180 }, timezone: { required: false, type: () => String } };
    }
}
exports.AiSceneRequestDto = AiSceneRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Latitude in decimal degrees from the browser geolocation API.',
        example: -1.2921,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(-90),
    (0, class_validator_1.Max)(90),
    __metadata("design:type", Number)
], AiSceneRequestDto.prototype, "lat", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Longitude in decimal degrees from the browser geolocation API.',
        example: 36.8219,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(-180),
    (0, class_validator_1.Max)(180),
    __metadata("design:type", Number)
], AiSceneRequestDto.prototype, "lng", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'IANA time zone of the user (e.g. "Africa/Nairobi"). Used to localise time-of-day reasoning.',
        example: 'Africa/Nairobi',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AiSceneRequestDto.prototype, "timezone", void 0);
//# sourceMappingURL=ai-scene-request.dto.js.map