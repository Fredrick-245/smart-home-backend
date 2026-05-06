import { ApiProperty } from '@nestjs/swagger';

export class DeviceRecordCreatedDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ format: 'date-time' })
  recordedAt: Date;
}
