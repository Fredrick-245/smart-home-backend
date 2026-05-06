import { SensorReadingsService } from '../mqtt/sensor-readings.service';
import { DevicesService } from './devices.service';
import { AnalyticsService } from './analytics.service';
import { CreateDeviceRecordDto } from './dto/create-device-record.dto';
import { ClimateSnapshotDto } from './dto/climate-snapshot.dto';
export declare class DevicesController {
    private readonly devices;
    private readonly analytics;
    private readonly sensorReadings;
    constructor(devices: DevicesService, analytics: AnalyticsService, sensorReadings: SensorReadingsService);
    currentState(): Promise<import("./devices.service").CurrentDevicesState>;
    climateSnapshot(): ClimateSnapshotDto;
    createLight(dto: CreateDeviceRecordDto): Promise<{
        id: string;
        recordedAt: Date;
    }>;
    createFan(dto: CreateDeviceRecordDto): Promise<{
        id: string;
        recordedAt: Date;
    }>;
    createCurtain(dto: CreateDeviceRecordDto): Promise<{
        id: string;
        recordedAt: Date;
    }>;
    lightAnalytics(days?: string): Promise<import("./analytics.service").LightAnalytics>;
    fanAnalytics(days?: string): Promise<import("./analytics.service").FanAnalytics>;
    curtainAnalytics(days?: string): Promise<import("./analytics.service").CurtainAnalytics>;
    summary(days?: string): Promise<{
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
