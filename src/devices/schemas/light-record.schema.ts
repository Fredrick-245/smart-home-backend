import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type LightRecordDocument = HydratedDocument<LightRecord>;

@Schema({ collection: 'light_records', timestamps: false })
export class LightRecord {
  @Prop({ required: true })
  room: string;

  @Prop({ required: true, default: () => new Date() })
  recordedAt: Date;

  @Prop({ required: true })
  isOn: boolean;

  @Prop({ required: true, min: 0, max: 100 })
  intensity: number;
}

export const LightRecordSchema = SchemaFactory.createForClass(LightRecord);
LightRecordSchema.index({ recordedAt: -1 });
LightRecordSchema.index({ room: 1, recordedAt: -1 });
