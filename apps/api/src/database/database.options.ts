import type { DataSourceOptions } from 'typeorm';

export function buildDatabaseOptions(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    entities: [],
    migrations: [],
    synchronize: false,
  };
}
