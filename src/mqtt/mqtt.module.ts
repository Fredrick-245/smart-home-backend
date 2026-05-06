import { Global, Module } from '@nestjs/common';
import { MqttService } from './mqtt.service';
import { SensorReadingsService } from './sensor-readings.service';

@Global()
@Module({
  providers: [MqttService, SensorReadingsService],
  exports: [MqttService, SensorReadingsService],
})
export class MqttModule {}
