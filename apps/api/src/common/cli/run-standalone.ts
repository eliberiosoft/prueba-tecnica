import { type INestApplicationContext, Logger, type Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

export async function runStandalone(
  module: Type<unknown>,
  commandName: string,
  work: (context: INestApplicationContext) => Promise<void>,
): Promise<void> {
  try {
    const context = await NestFactory.createApplicationContext(module, {
      logger: ['error', 'warn'],
    });
    try {
      await work(context);
    } finally {
      await context.close();
    }
  } catch (error: unknown) {
    new Logger(commandName).error(error);
    process.exitCode = 1;
  }
}
