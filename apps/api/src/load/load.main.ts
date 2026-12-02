import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { EnvironmentVariables } from '../config/env.validation';
import { formatLoadSummary } from './load-summary.formatter';
import { LoadModule } from './load.module';
import { LoadService } from './load.service';

async function runLoad(): Promise<void> {
  const context = await NestFactory.createApplicationContext(LoadModule, {
    logger: ['error', 'warn'],
  });
  try {
    const config = context.get<ConfigService<EnvironmentVariables, true>>(ConfigService);
    const content = await readFile(resolve(config.get('CSV_PATH', { infer: true })), 'utf8');
    const summary = await context.get(LoadService).load(content);
    process.stdout.write(formatLoadSummary(summary));
  } finally {
    await context.close();
  }
}

runLoad().catch((error: unknown) => {
  new Logger('Carga').error(error);
  process.exitCode = 1;
});
