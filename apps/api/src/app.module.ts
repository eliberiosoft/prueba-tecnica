import { Module } from '@nestjs/common';
import { ApiModule } from './api.module';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [AppConfigModule, DatabaseModule, ApiModule, HealthModule],
})
export class AppModule {}
