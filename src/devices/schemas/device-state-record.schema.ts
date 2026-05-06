import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum DeviceStateDeviceType {
  LIGHT = 'light',
  FAN = 'fan',
  CURTAIN = 'curtain',
}

export type DeviceStateRecordDocument = HydratedDocument<DeviceStateRecord>;

/**
 * One row per state change: links to the raw device event (light/fan/curtain record).
 * [createdAt, endedAt ?? now] is the period this row's `isOn` + `intensity` applied.
 * When a new event arrives, the previous open row (endedAt null) for the same room+type is closed.
 */
@Schema({ collection: 'device_state_records', timestamps: false })
export class DeviceStateRecord {
  @Prop({
    type: String,
    enum: Object.values(DeviceStateDeviceType),
    required: true,
    index: true,
  })
  deviceType: DeviceStateDeviceType;

  /** _id of the light_record, fan_record, or curtain_record that produced this transition */
  @Prop({ type: Types.ObjectId, required: true })
  sourceEventId: Types.ObjectId;

  @Prop({ required: true, index: true })
  room: string;

  /** Aggregate on/open state immediately before this transition */
  @Prop({ required: true })
  wasOn: boolean;

  /** Aggregate on/open state after this transition (current until next event) */
  @Prop({ required: true })
  isOn: boolean;

  @Prop({ required: true, min: 0, max: 100 })
  intensity: number;

  @Prop({ required: true, default: () => new Date() })
  createdAt: Date;

  @Prop({ type: Date, default: null })
  endedAt: Date | null;
}

export const DeviceStateRecordSchema =
  SchemaFactory.createForClass(DeviceStateRecord);

DeviceStateRecordSchema.index({
  deviceType: 1,
  room: 1,
  endedAt: 1,
  createdAt: -1,
});
