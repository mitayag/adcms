type WorkerLevel = 'info' | 'warn' | 'error' | 'fatal';

export interface WorkerLogger {
  event(level: WorkerLevel, message: string, meta?: Record<string, unknown>): void;
}

/** Structured JSON logger for the worker process. */
export function createWorkerLogger(base: Record<string, unknown>): WorkerLogger {
  return {
    event(level, message, meta = {}) {
      process.stdout.write(
        `${JSON.stringify({
          ...base,
          ...meta,
          timestamp: new Date().toISOString(),
          level,
          message,
        })}\n`,
      );
    },
  };
}
