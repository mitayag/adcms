import type { ServerConfig } from '@adcms/config/server';
import type { WorkerLogger } from './logger';

/**
 * Minimal worker lifecycle.
 *
 * Stage 1A deliberately registers no jobs and makes no Redis connection. Redis
 * and BullMQ integration belongs to the stage that introduces background work.
 */
export class WorkerApp {
  private running = false;

  constructor(
    private readonly config: ServerConfig,
    private readonly logger: WorkerLogger,
  ) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.logger.event('info', 'worker.started', {
      service: 'adcms-worker',
      version: this.config.appVersion,
      environment: this.config.nodeEnv,
      timezone: this.config.timezone,
      registeredJobs: 0,
      redis: this.config.redisUrl ? 'configured_not_connected' : 'not_configured',
    });
  }

  stop(reason = 'shutdown'): void {
    if (!this.running) return;
    this.running = false;
    this.logger.event('info', 'worker.stopped', { service: 'adcms-worker', reason });
  }

  get isRunning(): boolean {
    return this.running;
  }
}
