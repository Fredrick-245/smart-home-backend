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
exports.ClimateSnapshotDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class ClimateSnapshotDto {
    temperatureC;
    humidityPct;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { temperatureC: { required: true, type: () => Number, nullable: true }, humidityPct: { required: true, type: () => Number, nullable: true }, updatedAt: { required: true, type: () => String, nullable: true } };
    }
}
exports.ClimateSnapshotDto = ClimateSnapshotDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        nullable: true,
        description: 'Degrees Celsius from the last BME280 sample',
        example: 23.4,
    }),
    __metadata("design:type", Object)
], ClimateSnapshotDto.prototype, "temperatureC", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        nullable: true,
        description: 'Relative humidity (%) from the last BME280 sample',
        example: 58,
    }),
    __metadata("design:type", Object)
], ClimateSnapshotDto.prototype, "humidityPct", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        nullable: true,
        format: 'date-time',
        description: 'When the last sample was received (ISO 8601)',
    }),
    __metadata("design:type", Object)
], ClimateSnapshotDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=climate-snapshot.dto.js.map