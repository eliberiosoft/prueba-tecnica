export interface WebConfig {
  apiInternalUrl: string;
  publicOrigin: string;
}

type EnvironmentSource = Record<string, string | undefined>;

function readUrl(environment: EnvironmentSource, name: string): string {
  const value = environment[name];
  if (!value || !URL.canParse(value)) {
    throw new Error(`Configuración inválida: ${name} debe ser una URL absoluta`);
  }
  return new URL(value).origin;
}

export function readWebConfig(environment: EnvironmentSource): WebConfig {
  return {
    apiInternalUrl: readUrl(environment, 'API_INTERNAL_URL'),
    publicOrigin: readUrl(environment, 'PUBLIC_ORIGIN'),
  };
}

let cachedConfig: WebConfig | undefined;

export function getWebConfig(): WebConfig {
  cachedConfig ??= readWebConfig(process.env);
  return cachedConfig;
}
