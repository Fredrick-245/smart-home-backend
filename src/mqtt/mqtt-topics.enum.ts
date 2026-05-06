/** BME280 sensor telemetry on HiveMQ (explicit subscribe + logging). */
export const MQTT_TOPIC_SENSOR_BME280 = 'smarthome/sensors/bme280' as const;

/**
 * Published by the ESP32 (or any device that just woke up) when it wants the
 * backend to push every room's current DB state back over MQTT. Replaces the
 * old 5-second reconcile cron — sync now happens on demand, on this topic.
 */
export const MQTT_TOPIC_SYNC_REQUEST = 'smarthome/sync/request' as const;

/** MQTT topic strings the broker client subscribes to on connect. */
export enum MqttTopic {
  SmarthomeAll = 'smarthome/#',
  LightsCommand = 'smarthome/lights/+/command',
  CurtainsCommand = 'smarthome/curtains/+/command',
  FansCommand = 'smarthome/fans/+/command',
  SensorBme280 = 'smarthome/sensors/bme280',
  SyncRequest = 'smarthome/sync/request',
}
