import type { LoggerService } from '@nestjs/common';

export type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  fatal: 60,
  error: 50,
  warn: 40,
  info: 30,
  debug: 20,
  trace: 10,
};

function stringify(message: unknown): string {
  if (typeof message === 'string') return message;
  if (message instanceof Error) return message.message;
  try {
    return JSON.stringify(message);
  } catch {
    return String(message);
  }
}

/** Structured JSON logger. Never receives request bodies or secret values. */
export class JsonLogger implements LoggerService {
  private readonly threshold: number;

  constructor(
    private readonly base: Record<string, unknown>,
    level: LogLevel = 'info',
  ) {
    this.threshold = LEVEL_WEIGHT[level];
  }

  event(level: LogLevel, message: string, meta: Record<string, unknown> = {}): void {
    if (LEVEL_WEIGHT[level] < this.threshold) return;
    const entry = {
      ...this.base,
      ...meta,
      timestamp: new Date().toISOString(),
      level,
      message,
    };
    process.stdout.write(`${JSON.stringify(entry)}\n`);
  }

  log(message: unknown): void {
    this.event('info', stringify(message));
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    const trace =
      this.base.environment !== 'production'
        ? optionalParams.find((value): value is string => typeof value === 'string')
        : undefined;
    this.event('error', stringify(message), trace ? { trace } : {});
  }

  warn(message: unknown): void {
    this.event('warn', stringify(message));
  }

  debug(message: unknown): void {
    this.event('debug', stringify(message));
  }

  verbose(message: unknown): void {
    this.event('trace', stringify(message));
  }

  fatal(message: unknown): void {
    this.event('fatal', stringify(message));
  }
}
