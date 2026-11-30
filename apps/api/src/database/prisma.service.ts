import { Inject, Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@adcms/database';
import type { ServerConfig } from '@adcms/config/server';
import { APP_CONFIG } from '../config/app-config.module';

/**
 * Shared Prisma client. A driver adapter is required by Prisma 7 on Node.
 * Connection establishment remains lazy so liveness and public startup paths
 * do not claim database readiness.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(@Inject(APP_CONFIG) config: ServerConfig) {
    super({
      adapter: new PrismaPg({
        connectionString: config.databaseUrl ?? 'postgresql://localhost:5432/adcms',
      }),
    });
  }

  async onModuleInit(): Promise<void> {
    // No eager connection: /health/ready owns dependency probes.
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
