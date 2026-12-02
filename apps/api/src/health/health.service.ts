import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { HealthResponseDto } from './dto/health-response.dto';

const DATABASE_PING_QUERY = 'SELECT 1';

export const HEALTHY: HealthResponseDto = { status: 'ok', database: 'ok' };
export const DATABASE_DOWN: HealthResponseDto = { status: 'error', database: 'down' };

@Injectable()
export class HealthService {
  constructor(private readonly dataSource: DataSource) {}

  async check(): Promise<HealthResponseDto> {
    try {
      await this.dataSource.query(DATABASE_PING_QUERY);
      return HEALTHY;
    } catch {
      return DATABASE_DOWN;
    }
  }
}
