import { describe, expect, it } from 'vitest';
import { publicConfig } from './public';
import { loadServerConfig } from './server';

describe('publicConfig', () => {
  it('contains only non-sensitive identity and defaults', () => {
    expect(publicConfig.appShortName).toBe('ADCMS');
    expect(publicConfig.timezone).toBe('Asia/Manila');
    expect(publicConfig.currency).toBe('PHP');
    expect('databaseUrl' in publicConfig).toBe(false);
    expect('corsOrigins' in publicConfig).toBe(false);
  });
});

describe('loadServerConfig', () => {
  it('loads valid configuration with defaults', () => {
    const config = loadServerConfig({
      NODE_ENV: 'test',
      CORS_ORIGINS: 'http://localhost:3000',
    });
    expect(config.nodeEnv).toBe('test');
    expect(config.apiPort).toBe(4000);
    expect(config.webPort).toBe(3000);
    expect(config.corsOrigins).toEqual(['http://localhost:3000']);
    expect(config.databaseUrl).toBeUndefined();
  });

  it('keeps configured future service URLs', () => {
    const config = loadServerConfig({
      DATABASE_URL: 'postgresql://localhost:5432/adcms',
      REDIS_URL: 'redis://localhost:6379',
    });
    expect(config.databaseUrl).toBe('postgresql://localhost:5432/adcms');
    expect(config.redisUrl).toBe('redis://localhost:6379');
  });

  it('rejects invalid configuration', () => {
    expect(() => loadServerConfig({ NODE_ENV: 'invalid' })).toThrow();
    expect(() => loadServerConfig({ API_PORT: '99999' })).toThrow();
    expect(() => loadServerConfig({ CORS_ORIGINS: 'not-a-url' })).toThrow();
  });
});
