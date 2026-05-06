import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { DeviceStateDeviceType } from './device-state-record.schema';

export const DEVICE_ROOMS = ['Living', 'Kitchen', 'Bedroom'] as const;
export type DeviceRoomName = (typeof DEVICE_ROOMS)[number];

export type RoomDeviceStateDocument = HydratedDocument<RoomDeviceState>;

/** Current on/off and level for one room within a device type (light / fan / curtain). */
@Schema({ _id: false })
export class RoomDeviceState {
  @Prop({
    type: String,
    enum: [...DEVICE_ROOMS],
    required: true,
  })
  room: string;

  @Prop({ required: true, default: false })
  isOn: boolean;

  @Prop({ required: true, default: 0, min: 0, max: 100 })
  intensity: number;
}

export const RoomDeviceStateSchema =
  SchemaFactory.createForClass(RoomDeviceState);

export type DeviceDocument = HydratedDocument<Device>;

/**
 * One document per subsystem (light, fan, curtain). Each holds all rooms’
 * current state — source of truth for the UI (bulbs on/off, levels).
 */
@Schema({ collection: 'devices', timestamps: true, versionKey: false })
export class Device {
  @Prop({
    type: String,
    enum: Object.values(DeviceStateDeviceType),
    required: true,
  })
  deviceType: DeviceStateDeviceType;

  @Prop({ type: [RoomDeviceStateSchema], required: true })
  rooms: RoomDeviceState[];
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
DeviceSchema.index({ deviceType: 1 }, { unique: true });
