import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { LivenessPayload, ReadinessPayload } from '@adcms/shared';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Application liveness' })
  @ApiOkResponse({ description: 'The API process is alive.' })
  liveness(): LivenessPayload {
    return this.health.liveness();
  }

  @Get('ready')
  @HttpCode(HttpStatus.SERVICE_UNAVAILABLE)
  @ApiOperation({ summary: 'Application readiness (not ready until dependencies are implemented)' })
  @ApiServiceUnavailableResponse({ description: 'Dependencies are not configured or connected.' })
  readiness(): ReadinessPayload {
    return this.health.readiness();
  }
}
