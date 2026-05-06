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
var DevicesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DevicesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const light_record_schema_1 = require("./schemas/light-record.schema");
const fan_record_schema_1 = require("./schemas/fan-record.schema");
const curtain_record_schema_1 = require("./schemas/curtain-record.schema");
const device_state_record_schema_1 = require("./schemas/device-state-record.schema");
const device_schema_1 = require("./schemas/device.schema");
const mqtt_service_1 = require("../mqtt/mqtt.service");
const mqtt_device_topics_1 = require("../mqtt/mqtt-device-topics");
let DevicesService = DevicesService_1 = class DevicesService {
    mqtt;
    lightModel;
    fanModel;
    curtainModel;
    deviceStateModel;
    deviceModel;
    logger = new common_1.Logger(DevicesService_1.name);
    hiveMqttDbSyncInProgress = false;
    constructor(mqtt, lightModel, fanModel, curtainModel, deviceStateModel, deviceModel) {
        this.mqtt = mqtt;
        this.lightModel = lightModel;
        this.fanModel = fanModel;
        this.curtainModel = curtainModel;
        this.deviceStateModel = deviceStateModel;
        this.deviceModel = deviceModel;
    }
    mqttKind(deviceType) {
        switch (deviceType) {
            case device_state_record_schema_1.DeviceStateDeviceType.LIGHT:
                return 'light';
            case device_state_record_schema_1.DeviceStateDeviceType.FAN:
                return 'fan';
            case device_state_record_schema_1.DeviceStateDeviceType.CURTAIN:
                return 'curtain';
        }
    }
    publishDeviceToMqtt(deviceType, dto) {
        const topic = (0, mqtt_device_topics_1.deviceCommandTopic)(this.mqttKind(deviceType), dto.room);
        const payload = JSON.stringify({
            deviceType,
            isOn: dto.isOn,
            intensity: dto.intensity,
        });
        return this.mqtt.publish(topic, payload, { qos: 0 }).catch((err) => {
            this.logger.warn(`MQTT publish skipped/failed (${topic}): ${err.message}`);
        });
    }
    async syncDatabaseStateToHiveMqtt() {
        if (this.hiveMqttDbSyncInProgress) {
            this.logger.debug('syncDatabaseStateToHiveMqtt: sync already running; ignoring duplicate request.');
            return;
        }
        if (!this.mqtt.isConnected()) {
            this.logger.warn('syncDatabaseStateToHiveMqtt: MQTT client is not connected; cannot push state.');
            return;
        }
        this.hiveMqttDbSyncInProgress = true;
        try {
            const state = await this.getCurrentDevicesState();
            const room = (r) => r;
            const publishes = [];
            for (const row of state.lights) {
                publishes.push(this.publishDeviceToMqtt(device_state_record_schema_1.DeviceStateDeviceType.LIGHT, {
                    room: room(row.room),
                    isOn: row.isOn,
                    intensity: row.intensity,
                }));
            }
            for (const row of state.fans) {
                publishes.push(this.publishDeviceToMqtt(device_state_record_schema_1.DeviceStateDeviceType.FAN, {
                    room: room(row.room),
                    isOn: row.isOn,
                    intensity: row.intensity,
                }));
            }
            for (const row of state.curtains) {
                publishes.push(this.publishDeviceToMqtt(device_state_record_schema_1.DeviceStateDeviceType.CURTAIN, {
                    room: room(row.room),
                    isOn: row.isOn,
                    intensity: row.intensity,
                }));
            }
            await Promise.allSettled(publishes);
            this.logger.log(`Sync push: republished ${publishes.length} device rows to HiveMQ.`);
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            this.logger.warn(`syncDatabaseStateToHiveMqtt failed: ${msg}`);
        }
        finally {
            this.hiveMqttDbSyncInProgress = false;
        }
    }
    defaultRoomRows() {
        return device_schema_1.DEVICE_ROOMS.map((room) => ({
            room,
            isOn: false,
            intensity: 0,
        }));
    }
    async ensureThreeDevices() {
        for (const deviceType of Object.values(device_state_record_schema_1.DeviceStateDeviceType)) {
            const doc = await this.deviceModel.findOne({ deviceType }).exec();
            if (!doc) {
                await this.deviceModel.create({
                    deviceType,
                    rooms: this.defaultRoomRows(),
                });
                continue;
            }
            const rows = doc.rooms?.length ? [...doc.rooms] : this.defaultRoomRows();
            const byRoom = new Map(rows.map((r) => [r.room, r]));
            for (const seed of this.defaultRoomRows()) {
                if (!byRoom.has(seed.room)) {
                    byRoom.set(seed.room, { ...seed });
                }
            }
            doc.rooms = device_schema_1.DEVICE_ROOMS.map((name) => {
                const row = byRoom.get(name);
                return {
                    room: name,
                    isOn: row.isOn,
                    intensity: row.intensity,
                };
            });
            doc.markModified('rooms');
            await doc.save();
        }
    }
    async upsertDeviceSnapshot(deviceType, dto, republish = true) {
        await this.ensureThreeDevices();
        const updated = await this.deviceModel
            .updateOne({ deviceType }, {
            $set: {
                'rooms.$[r].isOn': dto.isOn,
                'rooms.$[r].intensity': dto.intensity,
            },
        }, { arrayFilters: [{ 'r.room': dto.room }] })
            .exec();
        if (updated.matchedCount === 0) {
            this.logger.warn(`upsertDeviceSnapshot: no device doc for type ${deviceType}; MQTT not sent`);
            return;
        }
        if (updated.modifiedCount === 0) {
            const hasRoom = await this.deviceModel
                .findOne({
                deviceType,
                rooms: { $elemMatch: { room: dto.room } },
            })
                .select({ _id: 1 })
                .lean()
                .exec();
            if (!hasRoom) {
                await this.deviceModel.updateOne({ deviceType }, {
                    $push: {
                        rooms: {
                            room: dto.room,
                            isOn: dto.isOn,
                            intensity: dto.intensity,
                        },
                    },
                });
            }
        }
        if (republish) {
            void this.publishDeviceToMqtt(deviceType, dto);
        }
    }
    async getCurrentDevicesState() {
        await this.ensureThreeDevices();
        const docs = await this.deviceModel.find().lean().exec();
        const byType = new Map(docs.map((d) => [d.deviceType, d.rooms]));
        const ordered = (rows) => device_schema_1.DEVICE_ROOMS.map((roomName) => {
            const row = rows?.find((x) => x.room === roomName);
            return {
                room: roomName,
                isOn: row?.isOn ?? false,
                intensity: row?.intensity ?? 0,
            };
        });
        return {
            lights: ordered(byType.get(device_state_record_schema_1.DeviceStateDeviceType.LIGHT)),
            fans: ordered(byType.get(device_state_record_schema_1.DeviceStateDeviceType.FAN)),
            curtains: ordered(byType.get(device_state_record_schema_1.DeviceStateDeviceType.CURTAIN)),
        };
    }
    async appendDeviceStateRecord(deviceType, dto, sourceEventId) {
        const now = new Date();
        const open = await this.deviceStateModel
            .findOne({
            deviceType,
            room: dto.room,
            endedAt: null,
        })
            .sort({ createdAt: -1 })
            .exec();
        let wasOn = false;
        if (open) {
            wasOn = open.isOn;
            await this.deviceStateModel.updateOne({ _id: open._id }, { $set: { endedAt: now } });
        }
        else {
            const prev = await this.deviceStateModel
                .findOne({ deviceType, room: dto.room })
                .sort({ createdAt: -1 })
                .lean()
                .exec();
            wasOn = prev?.isOn ?? false;
        }
        await this.deviceStateModel.create({
            deviceType,
            sourceEventId,
            room: dto.room,
            wasOn,
            isOn: dto.isOn,
            intensity: dto.intensity,
            createdAt: now,
            endedAt: null,
        });
    }
    async applyDeviceCommandFromMqtt(deviceType, dto) {
        let rawId;
        if (deviceType === device_state_record_schema_1.DeviceStateDeviceType.LIGHT) {
            const doc = await this.lightModel.create({
                room: dto.room,
                isOn: dto.isOn,
                intensity: dto.intensity,
                recordedAt: new Date(),
            });
            rawId = doc._id;
        }
        else if (deviceType === device_state_record_schema_1.DeviceStateDeviceType.FAN) {
            const doc = await this.fanModel.create({
                room: dto.room,
                isOn: dto.isOn,
                intensity: dto.intensity,
                recordedAt: new Date(),
            });
            rawId = doc._id;
        }
        else {
            const doc = await this.curtainModel.create({
                room: dto.room,
                isOn: dto.isOn,
                intensity: dto.intensity,
                recordedAt: new Date(),
            });
            rawId = doc._id;
        }
        await this.appendDeviceStateRecord(deviceType, dto, rawId);
        await this.upsertDeviceSnapshot(deviceType, dto, false);
    }
    async createLightRecord(dto) {
        const doc = await this.lightModel.create({
            room: dto.room,
            isOn: dto.isOn,
            intensity: dto.intensity,
            recordedAt: new Date(),
        });
        await this.appendDeviceStateRecord(device_state_record_schema_1.DeviceStateDeviceType.LIGHT, dto, doc._id);
        await this.upsertDeviceSnapshot(device_state_record_schema_1.DeviceStateDeviceType.LIGHT, dto);
        return { id: String(doc._id), recordedAt: doc.recordedAt };
    }
    async createFanRecord(dto) {
        const doc = await this.fanModel.create({
            room: dto.room,
            isOn: dto.isOn,
            intensity: dto.intensity,
            recordedAt: new Date(),
        });
        await this.appendDeviceStateRecord(device_state_record_schema_1.DeviceStateDeviceType.FAN, dto, doc._id);
        await this.upsertDeviceSnapshot(device_state_record_schema_1.DeviceStateDeviceType.FAN, dto);
        return { id: String(doc._id), recordedAt: doc.recordedAt };
    }
    async createCurtainRecord(dto) {
        const doc = await this.curtainModel.create({
            room: dto.room,
            isOn: dto.isOn,
            intensity: dto.intensity,
            recordedAt: new Date(),
        });
        await this.appendDeviceStateRecord(device_state_record_schema_1.DeviceStateDeviceType.CURTAIN, dto, doc._id);
        await this.upsertDeviceSnapshot(device_state_record_schema_1.DeviceStateDeviceType.CURTAIN, dto);
        return { id: String(doc._id), recordedAt: doc.recordedAt };
    }
};
exports.DevicesService = DevicesService;
exports.DevicesService = DevicesService = DevicesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, mongoose_1.InjectModel)(light_record_schema_1.LightRecord.name)),
    __param(2, (0, mongoose_1.InjectModel)(fan_record_schema_1.FanRecord.name)),
    __param(3, (0, mongoose_1.InjectModel)(curtain_record_schema_1.CurtainRecord.name)),
    __param(4, (0, mongoose_1.InjectModel)(device_state_record_schema_1.DeviceStateRecord.name)),
    __param(5, (0, mongoose_1.InjectModel)(device_schema_1.Device.name)),
    __metadata("design:paramtypes", [mqtt_service_1.MqttService,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], DevicesService);
//# sourceMappingURL=devices.service.js.map