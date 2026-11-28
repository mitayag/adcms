import { Inject, Injectable } from '@nestjs/common';
import type { DependencyStatus, LivenessPayload, ReadinessPayload } from '@adcms/shared';
import type { ServerConfig } from '@adcms/config/server';
import { APP_CONFIG } from '../config/app-config.module';

@Injectable()
export class HealthService {
  constructor(@Inject(APP_CONFIG) private readonly config: ServerConfig) {}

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
   * Readiness is intentionally not "ready" in Stage 1A: no database or Redis
   * integration exists yet, so claiming readiness would be false.
   */
  readiness(): ReadinessPayload {
    const database: DependencyStatus = this.config.databaseUrl
      ? {
          configured: true,
          status: 'not_checked',
          message: 'Database integration is not implemented in Stage 1A.',
        }
      : {
          configured: false,
          status: 'not_configured',
          message: 'DATABASE_URL is not configured.',
        };
    const redis: DependencyStatus = this.config.redisUrl
      ? {
          configured: true,
          status: 'not_checked',
          message: 'Redis integration is not implemented in Stage 1A.',
        }
      : {
          configured: false,
          status: 'not_configured',
          message: 'REDIS_URL is not configured.',
        };

    return {
      status: 'degraded',
      ready: false,
      app: 'adcms-api',
      version: this.config.appVersion,
      timestamp: new Date().toISOString(),
      dependencies: { database, redis },
    };
  }
}
