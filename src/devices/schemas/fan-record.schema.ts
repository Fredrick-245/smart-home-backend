import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type FanRecordDocument = HydratedDocument<FanRecord>;

@Schema({ collection: 'fan_records', timestamps: false })
export class FanRecord {
  @Prop({ required: true })
  room: string;

  @Prop({ required: true, default: () => new Date() })
  recordedAt: Date;

  @Prop({ required: true })
  isOn: boolean;

  /** Fan speed 0–100 when isOn */
  @Prop({ required: true, min: 0, max: 100 })
  intensity: number;
}

export const FanRecordSchema = SchemaFactory.createForClass(FanRecord);
FanRecordSchema.index({ recordedAt: -1 });
FanRecordSchema.index({ room: 1, recordedAt: -1 });
