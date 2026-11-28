import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import type { ServerConfig } from '@adcms/config/server';
import { AppModule } from '../app.module';
import { configureApp } from './configure-app';
import { JsonLogger } from '../common/logger/json.logger';

export async function createApp(
  config: ServerConfig,
  logger: JsonLogger = new JsonLogger(
    { service: 'adcms-api', version: config.appVersion, environment: config.nodeEnv },
    config.logLevel,
  ),
): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.forRoot(config), {
    logger: false,
    abortOnError: false,
  });
  configureApp(app, config, logger);
  await app.init();
  return app;
}
