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
exports.DashboardSummaryDto = exports.DashboardSummaryCurtainsDto = exports.DashboardSummaryFansDto = exports.DashboardSummaryLightsDto = exports.CurtainAnalyticsDto = exports.FanAnalyticsDto = exports.LightAnalyticsDto = exports.AnalyticsDayPointDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class AnalyticsDayPointDto {
    date;
    onMinutes;
    energyWh;
    static _OPENAPI_METADATA_FACTORY() {
        return { date: { required: true, type: () => String }, onMinutes: { required: true, type: () => Number }, energyWh: { required: false, type: () => Number } };
    }
}
exports.AnalyticsDayPointDto = AnalyticsDayPointDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-04-30' }),
    __metadata("design:type", String)
], AnalyticsDayPointDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 120.5 }),
    __metadata("design:type", Number)
], AnalyticsDayPointDto.prototype, "onMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1.2, required: false }),
    __metadata("design:type", Number)
], AnalyticsDayPointDto.prototype, "energyWh", void 0);
class LightAnalyticsDto {
    days;
    averageDailyOnMinutes;
    totalEnergyWh;
    energyCostKes;
    totalRecords;
    onSamplesLogged;
    series;
    static _OPENAPI_METADATA_FACTORY() {
        return { days: { required: true, type: () => Number }, averageDailyOnMinutes: { required: true, type: () => Number }, totalEnergyWh: { required: true, type: () => Number }, energyCostKes: { required: true, type: () => Number }, totalRecords: { required: true, type: () => Number }, onSamplesLogged: { required: true, type: () => Number }, series: { required: true, type: () => [require("./analytics-responses.dto").AnalyticsDayPointDto] } };
    }
}
exports.LightAnalyticsDto = LightAnalyticsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: [1, 7, 14, 30] }),
    __metadata("design:type", Number)
], LightAnalyticsDto.prototype, "days", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], LightAnalyticsDto.prototype, "averageDailyOnMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], LightAnalyticsDto.prototype, "totalEnergyWh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Approx. cost in Kenyan Shillings for totalEnergyWh at 0.035 KES/Wh',
    }),
    __metadata("design:type", Number)
], LightAnalyticsDto.prototype, "energyCostKes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], LightAnalyticsDto.prototype, "totalRecords", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], LightAnalyticsDto.prototype, "onSamplesLogged", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [AnalyticsDayPointDto] }),
    __metadata("design:type", Array)
], LightAnalyticsDto.prototype, "series", void 0);
class FanAnalyticsDto {
    days;
    averageDailyOnMinutes;
    totalFanOnMinutes;
    totalFanOnHours;
    estimatedEnergyWh;
    energyCostKes;
    totalRecords;
    series;
    static _OPENAPI_METADATA_FACTORY() {
        return { days: { required: true, type: () => Number }, averageDailyOnMinutes: { required: true, type: () => Number }, totalFanOnMinutes: { required: true, type: () => Number }, totalFanOnHours: { required: true, type: () => Number }, estimatedEnergyWh: { required: true, type: () => Number }, energyCostKes: { required: true, type: () => Number }, totalRecords: { required: true, type: () => Number }, series: { required: true, type: () => [require("./analytics-responses.dto").AnalyticsDayPointDto] } };
    }
}
exports.FanAnalyticsDto = FanAnalyticsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: [1, 7, 14, 30] }),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "days", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "averageDailyOnMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "totalFanOnMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "totalFanOnHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "estimatedEnergyWh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Approx. cost in Kenyan Shillings for estimatedEnergyWh at 0.035 KES/Wh',
    }),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "energyCostKes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], FanAnalyticsDto.prototype, "totalRecords", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [AnalyticsDayPointDto] }),
    __metadata("design:type", Array)
], FanAnalyticsDto.prototype, "series", void 0);
class CurtainAnalyticsDto {
    days;
    averageDailyOpenMinutes;
    totalOpenMinutes;
    weightedOpenScore;
    totalRecords;
    series;
    static _OPENAPI_METADATA_FACTORY() {
        return { days: { required: true, type: () => Number }, averageDailyOpenMinutes: { required: true, type: () => Number }, totalOpenMinutes: { required: true, type: () => Number }, weightedOpenScore: { required: true, type: () => Number }, totalRecords: { required: true, type: () => Number }, series: { required: true, type: () => [require("./analytics-responses.dto").AnalyticsDayPointDto] } };
    }
}
exports.CurtainAnalyticsDto = CurtainAnalyticsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: [1, 7, 14, 30] }),
    __metadata("design:type", Number)
], CurtainAnalyticsDto.prototype, "days", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], CurtainAnalyticsDto.prototype, "averageDailyOpenMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], CurtainAnalyticsDto.prototype, "totalOpenMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], CurtainAnalyticsDto.prototype, "weightedOpenScore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], CurtainAnalyticsDto.prototype, "totalRecords", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [AnalyticsDayPointDto] }),
    __metadata("design:type", Array)
], CurtainAnalyticsDto.prototype, "series", void 0);
class DashboardSummaryLightsDto {
    averageDailyOnMinutes;
    totalEnergyWh;
    energyCostKes;
    static _OPENAPI_METADATA_FACTORY() {
        return { averageDailyOnMinutes: { required: true, type: () => Number }, totalEnergyWh: { required: true, type: () => Number }, energyCostKes: { required: true, type: () => Number } };
    }
}
exports.DashboardSummaryLightsDto = DashboardSummaryLightsDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryLightsDto.prototype, "averageDailyOnMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryLightsDto.prototype, "totalEnergyWh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Approx. KES for totalEnergyWh at 0.035 KES/Wh',
    }),
    __metadata("design:type", Number)
], DashboardSummaryLightsDto.prototype, "energyCostKes", void 0);
class DashboardSummaryFansDto {
    averageDailyOnMinutes;
    totalFanOnHours;
    totalFanOnMinutes;
    estimatedEnergyWh;
    energyCostKes;
    static _OPENAPI_METADATA_FACTORY() {
        return { averageDailyOnMinutes: { required: true, type: () => Number }, totalFanOnHours: { required: true, type: () => Number }, totalFanOnMinutes: { required: true, type: () => Number }, estimatedEnergyWh: { required: true, type: () => Number }, energyCostKes: { required: true, type: () => Number } };
    }
}
exports.DashboardSummaryFansDto = DashboardSummaryFansDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryFansDto.prototype, "averageDailyOnMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryFansDto.prototype, "totalFanOnHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryFansDto.prototype, "totalFanOnMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryFansDto.prototype, "estimatedEnergyWh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Approx. KES for estimatedEnergyWh at 0.035 KES/Wh',
    }),
    __metadata("design:type", Number)
], DashboardSummaryFansDto.prototype, "energyCostKes", void 0);
class DashboardSummaryCurtainsDto {
    averageDailyOpenMinutes;
    totalOpenMinutes;
    static _OPENAPI_METADATA_FACTORY() {
        return { averageDailyOpenMinutes: { required: true, type: () => Number }, totalOpenMinutes: { required: true, type: () => Number } };
    }
}
exports.DashboardSummaryCurtainsDto = DashboardSummaryCurtainsDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryCurtainsDto.prototype, "averageDailyOpenMinutes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], DashboardSummaryCurtainsDto.prototype, "totalOpenMinutes", void 0);
class DashboardSummaryDto {
    days;
    lights;
    fans;
    curtains;
    static _OPENAPI_METADATA_FACTORY() {
        return { days: { required: true, type: () => Number }, lights: { required: true, type: () => require("./analytics-responses.dto").DashboardSummaryLightsDto }, fans: { required: true, type: () => require("./analytics-responses.dto").DashboardSummaryFansDto }, curtains: { required: true, type: () => require("./analytics-responses.dto").DashboardSummaryCurtainsDto } };
    }
}
exports.DashboardSummaryDto = DashboardSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: [1, 7, 14, 30] }),
    __metadata("design:type", Number)
], DashboardSummaryDto.prototype, "days", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DashboardSummaryLightsDto }),
    __metadata("design:type", DashboardSummaryLightsDto)
], DashboardSummaryDto.prototype, "lights", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DashboardSummaryFansDto }),
    __metadata("design:type", DashboardSummaryFansDto)
], DashboardSummaryDto.prototype, "fans", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: DashboardSummaryCurtainsDto }),
    __metadata("design:type", DashboardSummaryCurtainsDto)
], DashboardSummaryDto.prototype, "curtains", void 0);
//# sourceMappingURL=analytics-responses.dto.js.map