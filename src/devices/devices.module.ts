import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LightRecord, LightRecordSchema } from './schemas/light-record.schema';
import { FanRecord, FanRecordSchema } from './schemas/fan-record.schema';
import {
  CurtainRecord,
  CurtainRecordSchema,
} from './schemas/curtain-record.schema';
import {
  DeviceStateRecord,
  DeviceStateRecordSchema,
} from './schemas/device-state-record.schema';
import { Device, DeviceSchema } from './schemas/device.schema';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';
import { AnalyticsService } from './analytics.service';
import { DevicesGateway } from './devices.gateway';
import {
  DEVICES_GATEWAY_TOKEN,
  DEVICES_SERVICE_TOKEN,
} from './devices.tokens';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LightRecord.name, schema: LightRecordSchema },
      { name: FanRecord.name, schema: FanRecordSchema },
      { name: CurtainRecord.name, schema: CurtainRecordSchema },
      { name: DeviceStateRecord.name, schema: DeviceStateRecordSchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
  ],
  controllers: [DevicesController],
  providers: [
    DevicesService,
    AnalyticsService,
    DevicesGateway,
    // String-token aliases so MqttService can `ModuleRef.get(...)` them
    // without importing the classes as values (which would create a
    // circular TS import — see devices.tokens.ts).
    { provide: DEVICES_SERVICE_TOKEN, useExisting: DevicesService },
    { provide: DEVICES_GATEWAY_TOKEN, useExisting: DevicesGateway },
  ],
  exports: [
    DevicesService,
    AnalyticsService,
    DevicesGateway,
    DEVICES_SERVICE_TOKEN,
    DEVICES_GATEWAY_TOKEN,
  ],
})
export class DevicesModule {}
