import 'reflect-metadata';
import { loadEnvFile, loadServerConfig } from '@adcms/config/server';
import { JsonLogger } from './common/logger/json.logger';
import { createApp } from './bootstrap/create-app';

async function bootstrap(): Promise<void> {
  loadEnvFile();
  const config = loadServerConfig();
  const logger = new JsonLogger(
    { service: 'adcms-api', version: config.appVersion, environment: config.nodeEnv },
    config.logLevel,
  );

  const app = await createApp(config, logger);
  await app.listen(config.apiPort, '0.0.0.0');

  logger.event('info', 'api.listening', {
    port: config.apiPort,
    health: '/api/v1/health',
    docs: '/api/v1/docs',
    timezone: config.timezone,
  });
}

bootstrap().catch((error: unknown) => {
  const logger = new JsonLogger({ service: 'adcms-api' }, 'error');
  logger.event('fatal', 'api.startup_failed', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exitCode = 1;
});
