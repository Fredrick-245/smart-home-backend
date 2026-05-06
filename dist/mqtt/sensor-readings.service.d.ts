import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { MqttService } from './mqtt.service';
export type ClimateSnapshot = {
    temperatureC: number | null;
    humidityPct: number | null;
    updatedAt: string | null;
};
export declare class SensorReadingsService implements OnModuleInit, OnModuleDestroy {
    private readonly mqtt;
    private readonly logger;
    private sub;
    private snapshot;
    constructor(mqtt: MqttService);
    onModuleInit(): void;
    onModuleDestroy(): void;
    getClimateSnapshot(): ClimateSnapshot;
}
