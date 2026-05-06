/**
 * String tokens for cross-module lookups via `ModuleRef`. These exist so
 * `MqttService` can resolve `DevicesService` / `DevicesGateway` without
 * importing those classes as runtime values — that import would create a
 * circular TypeScript module load (DevicesService also imports MqttService),
 * which corrupts `design:paramtypes` metadata and breaks DI.
 */
export const DEVICES_SERVICE_TOKEN = 'DEVICES_SERVICE_TOKEN' as const;
export const DEVICES_GATEWAY_TOKEN = 'DEVICES_GATEWAY_TOKEN' as const;
