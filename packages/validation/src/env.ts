import { APP_NAME, APP_VERSION, DEFAULT_TIMEZONE } from '@adcms/shared';
import { z } from 'zod';

const blankToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalUrl = z.preprocess(blankToUndefined, z.string().url().optional());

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
