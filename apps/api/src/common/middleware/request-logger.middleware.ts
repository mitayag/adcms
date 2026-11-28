import type { NextFunction, Request, Response } from 'express';
import type { JsonLogger } from '../logger/json.logger';

/**
 * Logs completed requests with method, path, status and duration only. Query
 * strings, headers, bodies and response payloads are deliberately excluded.
 */
export function requestLogger(logger: JsonLogger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startedAt = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      logger.event('info', 'request.completed', {
        method: req.method,
        path: (req.originalUrl ?? req.url).split('?')[0],
        statusCode: res.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
        requestId: req.requestId ?? null,
      });
    });
    next();
  };
}
