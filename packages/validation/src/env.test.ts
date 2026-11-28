import { describe, expect, it } from 'vitest';
import { clientEnvSchema, serverEnvSchema, toValidationFields } from './env';

describe('serverEnvSchema', () => {
  it('accepts valid configuration and applies safe defaults', () => {
    const result = serverEnvSchema.parse({
      NODE_ENV: 'test',
      CORS_ORIGINS: 'http://localhost:3000',
    });
    expect(result.API_PORT).toBe(4000);
    expect(result.WEB_PORT).toBe(3000);
    expect(result.APP_TIMEZONE).toBe('Asia/Manila');
    expect(result.DATABASE_URL).toBeUndefined();
    expect(result.REDIS_URL).toBeUndefined();
  });

  it('coerces ports and splits CORS origins', () => {
    const result = serverEnvSchema.parse({
      API_PORT: '4100',
      CORS_ORIGINS: 'http://localhost:3000, https://clinic.example.test',
    });
    expect(result.API_PORT).toBe(4100);
    expect(result.CORS_ORIGINS).toEqual(['http://localhost:3000', 'https://clinic.example.test']);
  });

  it('treats blank future service URLs as undefined', () => {
    const result = serverEnvSchema.parse({ DATABASE_URL: '', REDIS_URL: '  ' });
    expect(result.DATABASE_URL).toBeUndefined();
    expect(result.REDIS_URL).toBeUndefined();
  });

  it('rejects invalid ports', () => {
    const result = serverEnvSchema.safeParse({ API_PORT: '0' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid environment', () => {
    const result = serverEnvSchema.safeParse({ NODE_ENV: 'staging' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid future service URL', () => {
    const result = serverEnvSchema.safeParse({ DATABASE_URL: 'not-a-url' });
    expect(result.success).toBe(false);
  });
});

describe('clientEnvSchema', () => {
  it('accepts empty input with defaults', () => {
    expect(clientEnvSchema.parse({}).APP_NAME).toContain('Alejandrino');
  });
});

describe('toValidationFields', () => {
  it('maps issues to path/code fields', () => {
    const result = serverEnvSchema.safeParse({ API_PORT: 'nope' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = toValidationFields(result.error);
      expect(fields[0]?.path).toBe('API_PORT');
      expect(fields[0]?.code).toBeTruthy();
    }
  });
});
