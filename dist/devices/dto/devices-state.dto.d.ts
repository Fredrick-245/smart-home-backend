export declare class RoomDeviceStateDto {
    room: string;
    isOn: boolean;
    intensity: number;
}
export declare class CurrentDevicesStateDto {
    lights: RoomDeviceStateDto[];
    fans: RoomDeviceStateDto[];
    curtains: RoomDeviceStateDto[];
}
