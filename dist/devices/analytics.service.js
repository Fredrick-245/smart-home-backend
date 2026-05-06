"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const device_state_record_schema_1 = require("./schemas/device-state-record.schema");
const MS_DAY = 86_400_000;
const LIGHT_BASE_W = 12;
const FAN_BASE_W = 40;
const KES_PER_WH = 0.035;
function whToEnergyCostKes(wh) {
    return Math.round(wh * KES_PER_WH * 100) / 100;
}
function startOfUtcDay(d) {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
function addUtcDays(d, n) {
    return new Date(d.getTime() + n * MS_DAY);
}
function utcDayKey(d) {
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
function enumerateUtcDayKeys(from, to) {
    const keys = [];
    let cur = startOfUtcDay(from).getTime();
    const end = startOfUtcDay(to).getTime();
    while (cur <= end) {
        keys.push(utcDayKey(new Date(cur)));
        cur += MS_DAY;
    }
    return keys;
}
function overlapMs(segStart, segEnd, rangeStart, rangeEnd) {
    const a = Math.max(segStart.getTime(), rangeStart.getTime());
    const b = Math.min(segEnd.getTime(), rangeEnd.getTime());
    return Math.max(0, b - a);
}
let AnalyticsService = class AnalyticsService {
    deviceStateModel;
    constructor(deviceStateModel) {
        this.deviceStateModel = deviceStateModel;
    }
    normalizeDays(raw) {
        const n = Number(raw);
        if (n === 1 || n === 7 || n === 14 || n === 30)
            return n;
        return 7;
    }
    window(now, days) {
        const end = startOfUtcDay(now);
        const start = addUtcDays(end, -(days - 1));
        const keys = enumerateUtcDayKeys(start, end);
        return { start, keys };
    }
    aggregateSegmentsToDays(segments, dayKeys, opts) {
        const byDay = new Map();
        for (const k of dayKeys) {
            byDay.set(k, { onMs: 0, energyWh: 0 });
        }
        for (const seg of segments) {
            if (!seg.isOn)
                continue;
            for (const key of dayKeys) {
                const [y, m, d] = key.split('-').map(Number);
                const dayStart = new Date(Date.UTC(y, m - 1, d));
                const dayEnd = addUtcDays(dayStart, 1);
                const ms = overlapMs(seg.start, seg.end, dayStart, dayEnd);
                if (ms <= 0)
                    continue;
                const row = byDay.get(key);
                row.onMs += ms;
                if (opts.energy) {
                    row.energyWh += opts.energy(seg, ms);
                }
            }
        }
        return { byDay };
    }
    async loadStateSegments(deviceType, now, fetchFrom) {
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
        const segments = [];
        for (const d of lean) {
            const start = new Date(d.createdAt);
            const end = d.endedAt ? new Date(d.endedAt) : now;
            if (end.getTime() <= fetchFrom.getTime() ||
                start.getTime() >= now.getTime()) {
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
    async getLightAnalytics(daysRaw) {
        const days = this.normalizeDays(daysRaw);
        const now = new Date();
        const { start, keys } = this.window(now, days);
        const fetchFrom = new Date(start.getTime() - MS_DAY * 2);
        const { segments, lean } = await this.loadStateSegments(device_state_record_schema_1.DeviceStateDeviceType.LIGHT, now, fetchFrom);
        const byDay = new Map();
        for (const k of keys)
            byDay.set(k, { onMs: 0, energyWh: 0 });
        const { byDay: partial } = this.aggregateSegmentsToDays(segments, keys, {
            energy: (seg, ms) => (LIGHT_BASE_W * (seg.intensity / 100) * ms) / 3_600_000,
        });
        for (const k of keys) {
            const t = byDay.get(k);
            const p = partial.get(k);
            t.onMs += p.onMs;
            t.energyWh += p.energyWh;
        }
        let totalOnMs = 0;
        let totalEnergyWh = 0;
        const series = keys.map((date) => {
            const { onMs, energyWh } = byDay.get(date);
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
    async getFanAnalytics(daysRaw) {
        const days = this.normalizeDays(daysRaw);
        const now = new Date();
        const { start, keys } = this.window(now, days);
        const fetchFrom = new Date(start.getTime() - MS_DAY * 2);
        const { segments, lean } = await this.loadStateSegments(device_state_record_schema_1.DeviceStateDeviceType.FAN, now, fetchFrom);
        const byDay = new Map();
        for (const k of keys)
            byDay.set(k, { onMs: 0, energyWh: 0 });
        const { byDay: partial } = this.aggregateSegmentsToDays(segments, keys, {
            energy: (seg, ms) => (FAN_BASE_W * (seg.intensity / 100) * ms) / 3_600_000,
        });
        for (const k of keys) {
            const t = byDay.get(k);
            const p = partial.get(k);
            t.onMs += p.onMs;
            t.energyWh += p.energyWh;
        }
        let totalOnMs = 0;
        let totalEnergyWh = 0;
        const series = keys.map((date) => {
            const { onMs, energyWh } = byDay.get(date);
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
    async getCurtainAnalytics(daysRaw) {
        const days = this.normalizeDays(daysRaw);
        const now = new Date();
        const { start, keys } = this.window(now, days);
        const fetchFrom = new Date(start.getTime() - MS_DAY * 2);
        const { segments, lean } = await this.loadStateSegments(device_state_record_schema_1.DeviceStateDeviceType.CURTAIN, now, fetchFrom);
        const byDay = new Map();
        for (const k of keys)
            byDay.set(k, { onMs: 0, weighted: 0 });
        for (const seg of segments) {
            if (!seg.isOn)
                continue;
            for (const key of keys) {
                const [y, m, d] = key.split('-').map(Number);
                const dayStart = new Date(Date.UTC(y, m - 1, d));
                const dayEnd = addUtcDays(dayStart, 1);
                const ms = overlapMs(seg.start, seg.end, dayStart, dayEnd);
                if (ms <= 0)
                    continue;
                const row = byDay.get(key);
                row.onMs += ms;
                row.weighted += (ms / 60_000) * (seg.intensity / 100);
            }
        }
        let totalOpenMs = 0;
        let weighted = 0;
        const series = keys.map((date) => {
            const row = byDay.get(date);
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
            averageDailyOpenMinutes: Math.round((totalOpenMs / 60_000 / days) * 10) / 10,
            totalOpenMinutes: Math.round((totalOpenMs / 60_000) * 10) / 10,
            weightedOpenScore: Math.round(weighted * 10) / 10,
            totalRecords: transitionsInWindow.length,
            series,
        };
    }
    async getDashboardSummary(daysRaw) {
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
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(device_state_record_schema_1.DeviceStateRecord.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map