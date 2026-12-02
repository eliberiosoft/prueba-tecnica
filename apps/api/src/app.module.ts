import { Module } from '@nestjs/common';
import { ApiModule } from './api.module';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [AppConfigModule, DatabaseModule, ApiModule],
})
export class AppModule {}
