import { Model } from 'mongoose';
import { LightRecordDocument } from './schemas/light-record.schema';
import { FanRecordDocument } from './schemas/fan-record.schema';
import { CurtainRecordDocument } from './schemas/curtain-record.schema';
import { DeviceStateDeviceType, DeviceStateRecordDocument } from './schemas/device-state-record.schema';
import { DeviceDocument } from './schemas/device.schema';
import { CreateDeviceRecordDto } from './dto/create-device-record.dto';
import { MqttService } from '../mqtt/mqtt.service';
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
export declare class DevicesService {
    private readonly mqtt;
    private readonly lightModel;
    private readonly fanModel;
    private readonly curtainModel;
    private readonly deviceStateModel;
    private readonly deviceModel;
    private readonly logger;
    private hiveMqttDbSyncInProgress;
    constructor(mqtt: MqttService, lightModel: Model<LightRecordDocument>, fanModel: Model<FanRecordDocument>, curtainModel: Model<CurtainRecordDocument>, deviceStateModel: Model<DeviceStateRecordDocument>, deviceModel: Model<DeviceDocument>);
    private mqttKind;
    private publishDeviceToMqtt;
    syncDatabaseStateToHiveMqtt(): Promise<void>;
    private defaultRoomRows;
    private ensureThreeDevices;
    private upsertDeviceSnapshot;
    getCurrentDevicesState(): Promise<CurrentDevicesState>;
    private appendDeviceStateRecord;
    applyDeviceCommandFromMqtt(deviceType: DeviceStateDeviceType, dto: CreateDeviceRecordDto): Promise<void>;
    createLightRecord(dto: CreateDeviceRecordDto): Promise<{
        id: string;
        recordedAt: Date;
    }>;
    createFanRecord(dto: CreateDeviceRecordDto): Promise<{
        id: string;
        recordedAt: Date;
    }>;
    createCurtainRecord(dto: CreateDeviceRecordDto): Promise<{
        id: string;
        recordedAt: Date;
    }>;
}
