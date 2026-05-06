import { OnGatewayConnection, OnGatewayInit } from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { DevicesService } from './devices.service';
export declare const DEVICES_WS_EVENT: {
    readonly DeviceState: "device:state";
    readonly DevicesStateFull: "devices:state:full";
};
export type DeviceStateEventPayload = {
    kind: 'lights' | 'fans' | 'curtains';
    room: string;
    isOn: boolean;
    intensity: number;
    ts: number;
};
export declare class DevicesGateway implements OnGatewayInit, OnGatewayConnection {
    private readonly devices;
    private readonly logger;
    server: Server;
    constructor(devices: DevicesService);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    broadcastDeviceState(payload: DeviceStateEventPayload): void;
}
