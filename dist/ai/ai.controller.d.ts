import { AiService } from './ai.service';
import { AiSceneRequestDto } from './dto/ai-scene-request.dto';
import { AiSceneResponseDto } from './dto/ai-scene-response.dto';
export declare class AiController {
    private readonly ai;
    constructor(ai: AiService);
    generateScene(body: AiSceneRequestDto): Promise<AiSceneResponseDto>;
}
