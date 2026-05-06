import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SensorReadingsService } from '../mqtt/sensor-readings.service';
import { DevicesService } from './devices.service';
import { AnalyticsService } from './analytics.service';
import { CreateDeviceRecordDto } from './dto/create-device-record.dto';
import {
  CurtainAnalyticsDto,
  DashboardSummaryDto,
  FanAnalyticsDto,
  LightAnalyticsDto,
} from './dto/analytics-responses.dto';
import { DeviceRecordCreatedDto } from './dto/device-record-created.dto';
import { ClimateSnapshotDto } from './dto/climate-snapshot.dto';
import { CurrentDevicesStateDto } from './dto/devices-state.dto';

const DAYS_QUERY = {
  name: 'days',
  required: false,
  enum: ['1', '7', '14', '30'],
  description: 'Rolling window in days (default 7)',
} as const;

@ApiTags('Devices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices')
export class DevicesController {
  constructor(
    private readonly devices: DevicesService,
    private readonly analytics: AnalyticsService,
    private readonly sensorReadings: SensorReadingsService,
  ) {}

  @Get('current')
  @ApiOperation({
    summary: 'Current device state for all rooms',
    description:
      'Source of truth for lights, fans, and curtains (on/off and intensity per room).',
  })
  @ApiOkResponse({ type: CurrentDevicesStateDto })
  currentState() {
    return this.devices.getCurrentDevicesState();
  }

  @Get('sensors/climate')
  @ApiOperation({
    summary: 'Latest indoor temperature and humidity',
    description:
      'Last values received on MQTT topic smarthome/sensors/bme280 (JSON with temperature / humidity fields). Null until a message arrives.',
  })
  @ApiOkResponse({ type: ClimateSnapshotDto })
  climateSnapshot(): ClimateSnapshotDto {
    return this.sensorReadings.getClimateSnapshot();
  }

  @Post('lights')
  @ApiOperation({ summary: 'Log a light state sample' })
  @ApiBody({ type: CreateDeviceRecordDto })
  @ApiOkResponse({ type: DeviceRecordCreatedDto })
  createLight(@Body() dto: CreateDeviceRecordDto) {
    return this.devices.createLightRecord(dto);
  }

  @Post('fans')
  @ApiOperation({ summary: 'Log a fan state sample' })
  @ApiBody({ type: CreateDeviceRecordDto })
  @ApiOkResponse({ type: DeviceRecordCreatedDto })
  createFan(@Body() dto: CreateDeviceRecordDto) {
    return this.devices.createFanRecord(dto);
  }

  @Post('curtains')
  @ApiOperation({ summary: 'Log a curtain state sample' })
  @ApiBody({ type: CreateDeviceRecordDto })
  @ApiOkResponse({ type: DeviceRecordCreatedDto })
  createCurtain(@Body() dto: CreateDeviceRecordDto) {
    return this.devices.createCurtainRecord(dto);
  }

  @Get('lights/analytics')
  @ApiOperation({ summary: 'Light usage and energy analytics' })
  @ApiQuery(DAYS_QUERY)
  @ApiOkResponse({ type: LightAnalyticsDto })
  lightAnalytics(@Query('days') days?: string) {
    return this.analytics.getLightAnalytics(days);
  }

  @Get('fans/analytics')
  @ApiOperation({ summary: 'Fan runtime analytics' })
  @ApiQuery(DAYS_QUERY)
  @ApiOkResponse({ type: FanAnalyticsDto })
  fanAnalytics(@Query('days') days?: string) {
    return this.analytics.getFanAnalytics(days);
  }

  @Get('curtains/analytics')
  @ApiOperation({ summary: 'Curtain open-time analytics' })
  @ApiQuery(DAYS_QUERY)
  @ApiOkResponse({ type: CurtainAnalyticsDto })
  curtainAnalytics(@Query('days') days?: string) {
    return this.analytics.getCurtainAnalytics(days);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Dashboard summary across device types' })
  @ApiQuery(DAYS_QUERY)
  @ApiOkResponse({ type: DashboardSummaryDto })
  summary(@Query('days') days?: string) {
    return this.analytics.getDashboardSummary(days);
  }
}
