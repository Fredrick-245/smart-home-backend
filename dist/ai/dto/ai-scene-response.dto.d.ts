export declare class AiDeviceSlotDto {
    isOn: boolean;
    intensity: number;
}
export declare class AiRoomSceneDto {
    room: 'Living' | 'Kitchen' | 'Bedroom';
    light: AiDeviceSlotDto;
    fan: AiDeviceSlotDto;
    curtain: AiDeviceSlotDto;
}
export declare class AiSceneResponseDto {
    generatedAt: string;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    rationale: string;
    rooms: AiRoomSceneDto[];
    model: string;
}
