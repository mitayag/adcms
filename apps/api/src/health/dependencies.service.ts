import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import Redis from 'ioredis';
import type { DependencyStatus } from '@adcms/shared';
import type { ServerConfig } from '@adcms/config/server';
import { APP_CONFIG } from '../config/app-config.module';

export interface DependencyChecker {
  checkDatabase(): Promise<DependencyStatus>;
  checkRedis(): Promise<DependencyStatus>;
}

function withTimeout<T>(operation: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('dependency check timed out')), ms);
    operation.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * Performs real connectivity probes for configured dependencies.
 *
 * No probe runs when the corresponding URL is absent, and no connection is made
 * at application startup. Readiness therefore never claims a dependency is up
 * merely because an environment variable exists.
 */
@Injectable()
export class DependenciesService implements DependencyChecker, OnModuleDestroy {
  private pool?: Pool;

  constructor(@Inject(APP_CONFIG) private readonly config: ServerConfig) {}

  private getPool(): Pool {
    if (!this.config.databaseUrl) {
      throw new Error('database URL is not configured');
    }
    this.pool ??= new Pool({
      connectionString: this.config.databaseUrl,
      max: 2,
      connectionTimeoutMillis: 1500,
      idleTimeoutMillis: 10_000,
      allowExitOnIdle: true,
    });
    return this.pool;
  }

  async checkDatabase(): Promise<DependencyStatus> {
    if (!this.config.databaseUrl) {
      return {
        configured: false,
        status: 'not_configured',
        message: 'DATABASE_URL is not configured.',
      };
    }
    try {
      await withTimeout(this.getPool().query('SELECT 1'), 3000);
      return { configured: true, status: 'up' };
    } catch {
      return {
        configured: true,
        status: 'down',
        message: 'Database connectivity check failed.',
      };
    }
  }

  async checkRedis(): Promise<DependencyStatus> {
    if (!this.config.redisUrl) {
      return {
        configured: false,
        status: 'not_configured',
        message: 'REDIS_URL is not configured.',
      };
    }

    const client = new Redis(this.config.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 1500,
      retryStrategy: () => null,
    });

    try {
      await withTimeout(client.connect(), 3000);
      const pong = await withTimeout(client.ping(), 2000);
      return pong === 'PONG'
        ? { configured: true, status: 'up' }
        : {
            configured: true,
            status: 'down',
            message: 'Redis connectivity check failed.',
          };
    } catch {
      return {
        configured: true,
        status: 'down',
        message: 'Redis connectivity check failed.',
      };
    } finally {
      client.disconnect();
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
    }
  }
}
