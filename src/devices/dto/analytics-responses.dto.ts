import { ApiProperty } from '@nestjs/swagger';

export class AnalyticsDayPointDto {
  @ApiProperty({ example: '2026-04-30' })
  date: string;

  @ApiProperty({ example: 120.5 })
  onMinutes: number;

  @ApiProperty({ example: 1.2, required: false })
  energyWh?: number;
}

export class LightAnalyticsDto {
  @ApiProperty({ enum: [1, 7, 14, 30] })
  days: number;

  @ApiProperty()
  averageDailyOnMinutes: number;

  @ApiProperty()
  totalEnergyWh: number;

  @ApiProperty({
    description:
      'Approx. cost in Kenyan Shillings for totalEnergyWh at 0.035 KES/Wh',
  })
  energyCostKes: number;

  @ApiProperty()
  totalRecords: number;

  @ApiProperty()
  onSamplesLogged: number;

  @ApiProperty({ type: [AnalyticsDayPointDto] })
  series: AnalyticsDayPointDto[];
}

export class FanAnalyticsDto {
  @ApiProperty({ enum: [1, 7, 14, 30] })
  days: number;

  @ApiProperty()
  averageDailyOnMinutes: number;

  @ApiProperty()
  totalFanOnMinutes: number;

  @ApiProperty()
  totalFanOnHours: number;

  @ApiProperty()
  estimatedEnergyWh: number;

  @ApiProperty({
    description:
      'Approx. cost in Kenyan Shillings for estimatedEnergyWh at 0.035 KES/Wh',
  })
  energyCostKes: number;

  @ApiProperty()
  totalRecords: number;

  @ApiProperty({ type: [AnalyticsDayPointDto] })
  series: AnalyticsDayPointDto[];
}

export class CurtainAnalyticsDto {
  @ApiProperty({ enum: [1, 7, 14, 30] })
  days: number;

  @ApiProperty()
  averageDailyOpenMinutes: number;

  @ApiProperty()
  totalOpenMinutes: number;

  @ApiProperty()
  weightedOpenScore: number;

  @ApiProperty()
  totalRecords: number;

  @ApiProperty({ type: [AnalyticsDayPointDto] })
  series: AnalyticsDayPointDto[];
}

export class DashboardSummaryLightsDto {
  @ApiProperty()
  averageDailyOnMinutes: number;

  @ApiProperty()
  totalEnergyWh: number;

  @ApiProperty({
    description: 'Approx. KES for totalEnergyWh at 0.035 KES/Wh',
  })
  energyCostKes: number;
}

export class DashboardSummaryFansDto {
  @ApiProperty()
  averageDailyOnMinutes: number;

  @ApiProperty()
  totalFanOnHours: number;

  @ApiProperty()
  totalFanOnMinutes: number;

  @ApiProperty()
  estimatedEnergyWh: number;

  @ApiProperty({
    description: 'Approx. KES for estimatedEnergyWh at 0.035 KES/Wh',
  })
  energyCostKes: number;
}

export class DashboardSummaryCurtainsDto {
  @ApiProperty()
  averageDailyOpenMinutes: number;

  @ApiProperty()
  totalOpenMinutes: number;
}

export class DashboardSummaryDto {
  @ApiProperty({ enum: [1, 7, 14, 30] })
  days: number;

  @ApiProperty({ type: DashboardSummaryLightsDto })
  lights: DashboardSummaryLightsDto;

  @ApiProperty({ type: DashboardSummaryFansDto })
  fans: DashboardSummaryFansDto;

  @ApiProperty({ type: DashboardSummaryCurtainsDto })
  curtains: DashboardSummaryCurtainsDto;
}
