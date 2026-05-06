import { HydratedDocument } from 'mongoose';
export type CurtainRecordDocument = HydratedDocument<CurtainRecord>;
export declare class CurtainRecord {
    room: string;
    recordedAt: Date;
    isOn: boolean;
    intensity: number;
}
export declare const CurtainRecordSchema: import("mongoose").Schema<CurtainRecord, import("mongoose").Model<CurtainRecord, any, any, any, import("mongoose").Document<unknown, any, CurtainRecord, any, {}> & CurtainRecord & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CurtainRecord, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<CurtainRecord>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<CurtainRecord> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
