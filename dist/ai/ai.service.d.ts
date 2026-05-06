import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { DeviceStateRecordDocument } from '../devices/schemas/device-state-record.schema';
import { AiSceneRequestDto } from './dto/ai-scene-request.dto';
import { AiSceneResponseDto } from './dto/ai-scene-response.dto';
export declare class AiService {
    private readonly config;
    private readonly deviceStateModel;
    private readonly logger;
    private client;
    private readonly model;
    constructor(config: ConfigService, deviceStateModel: Model<DeviceStateRecordDocument>);
    generateScene(body: AiSceneRequestDto): Promise<AiSceneResponseDto>;
    private askModel;
    private normaliseRooms;
    private heuristicScene;
    private normaliseBucket;
    private localHour;
    private guessTimezoneFromOffset;
    private loadRecentHistory;
}
