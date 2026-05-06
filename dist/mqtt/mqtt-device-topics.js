"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mqttRoomSlug = mqttRoomSlug;
exports.deviceCommandTopic = deviceCommandTopic;
function mqttRoomSlug(room) {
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
function segmentForKind(kind) {
    switch (kind) {
        case 'light':
            return 'lights';
        case 'fan':
            return 'fans';
        case 'curtain':
            return 'curtains';
    }
}
function deviceCommandTopic(kind, room) {
    const slug = mqttRoomSlug(room);
    return `smarthome/${segmentForKind(kind)}/${slug}/command`;
}
//# sourceMappingURL=mqtt-device-topics.js.map