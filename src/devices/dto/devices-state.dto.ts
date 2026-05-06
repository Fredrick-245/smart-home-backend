import { ApiProperty } from '@nestjs/swagger';

export class RoomDeviceStateDto {
  @ApiProperty({ enum: ['Living', 'Kitchen', 'Bedroom'] })
  room: string;

  @ApiProperty()
  isOn: boolean;

  @ApiProperty({ minimum: 0, maximum: 100 })
  intensity: number;
}

export class CurrentDevicesStateDto {
  @ApiProperty({
    type: [RoomDeviceStateDto],
    description: 'Per-room light levels (intensity) and on state',
  })
  lights: RoomDeviceStateDto[];

  @ApiProperty({
    type: [RoomDeviceStateDto],
    description: 'Per-room fan speed and on state',
  })
  fans: RoomDeviceStateDto[];

  @ApiProperty({
    type: [RoomDeviceStateDto],
    description: 'Per-room curtain openness and on state',
  })
  curtains: RoomDeviceStateDto[];
}
