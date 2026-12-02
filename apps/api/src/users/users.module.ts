import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PasswordHasher } from './password-hasher.service';
import { UserSeeder } from './user-seeder.service';
import { User } from './user.entity';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [PasswordHasher, UserSeeder, UsersRepository, UsersService],
  exports: [PasswordHasher, UserSeeder, UsersService],
})
export class UsersModule {}
