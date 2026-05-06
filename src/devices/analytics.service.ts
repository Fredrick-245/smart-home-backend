import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  DeviceStateDeviceType,
  DeviceStateRecord,
  DeviceStateRecordDocument,
} from './schemas/device-state-record.schema';

type Segment = {
  start: Date;
  end: Date;
  isOn: boolean;
  intensity: number;
  room: string;
};

const MS_DAY = 86_400_000;
const LIGHT_BASE_W = 12;
const FAN_BASE_W = 40;

/** Approx. cost per Wh in Kenyan Shillings (UI estimate). */
const KES_PER_WH = 0.035;

function whToEnergyCostKes(wh: number): number {
  return Math.round(wh * KES_PER_WH * 100) / 100;
}

function startOfUtcDay(d: Date): Date {
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
  );
}

function addUtcDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * MS_DAY);
}

function utcDayKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function enumerateUtcDayKeys(from: Date, to: Date): string[] {
  const keys: string[] = [];
  let cur = startOfUtcDay(from).getTime();
  const end = startOfUtcDay(to).getTime();
  while (cur <= end) {
    keys.push(utcDayKey(new Date(cur)));
    cur += MS_DAY;
  }
  return keys;
}

function overlapMs(
  segStart: Date,
  segEnd: Date,
  rangeStart: Date,
  rangeEnd: Date,
): number {
  const a = Math.max(segStart.getTime(), rangeStart.getTime());
  const b = Math.min(segEnd.getTime(), rangeEnd.getTime());
  return Math.max(0, b - a);
}

export type AnalyticsDayPoint = {
  date: string;
  onMinutes: number;
  energyWh?: number;
};

export type LightAnalytics = {
  days: number;
  averageDailyOnMinutes: number;
  totalEnergyWh: number;
  /** Estimated spend for `totalEnergyWh` at ~KES_PER_WH / Wh. */
  energyCostKes: number;
  totalRecords: number;
  onSamplesLogged: number;
  series: AnalyticsDayPoint[];
};

export type FanAnalytics = {
  days: number;
  averageDailyOnMinutes: number;
  totalFanOnMinutes: number;
  totalFanOnHours: number;
  estimatedEnergyWh: number;
  /** Estimated spend for `estimatedEnergyWh` at ~KES_PER_WH / Wh. */
  energyCostKes: number;
  totalRecords: number;
  series: AnalyticsDayPoint[];
};

export type CurtainAnalytics = {
  days: number;
  averageDailyOpenMinutes: number;
  totalOpenMinutes: number;
  weightedOpenScore: number;
  totalRecords: number;
  series: AnalyticsDayPoint[];
};

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(DeviceStateRecord.name)
    private readonly deviceStateModel: Model<DeviceStateRecordDocument>,
  ) {}

  private normalizeDays(raw: string | undefined): 1 | 7 | 14 | 30 {
    const n = Number(raw);
    if (n === 1 || n === 7 || n === 14 || n === 30) return n;
    return 7;
  }

  private window(now: Date, days: number): { start: Date; keys: string[] } {
    const end = startOfUtcDay(now);
    const start = addUtcDays(end, -(days - 1));
    const keys = enumerateUtcDayKeys(start, end);
    return { start, keys };
  }

  private aggregateSegmentsToDays(
    segments: Segment[],
    dayKeys: string[],
    opts: {
      energy?: (seg: Segment, ms: number) => number;
    },
  ): { byDay: Map<string, { onMs: number; energyWh: number }> } {
    const byDay = new Map<string, { onMs: number; energyWh: number }>();
    for (const k of dayKeys) {
      byDay.set(k, { onMs: 0, energyWh: 0 });
    }

    for (const seg of segments) {
      if (!seg.isOn) continue;
      for (const key of dayKeys) {
        const [y, m, d] = key.split('-').map(Number);
        const dayStart = new Date(Date.UTC(y, m - 1, d));
        const dayEnd = addUtcDays(dayStart, 1);
        const ms = overlapMs(seg.start, seg.end, dayStart, dayEnd);
        if (ms <= 0) continue;
        const row = byDay.get(key)!;
        row.onMs += ms;
        if (opts.energy) {
          row.energyWh += opts.energy(seg, ms);
        }
      }
    }

    return { byDay };
  }

  /**
   * Load state intervals that can affect the chart window.
   * Includes long-lived open rows that started before `fetchFrom`.
   */
  private async loadStateSegments(
    deviceType: DeviceStateDeviceType,
    now: Date,
    fetchFrom: Date,
  ): Promise<{
    segments: Segment[];
    lean: { isOn: boolean; createdAt: Date }[];
  }> {
    const lean = await this.deviceStateModel
      .find({
        deviceType,
        createdAt: { $lte: now },
        $or: [
          { createdAt: { $gte: fetchFrom } },
          { endedAt: null },
          { endedAt: { $gte: fetchFrom } },
        ],
      })
      .sort({ createdAt: 1 })
      .lean()
      .exec();

    const segments: Segment[] = [];
    for (const d of lean) {
      const start = new Date(d.createdAt);
      const end = d.endedAt ? new Date(d.endedAt) : now;
      if (
        end.getTime() <= fetchFrom.getTime() ||
        start.getTime() >= now.getTime()
      ) {
        continue;
      }
      segments.push({
        start,
        end,
        isOn: d.isOn,
        intensity: d.intensity,
        room: d.room,
      });
    }

    return { segments, lean };
  }

  async getLightAnalytics(daysRaw?: string): Promise<LightAnalytics> {
    const days = this.normalizeDays(daysRaw);
    const now = new Date();
    const { start, keys } = this.window(now, days);
    const fetchFrom = new Date(start.getTime() - MS_DAY * 2);

    const { segments, lean } = await this.loadStateSegments(
      DeviceStateDeviceType.LIGHT,
      now,
      fetchFrom,
    );

    const byDay = new Map<string, { onMs: number; energyWh: number }>();
    for (const k of keys) byDay.set(k, { onMs: 0, energyWh: 0 });

    const { byDay: partial } = this.aggregateSegmentsToDays(segments, keys, {
      energy: (seg, ms) =>
        (LIGHT_BASE_W * (seg.intensity / 100) * ms) / 3_600_000,
    });
    for (const k of keys) {
      const t = byDay.get(k)!;
      const p = partial.get(k)!;
      t.onMs += p.onMs;
      t.energyWh += p.energyWh;
    }

    let totalOnMs = 0;
    let totalEnergyWh = 0;
    const series: AnalyticsDayPoint[] = keys.map((date) => {
      const { onMs, energyWh } = byDay.get(date)!;
      totalOnMs += onMs;
      totalEnergyWh += energyWh;
      return {
        date,
        onMinutes: Math.round((onMs / 60_000) * 10) / 10,
        energyWh: Math.round(energyWh * 1000) / 1000,
      };
    });

    const windowStart = start.getTime();
    const windowEnd = now.getTime();
    const transitionsInWindow = lean.filter((d) => {
      const t = new Date(d.createdAt).getTime();
      return t >= windowStart && t <= windowEnd;
    });

    const totalEnergyWhRounded = Math.round(totalEnergyWh * 1000) / 1000;

    return {
      days,
      averageDailyOnMinutes: Math.round((totalOnMs / 60_000 / days) * 10) / 10,
      totalEnergyWh: totalEnergyWhRounded,
      energyCostKes: whToEnergyCostKes(totalEnergyWhRounded),
      totalRecords: transitionsInWindow.length,
      onSamplesLogged: transitionsInWindow.filter((d) => d.isOn).length,
      series,
    };
  }

  async getFanAnalytics(daysRaw?: string): Promise<FanAnalytics> {
    const days = this.normalizeDays(daysRaw);
    const now = new Date();
    const { start, keys } = this.window(now, days);
    const fetchFrom = new Date(start.getTime() - MS_DAY * 2);

    const { segments, lean } = await this.loadStateSegments(
      DeviceStateDeviceType.FAN,
      now,
      fetchFrom,
    );

    const byDay = new Map<string, { onMs: number; energyWh: number }>();
    for (const k of keys) byDay.set(k, { onMs: 0, energyWh: 0 });

    const { byDay: partial } = this.aggregateSegmentsToDays(segments, keys, {
      energy: (seg, ms) =>
        (FAN_BASE_W * (seg.intensity / 100) * ms) / 3_600_000,
    });
    for (const k of keys) {
      const t = byDay.get(k)!;
      const p = partial.get(k)!;
      t.onMs += p.onMs;
      t.energyWh += p.energyWh;
    }

    let totalOnMs = 0;
    let totalEnergyWh = 0;
    const series: AnalyticsDayPoint[] = keys.map((date) => {
      const { onMs, energyWh } = byDay.get(date)!;
      totalOnMs += onMs;
      totalEnergyWh += energyWh;
      return {
        date,
        onMinutes: Math.round((onMs / 60_000) * 10) / 10,
        energyWh: Math.round(energyWh * 1000) / 1000,
      };
    });

    const totalFanOnMinutes = Math.round((totalOnMs / 60_000) * 10) / 10;
    const windowStart = start.getTime();
    const windowEnd = now.getTime();
    const transitionsInWindow = lean.filter((d) => {
      const t = new Date(d.createdAt).getTime();
      return t >= windowStart && t <= windowEnd;
    });

    const estimatedEnergyWhRounded = Math.round(totalEnergyWh * 1000) / 1000;

    return {
      days,
      averageDailyOnMinutes: Math.round((totalOnMs / 60_000 / days) * 10) / 10,
      totalFanOnMinutes,
      totalFanOnHours: Math.round((totalOnMs / 3_600_000) * 100) / 100,
      estimatedEnergyWh: estimatedEnergyWhRounded,
      energyCostKes: whToEnergyCostKes(estimatedEnergyWhRounded),
      totalRecords: transitionsInWindow.length,
      series,
    };
  }

  async getCurtainAnalytics(daysRaw?: string): Promise<CurtainAnalytics> {
    const days = this.normalizeDays(daysRaw);
    const now = new Date();
    const { start, keys } = this.window(now, days);
    const fetchFrom = new Date(start.getTime() - MS_DAY * 2);

    const { segments, lean } = await this.loadStateSegments(
      DeviceStateDeviceType.CURTAIN,
      now,
      fetchFrom,
    );

    const byDay = new Map<string, { onMs: number; weighted: number }>();
    for (const k of keys) byDay.set(k, { onMs: 0, weighted: 0 });

    for (const seg of segments) {
      if (!seg.isOn) continue;
      for (const key of keys) {
        const [y, m, d] = key.split('-').map(Number);
        const dayStart = new Date(Date.UTC(y, m - 1, d));
        const dayEnd = addUtcDays(dayStart, 1);
        const ms = overlapMs(seg.start, seg.end, dayStart, dayEnd);
        if (ms <= 0) continue;
        const row = byDay.get(key)!;
        row.onMs += ms;
        row.weighted += (ms / 60_000) * (seg.intensity / 100);
      }
    }

    let totalOpenMs = 0;
    let weighted = 0;
    const series: AnalyticsDayPoint[] = keys.map((date) => {
      const row = byDay.get(date)!;
      totalOpenMs += row.onMs;
      weighted += row.weighted;
      return {
        date,
        onMinutes: Math.round((row.onMs / 60_000) * 10) / 10,
      };
    });

    const windowStart = start.getTime();
    const windowEnd = now.getTime();
    const transitionsInWindow = lean.filter((d) => {
      const t = new Date(d.createdAt).getTime();
      return t >= windowStart && t <= windowEnd;
    });

    return {
      days,
      averageDailyOpenMinutes:
        Math.round((totalOpenMs / 60_000 / days) * 10) / 10,
      totalOpenMinutes: Math.round((totalOpenMs / 60_000) * 10) / 10,
      weightedOpenScore: Math.round(weighted * 10) / 10,
      totalRecords: transitionsInWindow.length,
      series,
    };
  }

  async getDashboardSummary(daysRaw?: string) {
    const days = this.normalizeDays(daysRaw);
    const [lights, fans, curtains] = await Promise.all([
      this.getLightAnalytics(String(days)),
      this.getFanAnalytics(String(days)),
      this.getCurtainAnalytics(String(days)),
    ]);
    return {
      days,
      lights: {
        averageDailyOnMinutes: lights.averageDailyOnMinutes,
        totalEnergyWh: lights.totalEnergyWh,
        energyCostKes: lights.energyCostKes,
      },
      fans: {
        averageDailyOnMinutes: fans.averageDailyOnMinutes,
        totalFanOnHours: fans.totalFanOnHours,
        totalFanOnMinutes: fans.totalFanOnMinutes,
        estimatedEnergyWh: fans.estimatedEnergyWh,
        energyCostKes: fans.energyCostKes,
      },
      curtains: {
        averageDailyOpenMinutes: curtains.averageDailyOpenMinutes,
        totalOpenMinutes: curtains.totalOpenMinutes,
      },
    };
  }
}
