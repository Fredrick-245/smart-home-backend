import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import type { IClientPublishOptions } from 'mqtt';
import { Subject } from 'rxjs';
import { MqttTopic } from './mqtt-topics.enum';
export type MqttInboundMessage = {
    topic: string;
    payload: Buffer;
};
export declare class MqttService implements OnModuleInit, OnModuleDestroy {
    private readonly config;
    private readonly moduleRef;
    private readonly logger;
    private client;
    readonly inbound$: Subject<MqttInboundMessage>;
    private readonly lastApplied;
    private lastSyncRequestAtMs;
    private static readonly SYNC_DEBOUNCE_MS;
    private devices?;
    private gateway?;
    constructor(config: ConfigService, moduleRef: ModuleRef);
    onModuleInit(): void;
    onModuleDestroy(): Promise<void>;
    isConnected(): boolean;
    publish(topic: MqttTopic | string, message: string | Buffer, options?: IClientPublishOptions): Promise<void>;
    subscribe(topic: MqttTopic | string, qos?: 0 | 1 | 2): Promise<void>;
    private connect;
    private handleSyncRequest;
    private handleDeviceCommandMessage;
    private parseCommandTopic;
    private parseCommandPayload;
    private kindToDeviceType;
    private applyInitialSubscriptions;
    private disconnect;
    private resolveBrokerUrl;
    private maskUrl;
}
