import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

const MIN_JWT_SECRET_LENGTH = 32;
const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;
const POSTGRES_URL_PATTERN = /^postgres(ql)?:\/\/.+/;
const DURATION_PATTERN = /^\d+[smhd]$/;

export class EnvironmentVariables {
  @Matches(POSTGRES_URL_PATTERN, { message: 'DATABASE_URL debe ser una URL de PostgreSQL' })
  DATABASE_URL!: string;

  @IsString()
  @MinLength(MIN_JWT_SECRET_LENGTH, {
    message: `JWT_SECRET debe tener al menos ${MIN_JWT_SECRET_LENGTH} caracteres`,
  })
  JWT_SECRET!: string;

  @Matches(DURATION_PATTERN, { message: 'JWT_EXPIRES_IN debe ser una duración como 1h' })
  JWT_EXPIRES_IN!: string;

  @IsInt()
  @Min(1)
  @Max(MAX_PORT)
  PORT: number = DEFAULT_PORT;

  @IsString()
  @IsNotEmpty({ message: 'CSV_PATH es obligatorio' })
  CSV_PATH!: string;
}

export function validateEnvironment(config: Record<string, unknown>): EnvironmentVariables {
  const environment = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(environment, { skipMissingProperties: false });
  if (errors.length > 0) {
    const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));
    throw new Error(`Configuración inválida: ${messages.join('; ')}`);
  }
  return environment;
}
