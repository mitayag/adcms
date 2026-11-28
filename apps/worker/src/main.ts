import { loadEnvFile, loadServerConfig } from '@adcms/config/server';
import { createWorkerLogger } from './logger';
import { WorkerApp } from './worker-app';

function bootstrap(): void {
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
    worker.stop(signal);
    process.exitCode = 0;
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  worker.start();
  logger.event('info', 'worker.ready', {
    note: 'No background jobs are registered in Stage 1A.',
  });
}

bootstrap();
