import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './env.validation';

export const AppConfigModule = ConfigModule.forRoot({
  isGlobal: true,
  ignoreEnvFile: true,
  validate: validateEnvironment,
});
