import { loadServerConfig } from '@adcms/config/server';
import type { DependencyStatus } from '@adcms/shared';
import { WorkerApp } from './worker-app';
import type { WorkerLogger } from './logger';

const baseEnv = {
  NODE_ENV: 'test',
  CORS_ORIGINS: 'http://localhost:3200',
  WORKER_HEALTH_PORT: '0',
  WORKER_HEALTH_HOST: '127.0.0.1',
};
const config = loadServerConfig(baseEnv);

function recordingLogger(): WorkerLogger & { messages: string[] } {
  const messages: string[] = [];
  return {
    messages,
    event: (_level, message) => {
      messages.push(message);
    },
  };
}

const upProbe = async (): Promise<DependencyStatus> => ({ configured: true, status: 'up' });
const downProbe = async (): Promise<DependencyStatus> => ({
  configured: true,
  status: 'down',
  message: 'down',
});

describe('WorkerApp lifecycle and health', () => {
  it('starts/stops idempotently and logs the lifecycle', async () => {
    const logger = recordingLogger();
    const worker = new WorkerApp(config, logger, upProbe);

    expect(worker.isRunning).toBe(false);
    await worker.start();
    await worker.start();
    expect(worker.isRunning).toBe(true);
    expect(worker.healthPort).toBeGreaterThan(0);
    expect(logger.messages.filter((message) => message === 'worker.started')).toHaveLength(1);

    await worker.stop('test');
    await worker.stop('test');
    expect(worker.isRunning).toBe(false);
    expect(logger.messages.filter((message) => message === 'worker.stopped')).toHaveLength(1);
  });

  it('reports liveness but never claims job-processing readiness', async () => {
    const worker = new WorkerApp(config, recordingLogger(), upProbe);
    await worker.start();
    const base = `http://127.0.0.1:${worker.healthPort}`;

    const health = await fetch(`${base}/health`);
    expect(health.status).toBe(200);
    const healthBody = (await health.json()) as Record<string, unknown>;
    expect(healthBody.status).toBe('ok');
    expect(healthBody.registeredJobs).toBe(0);
    expect(healthBody.jobProcessingReady).toBe(false);

    const ready = await fetch(`${base}/ready`);
    expect(ready.status).toBe(503);
    const readyBody = (await ready.json()) as Record<string, unknown>;
    expect(readyBody.ready).toBe(false);
    expect(readyBody.jobProcessingReady).toBe(false);
    expect((readyBody.redis as Record<string, unknown>).status).toBe('up');

    await worker.stop();
  });

  it('reports Redis connectivity separately from job readiness', async () => {
    const worker = new WorkerApp(config, recordingLogger(), downProbe);
    await worker.start();
    const response = await fetch(`http://127.0.0.1:${worker.healthPort}/ready`);
    expect(response.status).toBe(503);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.ready).toBe(false);
    expect(body.jobProcessingReady).toBe(false);
    expect((body.redis as Record<string, unknown>).status).toBe('down');
    await worker.stop();
  });

  it('rejects invalid worker configuration before startup', () => {
    expect(() => loadServerConfig({ NODE_ENV: 'invalid' })).toThrow();
    expect(() => loadServerConfig({ API_PORT: '70000' })).toThrow();
  });
});
