import { HydratedDocument, Types } from 'mongoose';
export declare enum DeviceStateDeviceType {
    LIGHT = "light",
    FAN = "fan",
    CURTAIN = "curtain"
}
export type DeviceStateRecordDocument = HydratedDocument<DeviceStateRecord>;
export declare class DeviceStateRecord {
    deviceType: DeviceStateDeviceType;
    sourceEventId: Types.ObjectId;
    room: string;
    wasOn: boolean;
    isOn: boolean;
    intensity: number;
    createdAt: Date;
    endedAt: Date | null;
}
export declare const DeviceStateRecordSchema: import("mongoose").Schema<DeviceStateRecord, import("mongoose").Model<DeviceStateRecord, any, any, any, import("mongoose").Document<unknown, any, DeviceStateRecord, any, {}> & DeviceStateRecord & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, DeviceStateRecord, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<DeviceStateRecord>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<DeviceStateRecord> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
