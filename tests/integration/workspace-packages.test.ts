import { describe, expect, it } from 'vitest';
import { APP_SHORT_NAME, DEFAULT_TIMEZONE, createApiError } from '@adcms/shared';
import { clientEnvSchema, serverEnvSchema } from '@adcms/validation';
import { publicConfig } from '@adcms/config';
import { loadServerConfig } from '@adcms/config/server';
import { Badge, brandColors } from '@adcms/ui';
import { DATABASE_PACKAGE } from '@adcms/database';

describe('workspace package resolution', () => {
  it('resolves every shared workspace package by package name', () => {
    expect(APP_SHORT_NAME).toBe('ADCMS');
    expect(DEFAULT_TIMEZONE).toBe('Asia/Manila');
    expect(createApiError('TEST', 'ok').error.code).toBe('TEST');
    expect(serverEnvSchema.parse({}).API_PORT).toBe(4000);
    expect(clientEnvSchema.parse({}).APP_NAME).toContain('Alejandrino');
    expect(publicConfig.currency).toBe('PHP');
    expect(loadServerConfig({ NODE_ENV: 'test' }).nodeEnv).toBe('test');
    expect(brandColors.navy).toBe('#0B1085');
    expect(typeof Badge).toBe('function');
    expect(DATABASE_PACKAGE).toBe('@adcms/database');
  });

  it('rejects invalid shared configuration through the package boundary', () => {
    expect(serverEnvSchema.safeParse({ API_PORT: '0' }).success).toBe(false);
    expect(() => loadServerConfig({ CORS_ORIGINS: 'invalid' })).toThrow();
  });
});
