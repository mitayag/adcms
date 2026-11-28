import { loadServerConfig } from '@adcms/config/server';
import type { DependencyStatus } from '@adcms/shared';
import { HealthService } from './health.service';
import type { DependenciesService } from './dependencies.service';

const config = loadServerConfig({
  NODE_ENV: 'test',
  CORS_ORIGINS: 'http://localhost:3200',
});

function checker(database: DependencyStatus, redis: DependencyStatus): DependenciesService {
  return {
    checkDatabase: async () => database,
    checkRedis: async () => redis,
  } as unknown as DependenciesService;
}

const up: DependencyStatus = { configured: true, status: 'up' };
const down: DependencyStatus = { configured: true, status: 'down', message: 'down' };
const unconfigured: DependencyStatus = { configured: false, status: 'not_configured' };

describe('HealthService readiness', () => {
  it('is ready when the database and configured Redis are reachable', async () => {
    const service = new HealthService(config, checker(up, up));
    const result = await service.readiness();
    expect(result.ready).toBe(true);
    expect(result.status).toBe('ok');
    expect(result.dependencies.database.status).toBe('up');
    expect(result.dependencies.redis.status).toBe('up');
  });

  it('is ready when the database is up and Redis is not configured', async () => {
    const service = new HealthService(config, checker(up, unconfigured));
    expect((await service.readiness()).ready).toBe(true);
  });

  it('degrades when the database is down', async () => {
    const service = new HealthService(config, checker(down, up));
    const result = await service.readiness();
    expect(result.ready).toBe(false);
    expect(result.status).toBe('degraded');
  });

  it('degrades when configured Redis is down', async () => {
    const service = new HealthService(config, checker(up, down));
    const result = await service.readiness();
    expect(result.ready).toBe(false);
    expect(result.dependencies.redis.status).toBe('down');
  });

  it('is not ready when the database is not configured', async () => {
    const service = new HealthService(config, checker(unconfigured, unconfigured));
    const result = await service.readiness();
    expect(result.ready).toBe(false);
    expect(result.dependencies.database.status).toBe('not_configured');
  });

  it('keeps liveness independent of dependency state', () => {
    const service = new HealthService(config, checker(down, down));
    expect(service.liveness().status).toBe('ok');
  });
});
