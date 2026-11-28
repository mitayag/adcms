import { Inject, Injectable } from '@nestjs/common';
import type { LivenessPayload, ReadinessPayload } from '@adcms/shared';
import type { ServerConfig } from '@adcms/config/server';
import { APP_CONFIG } from '../config/app-config.module';
import { DependenciesService } from './dependencies.service';

@Injectable()
export class HealthService {
  constructor(
    @Inject(APP_CONFIG) private readonly config: ServerConfig,
    private readonly dependencies: DependenciesService,
  ) {}

  liveness(): LivenessPayload {
    return {
      status: 'ok',
      app: 'adcms-api',
      version: this.config.appVersion,
      environment: this.config.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    };
  }

  /**
   * Readiness is based on actual probes. Database is required; Redis is required
   * only when configured. No schema/business readiness is claimed in Stage 1B.
   */
  async readiness(): Promise<ReadinessPayload> {
    const [database, redis] = await Promise.all([
      this.dependencies.checkDatabase(),
      this.dependencies.checkRedis(),
    ]);

    const ready = database.status === 'up' && (redis.configured ? redis.status === 'up' : true);

    return {
      status: ready ? 'ok' : 'degraded',
      ready,
      app: 'adcms-api',
      version: this.config.appVersion,
      timestamp: new Date().toISOString(),
      dependencies: { database, redis },
    };
  }
}
