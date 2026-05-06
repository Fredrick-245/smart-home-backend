import { HydratedDocument } from 'mongoose';
export type LightRecordDocument = HydratedDocument<LightRecord>;
export declare class LightRecord {
    room: string;
    recordedAt: Date;
    isOn: boolean;
    intensity: number;
}
export declare const LightRecordSchema: import("mongoose").Schema<LightRecord, import("mongoose").Model<LightRecord, any, any, any, import("mongoose").Document<unknown, any, LightRecord, any, {}> & LightRecord & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LightRecord, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<LightRecord>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<LightRecord> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
