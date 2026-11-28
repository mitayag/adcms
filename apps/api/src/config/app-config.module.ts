import { Global, Module, type DynamicModule } from '@nestjs/common';
import { loadServerConfig, type ServerConfig } from '@adcms/config/server';

export const APP_CONFIG = Symbol('APP_CONFIG');

/** Global configuration module. Configuration is validated once at startup. */
@Global()
@Module({})
export class AppConfigModule {
  static forRoot(config?: ServerConfig): DynamicModule {
    return {
      module: AppConfigModule,
      global: true,
      providers: [{ provide: APP_CONFIG, useValue: config ?? loadServerConfig() }],
      exports: [APP_CONFIG],
    };
  }
}
