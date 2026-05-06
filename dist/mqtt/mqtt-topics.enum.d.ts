export declare const MQTT_TOPIC_SENSOR_BME280: "smarthome/sensors/bme280";
export declare const MQTT_TOPIC_SYNC_REQUEST: "smarthome/sync/request";
export declare enum MqttTopic {
    SmarthomeAll = "smarthome/#",
    LightsCommand = "smarthome/lights/+/command",
    CurtainsCommand = "smarthome/curtains/+/command",
    FansCommand = "smarthome/fans/+/command",
    SensorBme280 = "smarthome/sensors/bme280",
    SyncRequest = "smarthome/sync/request"
}
