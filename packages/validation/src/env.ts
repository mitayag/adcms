import { APP_NAME, APP_VERSION, DEFAULT_TIMEZONE } from '@adcms/shared';
import { z } from 'zod';

const blankToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalUrl = z.preprocess(blankToUndefined, z.string().url().optional());
const csv = (fallback: string) =>
  z
    .string()
    .default(fallback)
    .transform((value) =>
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    );
const optionalBoolean = z.preprocess(
  (value) =>
    value === 'true' ? true : value === 'false' ? false : value === '' ? undefined : value,
  z.boolean().optional(),
);

const csvOrigins = z
  .string()
  .default('http://localhost:3000')
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.string().url()).min(1, 'At least one CORS origin is required'));

/**
 * Server-side environment schema.
 *
 * Only values required by currently implemented functionality are mandatory.
 * Future service URLs (database, Redis) are optional so unrelated applications
 * start during Stage 1A. They are validated for shape when provided.
 */
export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_NAME: z.string().min(1).default(APP_NAME),
  APP_VERSION: z
    .string()
    .regex(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/, 'APP_VERSION must be semver-like')
    .default(APP_VERSION),
  APP_TIMEZONE: z.string().min(1).default(DEFAULT_TIMEZONE),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CORS_ORIGINS: csvOrigins,
  WORKER_HEALTH_PORT: z.coerce.number().int().min(0).max(65535).default(4100),
  WORKER_HEALTH_HOST: z.string().min(1).default('127.0.0.1'),
  DATABASE_URL: optionalUrl,
  REDIS_URL: optionalUrl,
  AUTH_SESSION_IDLE_MINUTES: z.coerce.number().int().min(1).max(1440).default(15),
  AUTH_SESSION_ABSOLUTE_HOURS: z.coerce.number().int().min(1).max(168).default(8),
  AUTH_LOGIN_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(20).default(5),
  AUTH_LOGIN_LOCKOUT_MINUTES: z.coerce.number().int().min(1).max(1440).default(15),
  AUTH_PASSWORD_MIN_LENGTH: z.coerce.number().int().min(12).max(128).default(15),
  AUTH_PASSWORD_MAX_LENGTH: z.coerce.number().int().min(15).max(256).default(128),
  AUTH_ARGON2_MEMORY_KIB: z.coerce.number().int().min(8192).max(1048576).default(65536),
  AUTH_ARGON2_TIME_COST: z.coerce.number().int().min(1).max(10).default(3),
  AUTH_ARGON2_PARALLELISM: z.coerce.number().int().min(1).max(8).default(1),
  AUTH_MFA_RECOVERY_CODE_COUNT: z.coerce.number().int().min(5).max(20).default(10),
  AUTH_PRIVILEGED_ROLES: csv('SUPER_ADMIN,CLINIC_OWNER,BRANCH_ADMIN'),
  AUTH_SESSION_COOKIE_NAME: z.string().min(1).max(64).default('adcms_session'),
  AUTH_CSRF_COOKIE_NAME: z.string().min(1).max(64).default('adcms_csrf'),
  AUTH_MFA_ISSUER: z.string().min(1).max(80).default('ADCMS'),
  AUTH_ENCRYPTION_KEY: z.preprocess(blankToUndefined, z.string().min(32).optional()),
  AUTH_COOKIE_SECURE: optionalBoolean,
  AUTH_LOGIN_RATE_LIMIT: z.coerce.number().int().min(1).max(100).default(10),
  AUTH_LOGIN_RATE_WINDOW_SECONDS: z.coerce.number().int().min(1).max(3600).default(60),
  AUTH_MFA_RATE_LIMIT: z.coerce.number().int().min(1).max(20).default(5),
  AUTH_MFA_RATE_WINDOW_SECONDS: z.coerce.number().int().min(1).max(3600).default(300),
  AUTH_REAUTH_WINDOW_MINUTES: z.coerce.number().int().min(1).max(30).default(5),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Browser-safe configuration that may be embedded in client bundles. */
export const clientEnvSchema = z.object({
  APP_NAME: z.string().min(1).default(APP_NAME),
  APP_VERSION: z
    .string()
    .regex(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/)
    .default(APP_VERSION),
});
export type ClientEnv = z.infer<typeof clientEnvSchema>;

/** Converts a Zod failure into the project's API error field shape. */
export function toValidationFields(error: z.ZodError): { path: string; code: string }[] {
  return error.issues.map((issue) => ({
    path: issue.path.join('.') || '(root)',
    code: issue.code,
  }));
}
