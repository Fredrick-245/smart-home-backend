/** Matches ESP / broker segments: Living → living, etc. */
export function mqttRoomSlug(room: string): string {
  switch (room) {
    case 'Living':
      return 'living';
    case 'Kitchen':
      return 'kitchen';
    case 'Bedroom':
      return 'bedroom';
    default:
      return room.toLowerCase();
  }
}

export type MqttDeviceKind = 'light' | 'fan' | 'curtain';

function segmentForKind(kind: MqttDeviceKind): string {
  switch (kind) {
    case 'light':
      return 'lights';
    case 'fan':
      return 'fans';
    case 'curtain':
      return 'curtains';
  }
}

/** Same pattern as `MqttTopic` command filters, with concrete room slug. */
export function deviceCommandTopic(kind: MqttDeviceKind, room: string): string {
  const slug = mqttRoomSlug(room);
  return `smarthome/${segmentForKind(kind)}/${slug}/command`;
}
