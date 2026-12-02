import { Module } from '@nestjs/common';
import { PasswordHasher } from './password-hasher.service';
import { UserSeeder } from './user-seeder.service';

@Module({
  providers: [PasswordHasher, UserSeeder],
  exports: [PasswordHasher, UserSeeder],
})
export class UsersModule {}
