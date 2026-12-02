import { HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import type { HealthResponseDto } from './dto/health-response.dto';
import { HealthController } from './health.controller';
import { DATABASE_DOWN, HEALTHY, type HealthService } from './health.service';

function checkWith(report: HealthResponseDto): {
  status: jest.Mock;
  body: Promise<HealthResponseDto>;
} {
  const service = { check: () => Promise.resolve(report) } as HealthService;
  const status = jest.fn();
  const body = new HealthController(service).check({ status } as unknown as Response);
  return { status, body };
}

describe('HealthController', () => {
  it('responde 200 cuando la base está disponible', async () => {
    const { status, body } = checkWith(HEALTHY);

    await expect(body).resolves.toEqual({ status: 'ok', database: 'ok' });
    expect(status).toHaveBeenCalledWith(HttpStatus.OK);
  });

  it('responde 503 cuando la base está caída', async () => {
    const { status, body } = checkWith(DATABASE_DOWN);

    await expect(body).resolves.toEqual({ status: 'error', database: 'down' });
    expect(status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
  });
});
