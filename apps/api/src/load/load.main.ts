import { ConfigService } from '@nestjs/config';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runStandalone } from '../common/cli/run-standalone';
import type { AppConfigService } from '../config/config.module';
import { formatLoadSummary } from './load-summary.formatter';
import { LoadModule } from './load.module';
import { LoadService } from './load.service';

void runStandalone(LoadModule, 'Carga', async (context) => {
  const config = context.get<AppConfigService>(ConfigService);
  const content = await readFile(resolve(config.get('CSV_PATH', { infer: true })), 'utf8');
  const summary = await context.get(LoadService).load(content);
  process.stdout.write(formatLoadSummary(summary));
});
