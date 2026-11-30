import { Module, type DynamicModule } from '@nestjs/common';
import type { ServerConfig } from '@adcms/config/server';
import { AppConfigModule } from './config/app-config.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './database/prisma.module';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './identity/auth.module';
import { AdminModule } from './admin/admin.module';

@Module({})
export class AppModule {
  static forRoot(config: ServerConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [
        AppConfigModule.forRoot(config),
        PrismaModule,
        AuditModule,
        AuthModule,
        AdminModule,
        HealthModule,
      ],
    };
  }
}
