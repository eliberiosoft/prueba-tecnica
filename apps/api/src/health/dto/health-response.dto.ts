export interface HealthResponseDto {
  status: 'ok' | 'error';
  database: 'ok' | 'down';
}
