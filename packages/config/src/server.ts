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
  auth: {
    sessionIdleMinutes: number;
    sessionAbsoluteHours: number;
    loginMaxAttempts: number;
    loginLockoutMinutes: number;
    passwordMinLength: number;
    passwordMaxLength: number;
    argon2MemoryKib: number;
    argon2TimeCost: number;
    argon2Parallelism: number;
    mfaRecoveryCodeCount: number;
    privilegedRoles: string[];
    sessionCookieName: string;
    csrfCookieName: string;
    mfaIssuer: string;
    encryptionKey?: string;
    cookieSecure: boolean;
    loginRateLimit: number;
    loginRateWindowSeconds: number;
    mfaRateLimit: number;
    mfaRateWindowSeconds: number;
    reauthWindowMinutes: number;
  };
}

/** Validates and normalises the process environment for server processes. */
export function loadServerConfig(raw: NodeJS.ProcessEnv = process.env): ServerConfig {
  const env = serverEnvSchema.parse(raw);
  const auth: ServerConfig['auth'] = {
    sessionIdleMinutes: env.AUTH_SESSION_IDLE_MINUTES,
    sessionAbsoluteHours: env.AUTH_SESSION_ABSOLUTE_HOURS,
    loginMaxAttempts: env.AUTH_LOGIN_MAX_ATTEMPTS,
    loginLockoutMinutes: env.AUTH_LOGIN_LOCKOUT_MINUTES,
    passwordMinLength: env.AUTH_PASSWORD_MIN_LENGTH,
    passwordMaxLength: env.AUTH_PASSWORD_MAX_LENGTH,
    argon2MemoryKib: env.AUTH_ARGON2_MEMORY_KIB,
    argon2TimeCost: env.AUTH_ARGON2_TIME_COST,
    argon2Parallelism: env.AUTH_ARGON2_PARALLELISM,
    mfaRecoveryCodeCount: env.AUTH_MFA_RECOVERY_CODE_COUNT,
    privilegedRoles: env.AUTH_PRIVILEGED_ROLES,
    sessionCookieName: env.AUTH_SESSION_COOKIE_NAME,
    csrfCookieName: env.AUTH_CSRF_COOKIE_NAME,
    mfaIssuer: env.AUTH_MFA_ISSUER,
    ...(env.AUTH_ENCRYPTION_KEY ? { encryptionKey: env.AUTH_ENCRYPTION_KEY } : {}),
    cookieSecure: env.AUTH_COOKIE_SECURE ?? env.NODE_ENV === 'production',
    loginRateLimit: env.AUTH_LOGIN_RATE_LIMIT,
    loginRateWindowSeconds: env.AUTH_LOGIN_RATE_WINDOW_SECONDS,
    mfaRateLimit: env.AUTH_MFA_RATE_LIMIT,
    mfaRateWindowSeconds: env.AUTH_MFA_RATE_WINDOW_SECONDS,
    reauthWindowMinutes: env.AUTH_REAUTH_WINDOW_MINUTES,
  };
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
    auth,
  };
  if (env.DATABASE_URL) config.databaseUrl = env.DATABASE_URL;
  if (env.REDIS_URL) config.redisUrl = env.REDIS_URL;
  return config;
}
