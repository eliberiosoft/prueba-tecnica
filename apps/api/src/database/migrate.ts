import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { MigrationModule } from './migration.module';

async function runMigrations(): Promise<void> {
  const context = await NestFactory.createApplicationContext(MigrationModule, {
    logger: ['error', 'warn'],
  });
  try {
    const applied = await context.get(DataSource).runMigrations({ transaction: 'all' });
    const names = applied.map((migration) => migration.name);
    const result = names.length > 0 ? `aplicadas ${names.join(', ')}` : 'sin pendientes';
    process.stdout.write(`Migraciones: ${result}\n`);
  } finally {
    await context.close();
  }
}

runMigrations().catch((error: unknown) => {
  new Logger('Migraciones').error(error);
  process.exitCode = 1;
});
