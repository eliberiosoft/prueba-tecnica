import { ConfigModule, type ConfigService } from '@nestjs/config';
import { type EnvironmentVariables, validateEnvironment } from './env.validation';

const MONOREPO_ENV_FILE = '../../.env';

export type AppConfigService = ConfigService<EnvironmentVariables, true>;

export const AppConfigModule = ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: MONOREPO_ENV_FILE,
  validate: validateEnvironment,
});
