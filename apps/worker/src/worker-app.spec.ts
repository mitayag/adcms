import { loadServerConfig } from '@adcms/config/server';
import { WorkerApp } from './worker-app';
import type { WorkerLogger } from './logger';

const config = loadServerConfig({
  NODE_ENV: 'test',
  CORS_ORIGINS: 'http://localhost:3000',
});

function recordingLogger(): WorkerLogger & { messages: string[] } {
  const messages: string[] = [];
  return {
    messages,
    event: (_level, message) => {
      messages.push(message);
    },
  };
}

describe('WorkerApp lifecycle', () => {
  it('starts and stops idempotently and logs the lifecycle', () => {
    const logger = recordingLogger();
    const worker = new WorkerApp(config, logger);

    expect(worker.isRunning).toBe(false);
    worker.start();
    worker.start();
    expect(worker.isRunning).toBe(true);
    expect(logger.messages.filter((message) => message === 'worker.started')).toHaveLength(1);

    worker.stop('test');
    worker.stop('test');
    expect(worker.isRunning).toBe(false);
    expect(logger.messages.filter((message) => message === 'worker.stopped')).toHaveLength(1);
  });

  it('does not register jobs or require Redis in Stage 1A', () => {
    const logger = recordingLogger();
    new WorkerApp(config, logger).start();
    expect(logger.messages).not.toContain('job.registered');
  });

  it('rejects invalid worker configuration before startup', () => {
    expect(() => loadServerConfig({ NODE_ENV: 'invalid' })).toThrow();
    expect(() => loadServerConfig({ API_PORT: '70000' })).toThrow();
  });
});
