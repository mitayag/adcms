import { Module, type DynamicModule } from '@nestjs/common';
import type { ServerConfig } from '@adcms/config/server';
import { AppConfigModule } from './config/app-config.module';
import { HealthModule } from './health/health.module';

@Module({})
export class AppModule {
  static forRoot(config: ServerConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [AppConfigModule.forRoot(config), HealthModule],
    };
  }
}
