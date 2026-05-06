import { IsBoolean, IsIn, IsNumber, Max, Min } from 'class-validator';

const ROOMS = ['Living', 'Kitchen', 'Bedroom'] as const;

export class CreateDeviceRecordDto {
  @IsIn([...ROOMS])
  room: (typeof ROOMS)[number];

  @IsBoolean()
  isOn: boolean;

  @IsNumber()
  @Min(0)
  @Max(100)
  intensity: number;
}
