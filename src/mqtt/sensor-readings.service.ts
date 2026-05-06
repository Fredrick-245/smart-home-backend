import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Subscription } from 'rxjs';
import { MQTT_TOPIC_SENSOR_BME280 } from './mqtt-topics.enum';
import { MqttService } from './mqtt.service';

export type ClimateSnapshot = {
  temperatureC: number | null;
  humidityPct: number | null;
  updatedAt: string | null;
};

function pickNumber(
  o: Record<string, unknown>,
  keys: string[],
): number | null {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string') {
      const n = parseFloat(v.trim());
      if (Number.isFinite(n)) return n;
    }
  }
  return null;
}

function parseBme280Payload(text: string): {
  temperatureC: number | null;
  humidityPct: number | null;
} {
  const trimmed = text.trim();
  if (!trimmed) return { temperatureC: null, humidityPct: null };
  try {
    const j = JSON.parse(trimmed) as Record<string, unknown>;
    const temperatureC = pickNumber(j, [
      'temperature',
      'temperatureC',
      'temp_c',
      'tempC',
      'temp',
      't',
      'c',
    ]);
    const humidityPct = pickNumber(j, [
      'humidity',
      'humidityPct',
      'humidity_pct',
      'hum',
      'h',
      'rh',
    ]);
    return { temperatureC, humidityPct };
  } catch {
    return { temperatureC: null, humidityPct: null };
  }
}

@Injectable()
export class SensorReadingsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SensorReadingsService.name);
  private sub: Subscription | undefined;

  private snapshot: ClimateSnapshot = {
    temperatureC: null,
    humidityPct: null,
    updatedAt: null,
  };

  constructor(private readonly mqtt: MqttService) {}

  onModuleInit(): void {
    this.sub = this.mqtt.inbound$.subscribe((msg) => {
      if (msg.topic !== MQTT_TOPIC_SENSOR_BME280) return;
      const text = msg.payload.toString('utf8');
      const { temperatureC, humidityPct } = parseBme280Payload(text);
      if (temperatureC === null && humidityPct === null) {
        this.logger.debug(`BME280 parse yielded no numbers; raw: ${text}`);
        return;
      }
      this.snapshot = {
        temperatureC,
        humidityPct,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  onModuleDestroy(): void {
    this.sub?.unsubscribe();
    this.sub = undefined;
  }

  getClimateSnapshot(): ClimateSnapshot {
    return { ...this.snapshot };
  }
}
