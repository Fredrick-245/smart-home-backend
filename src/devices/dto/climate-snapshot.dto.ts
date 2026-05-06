import { ApiProperty } from '@nestjs/swagger';

export class ClimateSnapshotDto {
  @ApiProperty({
    nullable: true,
    description: 'Degrees Celsius from the last BME280 sample',
    example: 23.4,
  })
  temperatureC: number | null;

  @ApiProperty({
    nullable: true,
    description: 'Relative humidity (%) from the last BME280 sample',
    example: 58,
  })
  humidityPct: number | null;

  @ApiProperty({
    nullable: true,
    format: 'date-time',
    description: 'When the last sample was received (ISO 8601)',
  })
  updatedAt: string | null;
}
