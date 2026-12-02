import { DataSource } from 'typeorm';
import { runStandalone } from '../common/cli/run-standalone';
import { MigrationModule } from './migration.module';

void runStandalone(MigrationModule, 'Migraciones', async (context) => {
  const applied = await context.get(DataSource).runMigrations({ transaction: 'all' });
  const names = applied.map((migration) => migration.name);
  const result = names.length > 0 ? `aplicadas ${names.join(', ')}` : 'sin pendientes';
  process.stdout.write(`Migraciones: ${result}\n`);
});
