"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MqttTopic = exports.MQTT_TOPIC_SYNC_REQUEST = exports.MQTT_TOPIC_SENSOR_BME280 = void 0;
exports.MQTT_TOPIC_SENSOR_BME280 = 'smarthome/sensors/bme280';
exports.MQTT_TOPIC_SYNC_REQUEST = 'smarthome/sync/request';
var MqttTopic;
(function (MqttTopic) {
    MqttTopic["SmarthomeAll"] = "smarthome/#";
    MqttTopic["LightsCommand"] = "smarthome/lights/+/command";
    MqttTopic["CurtainsCommand"] = "smarthome/curtains/+/command";
    MqttTopic["FansCommand"] = "smarthome/fans/+/command";
    MqttTopic["SensorBme280"] = "smarthome/sensors/bme280";
    MqttTopic["SyncRequest"] = "smarthome/sync/request";
})(MqttTopic || (exports.MqttTopic = MqttTopic = {}));
//# sourceMappingURL=mqtt-topics.enum.js.map