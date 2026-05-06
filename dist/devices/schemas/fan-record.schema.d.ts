import { HydratedDocument } from 'mongoose';
export type FanRecordDocument = HydratedDocument<FanRecord>;
export declare class FanRecord {
    room: string;
    recordedAt: Date;
    isOn: boolean;
    intensity: number;
}
export declare const FanRecordSchema: import("mongoose").Schema<FanRecord, import("mongoose").Model<FanRecord, any, any, any, import("mongoose").Document<unknown, any, FanRecord, any, {}> & FanRecord & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, FanRecord, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<FanRecord>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<FanRecord> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
