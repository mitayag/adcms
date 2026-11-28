import { existsSync } from 'node:fs';

import { serverEnvSchema, type ServerEnv } from '@adcms/validation';

/**
 * Server-only configuration.
 *
 * Import this module only from server-side code (NestJS bootstrap, Next.js
 * server components/route handlers, worker). It reads process.env and must not
 * be imported into client bundles. The package exposes it as
 * `@adcms/config/server` to keep the browser entry point free of server values.
 */
/** Loads a local .env file when present; no-op otherwise. */
export function loadEnvFile(path = '.env'): void {
  if (existsSync(path)) process.loadEnvFile(path);
}

export interface ServerConfig {
  nodeEnv: ServerEnv['NODE_ENV'];
  appName: string;
  appVersion: string;
  timezone: string;
  logLevel: ServerEnv['LOG_LEVEL'];
  apiPort: number;
  webPort: number;
  corsOrigins: string[];
  workerHealthPort: number;
  workerHealthHost: string;
  databaseUrl?: string;
  redisUrl?: string;
}

/** Validates and normalises the process environment for server processes. */
export function loadServerConfig(raw: NodeJS.ProcessEnv = process.env): ServerConfig {
  const env = serverEnvSchema.parse(raw);
  const config: ServerConfig = {
    nodeEnv: env.NODE_ENV,
    appName: env.APP_NAME,
    appVersion: env.APP_VERSION,
    timezone: env.APP_TIMEZONE,
    logLevel: env.LOG_LEVEL,
    apiPort: env.API_PORT,
    webPort: env.WEB_PORT,
    corsOrigins: env.CORS_ORIGINS,
    workerHealthPort: env.WORKER_HEALTH_PORT,
    workerHealthHost: env.WORKER_HEALTH_HOST,
  };
  if (env.DATABASE_URL) config.databaseUrl = env.DATABASE_URL;
  if (env.REDIS_URL) config.redisUrl = env.REDIS_URL;
  return config;
}
