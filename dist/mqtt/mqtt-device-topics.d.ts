export declare function mqttRoomSlug(room: string): string;
export type MqttDeviceKind = 'light' | 'fan' | 'curtain';
export declare function deviceCommandTopic(kind: MqttDeviceKind, room: string): string;
