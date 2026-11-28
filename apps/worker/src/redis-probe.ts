import Redis from 'ioredis';
import type { DependencyStatus } from '@adcms/shared';

export type RedisProbe = (url?: string) => Promise<DependencyStatus>;

/** Real Redis connectivity probe; never claims connectivity without a PING. */
export const probeRedis: RedisProbe = async (url) => {
  if (!url) {
    return {
      configured: false,
      status: 'not_configured',
      message: 'REDIS_URL is not configured.',
    };
  }

  const client = new Redis(url, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 1500,
    retryStrategy: () => null,
  });

  try {
    await client.connect();
    const pong = await client.ping();
    return pong === 'PONG'
      ? { configured: true, status: 'up' }
      : { configured: true, status: 'down', message: 'Redis connectivity check failed.' };
  } catch {
    return {
      configured: true,
      status: 'down',
      message: 'Redis connectivity check failed.',
    };
  } finally {
    client.disconnect();
  }
};
