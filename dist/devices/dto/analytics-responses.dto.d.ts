export declare class AnalyticsDayPointDto {
    date: string;
    onMinutes: number;
    energyWh?: number;
}
export declare class LightAnalyticsDto {
    days: number;
    averageDailyOnMinutes: number;
    totalEnergyWh: number;
    energyCostKes: number;
    totalRecords: number;
    onSamplesLogged: number;
    series: AnalyticsDayPointDto[];
}
export declare class FanAnalyticsDto {
    days: number;
    averageDailyOnMinutes: number;
    totalFanOnMinutes: number;
    totalFanOnHours: number;
    estimatedEnergyWh: number;
    energyCostKes: number;
    totalRecords: number;
    series: AnalyticsDayPointDto[];
}
export declare class CurtainAnalyticsDto {
    days: number;
    averageDailyOpenMinutes: number;
    totalOpenMinutes: number;
    weightedOpenScore: number;
    totalRecords: number;
    series: AnalyticsDayPointDto[];
}
export declare class DashboardSummaryLightsDto {
    averageDailyOnMinutes: number;
    totalEnergyWh: number;
    energyCostKes: number;
}
export declare class DashboardSummaryFansDto {
    averageDailyOnMinutes: number;
    totalFanOnHours: number;
    totalFanOnMinutes: number;
    estimatedEnergyWh: number;
    energyCostKes: number;
}
export declare class DashboardSummaryCurtainsDto {
    averageDailyOpenMinutes: number;
    totalOpenMinutes: number;
}
export declare class DashboardSummaryDto {
    days: number;
    lights: DashboardSummaryLightsDto;
    fans: DashboardSummaryFansDto;
    curtains: DashboardSummaryCurtainsDto;
}
