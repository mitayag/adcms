import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { DependenciesService } from './dependencies.service';

@Module({
  controllers: [HealthController],
  providers: [HealthService, DependenciesService],
})
export class HealthModule {}
