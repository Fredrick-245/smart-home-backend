import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  LightRecord,
  LightRecordDocument,
} from './schemas/light-record.schema';
import { FanRecord, FanRecordDocument } from './schemas/fan-record.schema';
import {
  CurtainRecord,
  CurtainRecordDocument,
} from './schemas/curtain-record.schema';
import {
  DeviceStateDeviceType,
  DeviceStateRecord,
  DeviceStateRecordDocument,
} from './schemas/device-state-record.schema';
import {
  DEVICE_ROOMS,
  Device,
  DeviceDocument,
  RoomDeviceState,
} from './schemas/device.schema';
import { CreateDeviceRecordDto } from './dto/create-device-record.dto';
import { MqttService } from '../mqtt/mqtt.service';
import {
  deviceCommandTopic,
  type MqttDeviceKind,
} from '../mqtt/mqtt-device-topics';

export type RoomStateRow = {
  room: string;
  isOn: boolean;
  intensity: number;
};

export type CurrentDevicesState = {
  lights: RoomStateRow[];
  fans: RoomStateRow[];
  curtains: RoomStateRow[];
};

@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);
  private hiveMqttDbSyncInProgress = false;

  constructor(
    private readonly mqtt: MqttService,
    @InjectModel(LightRecord.name)
    private readonly lightModel: Model<LightRecordDocument>,
    @InjectModel(FanRecord.name)
    private readonly fanModel: Model<FanRecordDocument>,
    @InjectModel(CurtainRecord.name)
    private readonly curtainModel: Model<CurtainRecordDocument>,
    @InjectModel(DeviceStateRecord.name)
    private readonly deviceStateModel: Model<DeviceStateRecordDocument>,
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
  ) {}

  private mqttKind(deviceType: DeviceStateDeviceType): MqttDeviceKind {
    switch (deviceType) {
      case DeviceStateDeviceType.LIGHT:
        return 'light';
      case DeviceStateDeviceType.FAN:
        return 'fan';
      case DeviceStateDeviceType.CURTAIN:
        return 'curtain';
    }
  }

  /** Publishes one room row to HiveMQ (same topic shape as live API updates). */
  private publishDeviceToMqtt(
    deviceType: DeviceStateDeviceType,
    dto: CreateDeviceRecordDto,
  ): Promise<void> {
    const topic = deviceCommandTopic(this.mqttKind(deviceType), dto.room);
    const payload = JSON.stringify({
      deviceType,
      isOn: dto.isOn,
      intensity: dto.intensity,
    });
    return this.mqtt.publish(topic, payload, { qos: 0 }).catch((err: Error) => {
      this.logger.warn(
        `MQTT publish skipped/failed (${topic}): ${err.message}`,
      );
    });
  }

  /**
   * Pushes the current DB snapshot for all rooms and device kinds to MQTT so
   * the broker (and therefore the ESP32 / Flutter clients) match Mongo.
   *
   * Triggered on demand by `MqttService` when an ESP32 publishes to
   * `smarthome/sync/request` (e.g. right after boot or a Wi-Fi reconnect).
   * Internally guards against overlap so concurrent sync requests collapse
   * into a single broadcast.
   */
  async syncDatabaseStateToHiveMqtt(): Promise<void> {
    if (this.hiveMqttDbSyncInProgress) {
      this.logger.debug(
        'syncDatabaseStateToHiveMqtt: sync already running; ignoring duplicate request.',
      );
      return;
    }
    if (!this.mqtt.isConnected()) {
      this.logger.warn(
        'syncDatabaseStateToHiveMqtt: MQTT client is not connected; cannot push state.',
      );
      return;
    }
    this.hiveMqttDbSyncInProgress = true;
    try {
      const state = await this.getCurrentDevicesState();
      const room = (r: string) => r as CreateDeviceRecordDto['room'];
      const publishes: Promise<void>[] = [];
      for (const row of state.lights) {
        publishes.push(
          this.publishDeviceToMqtt(DeviceStateDeviceType.LIGHT, {
            room: room(row.room),
            isOn: row.isOn,
            intensity: row.intensity,
          }),
        );
      }
      for (const row of state.fans) {
        publishes.push(
          this.publishDeviceToMqtt(DeviceStateDeviceType.FAN, {
            room: room(row.room),
            isOn: row.isOn,
            intensity: row.intensity,
          }),
        );
      }
      for (const row of state.curtains) {
        publishes.push(
          this.publishDeviceToMqtt(DeviceStateDeviceType.CURTAIN, {
            room: room(row.room),
            isOn: row.isOn,
            intensity: row.intensity,
          }),
        );
      }
      await Promise.allSettled(publishes);
      this.logger.log(
        `Sync push: republished ${publishes.length} device rows to HiveMQ.`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`syncDatabaseStateToHiveMqtt failed: ${msg}`);
    } finally {
      this.hiveMqttDbSyncInProgress = false;
    }
  }

  private defaultRoomRows(): RoomDeviceState[] {
    return DEVICE_ROOMS.map((room) => ({
      room,
      isOn: false,
      intensity: 0,
    }));
  }

  /** Ensures three device docs (light, fan, curtain), each with all rooms. */
  private async ensureThreeDevices() {
    for (const deviceType of Object.values(DeviceStateDeviceType)) {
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
      doc.rooms = DEVICE_ROOMS.map((name) => {
        const row = byRoom.get(name)!;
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

  private async upsertDeviceSnapshot(
    deviceType: DeviceStateDeviceType,
    dto: CreateDeviceRecordDto,
    republish: boolean = true,
  ) {
    await this.ensureThreeDevices();

    const updated = await this.deviceModel
      .updateOne(
        { deviceType },
        {
          $set: {
            'rooms.$[r].isOn': dto.isOn,
            'rooms.$[r].intensity': dto.intensity,
          },
        },
        { arrayFilters: [{ 'r.room': dto.room }] },
      )
      .exec();

    if (updated.matchedCount === 0) {
      this.logger.warn(
        `upsertDeviceSnapshot: no device doc for type ${deviceType}; MQTT not sent`,
      );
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
        await this.deviceModel.updateOne(
          { deviceType },
          {
            $push: {
              rooms: {
                room: dto.room,
                isOn: dto.isOn,
                intensity: dto.intensity,
              },
            },
          },
        );
      }
    }

    if (republish) {
      void this.publishDeviceToMqtt(deviceType, dto);
    }
  }

  async getCurrentDevicesState(): Promise<CurrentDevicesState> {
    await this.ensureThreeDevices();
    const docs = await this.deviceModel.find().lean().exec();
    const byType = new Map(
      docs.map((d) => [d.deviceType, d.rooms as RoomStateRow[]]),
    );
    const ordered = (rows: RoomStateRow[] | undefined): RoomStateRow[] =>
      DEVICE_ROOMS.map((roomName) => {
        const row = rows?.find((x) => x.room === roomName);
        return {
          room: roomName,
          isOn: row?.isOn ?? false,
          intensity: row?.intensity ?? 0,
        };
      });
    return {
      lights: ordered(byType.get(DeviceStateDeviceType.LIGHT)),
      fans: ordered(byType.get(DeviceStateDeviceType.FAN)),
      curtains: ordered(byType.get(DeviceStateDeviceType.CURTAIN)),
    };
  }

  /**
   * Close the in-flight state row (if any) and insert the new transition row.
   */
  private async appendDeviceStateRecord(
    deviceType: DeviceStateDeviceType,
    dto: CreateDeviceRecordDto,
    sourceEventId: Types.ObjectId,
  ) {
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
      await this.deviceStateModel.updateOne(
        { _id: open._id },
        { $set: { endedAt: now } },
      );
    } else {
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

  /**
   * Persist a device command that arrived over MQTT (e.g. ESP32 potentiometer,
   * Flutter app). Mirrors `createXxxRecord` but skips republishing back to the
   * broker so we don't echo the message that just woke us up.
   */
  async applyDeviceCommandFromMqtt(
    deviceType: DeviceStateDeviceType,
    dto: CreateDeviceRecordDto,
  ): Promise<void> {
    let rawId: Types.ObjectId;
    if (deviceType === DeviceStateDeviceType.LIGHT) {
      const doc = await this.lightModel.create({
        room: dto.room,
        isOn: dto.isOn,
        intensity: dto.intensity,
        recordedAt: new Date(),
      });
      rawId = doc._id;
    } else if (deviceType === DeviceStateDeviceType.FAN) {
      const doc = await this.fanModel.create({
        room: dto.room,
        isOn: dto.isOn,
        intensity: dto.intensity,
        recordedAt: new Date(),
      });
      rawId = doc._id;
    } else {
      const doc = await this.curtainModel.create({
        room: dto.room,
        isOn: dto.isOn,
        intensity: dto.intensity,
        recordedAt: new Date(),
      });
      rawId = doc._id;
    }
    await this.appendDeviceStateRecord(deviceType, dto, rawId);
    await this.upsertDeviceSnapshot(deviceType, dto, /* republish */ false);
  }

  async createLightRecord(dto: CreateDeviceRecordDto) {
    const doc = await this.lightModel.create({
      room: dto.room,
      isOn: dto.isOn,
      intensity: dto.intensity,
      recordedAt: new Date(),
    });
    await this.appendDeviceStateRecord(
      DeviceStateDeviceType.LIGHT,
      dto,
      doc._id,
    );
    await this.upsertDeviceSnapshot(DeviceStateDeviceType.LIGHT, dto);
    return { id: String(doc._id), recordedAt: doc.recordedAt };
  }

  async createFanRecord(dto: CreateDeviceRecordDto) {
    const doc = await this.fanModel.create({
      room: dto.room,
      isOn: dto.isOn,
      intensity: dto.intensity,
      recordedAt: new Date(),
    });
    await this.appendDeviceStateRecord(DeviceStateDeviceType.FAN, dto, doc._id);
    await this.upsertDeviceSnapshot(DeviceStateDeviceType.FAN, dto);
    return { id: String(doc._id), recordedAt: doc.recordedAt };
  }

  async createCurtainRecord(dto: CreateDeviceRecordDto) {
    const doc = await this.curtainModel.create({
      room: dto.room,
      isOn: dto.isOn,
      intensity: dto.intensity,
      recordedAt: new Date(),
    });
    await this.appendDeviceStateRecord(
      DeviceStateDeviceType.CURTAIN,
      dto,
      doc._id,
    );
    await this.upsertDeviceSnapshot(DeviceStateDeviceType.CURTAIN, dto);
    return { id: String(doc._id), recordedAt: doc.recordedAt };
  }
}
