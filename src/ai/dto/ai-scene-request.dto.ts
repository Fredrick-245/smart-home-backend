import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class AiSceneRequestDto {
  @ApiPropertyOptional({
    description:
      'Latitude in decimal degrees from the browser geolocation API.',
    example: -1.2921,
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat?: number;

  @ApiPropertyOptional({
    description:
      'Longitude in decimal degrees from the browser geolocation API.',
    example: 36.8219,
  })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng?: number;

  @ApiPropertyOptional({
    description:
      'IANA time zone of the user (e.g. "Africa/Nairobi"). Used to localise time-of-day reasoning.',
    example: 'Africa/Nairobi',
  })
  @IsOptional()
  @IsString()
  timezone?: string;
}
