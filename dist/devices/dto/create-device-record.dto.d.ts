declare const ROOMS: readonly ["Living", "Kitchen", "Bedroom"];
export declare class CreateDeviceRecordDto {
    room: (typeof ROOMS)[number];
    isOn: boolean;
    intensity: number;
}
export {};
