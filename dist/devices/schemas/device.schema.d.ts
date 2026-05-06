import { HydratedDocument } from 'mongoose';
import { DeviceStateDeviceType } from './device-state-record.schema';
export declare const DEVICE_ROOMS: readonly ["Living", "Kitchen", "Bedroom"];
export type DeviceRoomName = (typeof DEVICE_ROOMS)[number];
export type RoomDeviceStateDocument = HydratedDocument<RoomDeviceState>;
export declare class RoomDeviceState {
    room: string;
    isOn: boolean;
    intensity: number;
}
export declare const RoomDeviceStateSchema: import("mongoose").Schema<RoomDeviceState, import("mongoose").Model<RoomDeviceState, any, any, any, import("mongoose").Document<unknown, any, RoomDeviceState, any, {}> & RoomDeviceState & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RoomDeviceState, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<RoomDeviceState>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<RoomDeviceState> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
export type DeviceDocument = HydratedDocument<Device>;
export declare class Device {
    deviceType: DeviceStateDeviceType;
    rooms: RoomDeviceState[];
}
export declare const DeviceSchema: import("mongoose").Schema<Device, import("mongoose").Model<Device, any, any, any, import("mongoose").Document<unknown, any, Device, any, {}> & Device & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Device, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<Device>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Device> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
