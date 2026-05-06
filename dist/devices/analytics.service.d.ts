import { Model } from 'mongoose';
import { DeviceStateRecordDocument } from './schemas/device-state-record.schema';
export type AnalyticsDayPoint = {
    date: string;
    onMinutes: number;
    energyWh?: number;
};
export type LightAnalytics = {
    days: number;
    averageDailyOnMinutes: number;
    totalEnergyWh: number;
    energyCostKes: number;
    totalRecords: number;
    onSamplesLogged: number;
    series: AnalyticsDayPoint[];
};
export type FanAnalytics = {
    days: number;
    averageDailyOnMinutes: number;
    totalFanOnMinutes: number;
    totalFanOnHours: number;
    estimatedEnergyWh: number;
    energyCostKes: number;
    totalRecords: number;
    series: AnalyticsDayPoint[];
};
export type CurtainAnalytics = {
    days: number;
    averageDailyOpenMinutes: number;
    totalOpenMinutes: number;
    weightedOpenScore: number;
    totalRecords: number;
    series: AnalyticsDayPoint[];
};
export declare class AnalyticsService {
    private readonly deviceStateModel;
    constructor(deviceStateModel: Model<DeviceStateRecordDocument>);
    private normalizeDays;
    private window;
    private aggregateSegmentsToDays;
    private loadStateSegments;
    getLightAnalytics(daysRaw?: string): Promise<LightAnalytics>;
    getFanAnalytics(daysRaw?: string): Promise<FanAnalytics>;
    getCurtainAnalytics(daysRaw?: string): Promise<CurtainAnalytics>;
    getDashboardSummary(daysRaw?: string): Promise<{
        days: 1 | 7 | 30 | 14;
        lights: {
            averageDailyOnMinutes: number;
            totalEnergyWh: number;
            energyCostKes: number;
        };
        fans: {
            averageDailyOnMinutes: number;
            totalFanOnHours: number;
            totalFanOnMinutes: number;
            estimatedEnergyWh: number;
            energyCostKes: number;
        };
        curtains: {
            averageDailyOpenMinutes: number;
            totalOpenMinutes: number;
        };
    }>;
}
