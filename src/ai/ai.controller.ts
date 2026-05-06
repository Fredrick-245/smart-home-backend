import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { AiSceneRequestDto } from './dto/ai-scene-request.dto';
import { AiSceneResponseDto } from './dto/ai-scene-response.dto';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('scene')
  @ApiOperation({
    summary: 'Generate an AI-tuned scene for the home',
    description:
      "Uses OpenAI to decide the on/off state and intensity for every light, fan, and curtain in every room based on the time of day at the user's location and their recent device-usage history.",
  })
  @ApiBody({ type: AiSceneRequestDto })
  @ApiOkResponse({ type: AiSceneResponseDto })
  generateScene(@Body() body: AiSceneRequestDto): Promise<AiSceneResponseDto> {
    return this.ai.generateScene(body);
  }
}
