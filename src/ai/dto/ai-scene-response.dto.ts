import { ApiProperty } from '@nestjs/swagger';

export class AiDeviceSlotDto {
  @ApiProperty({ example: true })
  isOn: boolean;

  @ApiProperty({ example: 55, minimum: 0, maximum: 100 })
  intensity: number;
}

export class AiRoomSceneDto {
  @ApiProperty({ enum: ['Living', 'Kitchen', 'Bedroom'] })
  room: 'Living' | 'Kitchen' | 'Bedroom';

  @ApiProperty({ type: AiDeviceSlotDto })
  light: AiDeviceSlotDto;

  @ApiProperty({ type: AiDeviceSlotDto })
  fan: AiDeviceSlotDto;

  @ApiProperty({ type: AiDeviceSlotDto })
  curtain: AiDeviceSlotDto;
}

export class AiSceneResponseDto {
  @ApiProperty({
    example: '2026-05-05T17:06:00.000Z',
    description: 'When the scene was generated (UTC).',
  })
  generatedAt: string;

  @ApiProperty({
    example: 'evening',
    description: 'Coarse time-of-day bucket the model reasoned about.',
  })
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';

  @ApiProperty({
    example:
      'Evening hours with fading daylight – warm dim lighting, fans low, curtains mostly open.',
    description: 'Short rationale from the model for transparency in the UI.',
  })
  rationale: string;

  @ApiProperty({ type: [AiRoomSceneDto] })
  rooms: AiRoomSceneDto[];

  @ApiProperty({
    example: 'gpt-4o-mini',
    description: 'Underlying OpenAI model that produced the scene.',
  })
  model: string;
}
