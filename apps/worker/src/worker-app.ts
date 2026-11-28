import type { ServerConfig } from '@adcms/config/server';
import type { WorkerLogger } from './logger';
import { WorkerHealthServer } from './health-server';
import { probeRedis, type RedisProbe } from './redis-probe';

/**
 * Minimal worker lifecycle.
 *
 * Stage 1B registers no jobs and creates no business queues. The health server
 * reports process liveness and Redis connectivity separately; job processing is
 * never claimed.
 */
export class WorkerApp {
  private running = false;
  private readonly healthServer: WorkerHealthServer;

  constructor(
    private readonly config: ServerConfig,
    private readonly logger: WorkerLogger,
    private readonly redisProbe: RedisProbe = probeRedis,
  ) {
    this.healthServer = new WorkerHealthServer(config.workerHealthPort, config.workerHealthHost, {
      isRunning: () => this.running,
      version: config.appVersion,
      registeredJobs: 0,
      probeRedis: () => this.redisProbe(config.redisUrl),
    });
  }

  async start(): Promise<void> {
    if (this.running) return;
    const port = await this.healthServer.start();
    this.running = true;
    this.logger.event('info', 'worker.started', {
      service: 'adcms-worker',
      version: this.config.appVersion,
      environment: this.config.nodeEnv,
      timezone: this.config.timezone,
      registeredJobs: 0,
      jobProcessingReady: false,
      redis: this.config.redisUrl ? 'configured_probe_on_readiness' : 'not_configured',
      healthPort: port,
    });
  }

  async stop(reason = 'shutdown'): Promise<void> {
    if (!this.running) return;
    this.running = false;
    await this.healthServer.stop();
    this.logger.event('info', 'worker.stopped', { service: 'adcms-worker', reason });
  }

  get isRunning(): boolean {
    return this.running;
  }

  get healthPort(): number {
    return this.healthServer.boundPort;
  }
}
