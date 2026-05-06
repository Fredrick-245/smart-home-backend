import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { DevicesService } from './devices.service';

/** Event names broadcast to connected dashboards. */
export const DEVICES_WS_EVENT = {
  /** A single (deviceType, room) state row changed. */
  DeviceState: 'device:state',
  /** Full snapshot for all rooms × device types — used on connect / refresh. */
  DevicesStateFull: 'devices:state:full',
} as const;

export type DeviceStateEventPayload = {
  /** 'lights' | 'fans' | 'curtains' (matches the frontend store keys). */
  kind: 'lights' | 'fans' | 'curtains';
  /** 'Living' | 'Kitchen' | 'Bedroom' (matches DEVICE_ROOMS). */
  room: string;
  isOn: boolean;
  intensity: number;
  /** ms since epoch — handy for ordering / debugging. */
  ts: number;
};

@WebSocketGateway({
  // Same server, separate namespace so it doesn't collide with future gateways.
  namespace: '/devices',
  cors: {
    origin: [
      'http://127.0.0.1:3002',
      'http://localhost:3002',
      /^http:\/\/192\.168\.\d+\.\d+:3000$/,
    ],
  },
})
export class DevicesGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(DevicesGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(private readonly devices: DevicesService) {}

  afterInit(): void {
    this.logger.log("Socket.IO namespace '/devices' ready");
  }

  /**
   * Late-joiners (page refresh, second tab) get the current snapshot
   * immediately so they don't have to wait for the next MQTT command.
   */
  async handleConnection(client: Socket): Promise<void> {
    try {
      const state = await this.devices.getCurrentDevicesState();
      client.emit(DEVICES_WS_EVENT.DevicesStateFull, state);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`handleConnection snapshot failed: ${msg}`);
    }
  }

  /** Push a single (kind, room) update to every connected dashboard. */
  broadcastDeviceState(payload: DeviceStateEventPayload): void {
    this.server.emit(DEVICES_WS_EVENT.DeviceState, payload);
  }
}
