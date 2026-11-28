import { Controller, Get, Res } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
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
  @ApiOperation({ summary: 'Application readiness based on real dependency probes' })
  @ApiOkResponse({ description: 'Required configured dependencies are reachable.' })
  @ApiServiceUnavailableResponse({
    description: 'A required dependency is unavailable or unconfigured.',
  })
  async readiness(@Res({ passthrough: true }) response: Response): Promise<ReadinessPayload> {
    const payload = await this.health.readiness();
    response.status(payload.ready ? 200 : 503);
    return payload;
  }
}
