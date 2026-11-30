import type { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import type { ServerConfig } from '@adcms/config/server';
import { API_PREFIX, APP_NAME, APP_VERSION_TARGET, CLINIC_TAGLINE } from '@adcms/shared';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';
import type { JsonLogger } from '../common/logger/json.logger';
import { requestLogger } from '../common/middleware/request-logger.middleware';
import { requestIdMiddleware } from '../common/middleware/request-id.middleware';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

/** Applies the cross-cutting HTTP configuration used by runtime and tests. */
export function configureApp(
  app: INestApplication,
  config: ServerConfig,
  logger: JsonLogger,
): void {
  app.setGlobalPrefix(API_PREFIX);
  const express = app.getHttpAdapter().getInstance();
  express.disable('x-powered-by');
  express.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(requestLogger(logger));
  app.useLogger(logger);
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter(logger));

  app.enableCors({
    origin: config.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Request-Id', 'X-CSRF-Token', 'X-Branch-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 600,
  });

  app.enableShutdownHooks();

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle(APP_NAME)
      .setDescription(`ADCMS API foundation. ${CLINIC_TAGLINE}`)
      .setVersion(APP_VERSION_TARGET)
      .build(),
  );
  SwaggerModule.setup('api/v1/docs', app, document);
}
