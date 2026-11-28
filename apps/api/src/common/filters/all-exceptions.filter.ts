import {
  Catch,
  HttpException,
  HttpStatus,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { createApiError, type ApiErrorField } from '@adcms/shared';
import type { JsonLogger } from '../logger/json.logger';

const STATUS_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
  503: 'SERVICE_UNAVAILABLE',
};

const SAFE_MESSAGES: Record<number, string> = {
  404: 'The requested resource was not found.',
  500: 'An unexpected error occurred.',
};

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function readFields(value: unknown): ApiErrorField[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const fields: ApiErrorField[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (!record || typeof record.path !== 'string' || typeof record.code !== 'string') continue;
    fields.push({
      path: record.path,
      code: record.code,
      ...(typeof record.message === 'string' ? { message: record.message } : {}),
    });
  }
  return fields.length ? fields : undefined;
}

/** Maps every thrown error to the documented, non-leaking API error envelope. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: JsonLogger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const record = asRecord(exceptionResponse);

    const code =
      (typeof record?.code === 'string' && record.code) || STATUS_CODES[status] || 'INTERNAL_ERROR';
    const message =
      (SAFE_MESSAGES[status] ?? (typeof record?.message === 'string' && record.message)) ||
      (typeof exceptionResponse === 'string' && exceptionResponse) ||
      'The request could not be completed.';
    const fields = readFields(record?.fields);
    const requestId =
      req.requestId ??
      (typeof res.getHeader('x-request-id') === 'string'
        ? String(res.getHeader('x-request-id'))
        : 'unknown');

    const body = createApiError(code, message, { requestId, ...(fields ? { fields } : {}) });

    const logMeta = {
      method: req.method,
      path: (req.originalUrl ?? req.url).split('?')[0],
      statusCode: status,
      requestId,
      exception: exception instanceof Error ? exception.name : typeof exception,
    };
    if (status >= 500) {
      this.logger.event('error', 'request.failed', {
        ...logMeta,
        ...(this.logger && process.env.NODE_ENV !== 'production' && exception instanceof Error
          ? { trace: exception.stack }
          : {}),
      });
    } else {
      this.logger.event('warn', 'request.rejected', logMeta);
    }

    res.status(status).json(body);
  }
}
