import { Module } from '@nestjs/common';
import { AppConfigModule } from '../config/config.module';
import { DatabaseModule } from '../database/database.module';
import { UsersModule } from '../users/users.module';
import { LoadRepository } from './load.repository';
import { LoadService } from './load.service';
import { TypeOrmLoadRepository } from './typeorm-load.repository';

@Module({
  imports: [AppConfigModule, DatabaseModule, UsersModule],
  providers: [LoadService, { provide: LoadRepository, useClass: TypeOrmLoadRepository }],
})
export class LoadModule {}
