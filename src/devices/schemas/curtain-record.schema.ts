import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CurtainRecordDocument = HydratedDocument<CurtainRecord>;

@Schema({ collection: 'curtain_records', timestamps: false })
export class CurtainRecord {
  @Prop({ required: true })
  room: string;

  @Prop({ required: true, default: () => new Date() })
  recordedAt: Date;

  /** True when curtains are open / letting light in */
  @Prop({ required: true })
  isOn: boolean;

  /** How open 0–100 */
  @Prop({ required: true, min: 0, max: 100 })
  intensity: number;
}

export const CurtainRecordSchema = SchemaFactory.createForClass(CurtainRecord);
CurtainRecordSchema.index({ recordedAt: -1 });
CurtainRecordSchema.index({ room: 1, recordedAt: -1 });
