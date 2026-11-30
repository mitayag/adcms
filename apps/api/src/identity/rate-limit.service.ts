import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  ServiceUnavailableException,
  type OnModuleDestroy,
} from '@nestjs/common';
import Redis from 'ioredis';
import type { ServerConfig } from '@adcms/config/server';
import { APP_CONFIG } from '../config/app-config.module';

@Injectable()
export class RateLimitService implements OnModuleDestroy {
  private client?: Redis;
  private connection?: Promise<void>;

  constructor(@Inject(APP_CONFIG) private readonly config: ServerConfig) {}

  private redis(): Redis {
    if (!this.config.redisUrl) {
      throw new ServiceUnavailableException({
        code: 'RATE_LIMIT_UNAVAILABLE',
        message: 'Authentication is temporarily unavailable.',
      });
    }
    this.client ??= new Redis(this.config.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 1500,
      retryStrategy: () => null,
    });
    return this.client;
  }

  private async ensureConnected(client: Redis): Promise<void> {
    if (client.status === 'ready') return;
    this.connection ??= client
      .connect()
      .then(() => undefined)
      .finally(() => {
        this.connection = undefined;
      });
    await this.connection;
  }

  async consume(key: string, limit: number, windowSeconds: number): Promise<void> {
    try {
      const client = this.redis();
      await this.ensureConnected(client);
      const value = await client.incr(key);
      if (value === 1) await client.expire(key, windowSeconds);
      if (value > limit) {
        throw new HttpException(
          {
            code: 'RATE_LIMITED',
            message: 'Too many authentication attempts. Try again later.',
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new ServiceUnavailableException({
        code: 'RATE_LIMIT_UNAVAILABLE',
        message: 'Authentication is temporarily unavailable.',
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    this.client?.disconnect();
  }
}
