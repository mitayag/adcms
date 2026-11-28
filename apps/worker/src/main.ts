import { loadEnvFile, loadServerConfig } from '@adcms/config/server';
import { createWorkerLogger } from './logger';
import { WorkerApp } from './worker-app';

async function bootstrap(): Promise<void> {
  loadEnvFile();

  let config;
  try {
    config = loadServerConfig();
  } catch (error) {
    const logger = createWorkerLogger({ service: 'adcms-worker' });
    logger.event('fatal', 'worker.configuration_invalid', {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exitCode = 1;
    return;
  }

  const logger = createWorkerLogger({
    service: 'adcms-worker',
    version: config.appVersion,
    environment: config.nodeEnv,
  });
  const worker = new WorkerApp(config, logger);

  const shutdown = (signal: string): void => {
    void worker
      .stop(signal)
      .catch((error: unknown) => {
        logger.event('error', 'worker.shutdown_failed', {
          error: error instanceof Error ? error.message : String(error),
        });
      })
      .finally(() => {
        process.exitCode = 0;
      });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  await worker.start();
  logger.event('info', 'worker.ready', {
    note: 'No background jobs are registered in Stage 1B; readiness is intentionally false.',
    health: `http://${config.workerHealthHost}:${worker.healthPort}/health`,
  });
}

void bootstrap();
