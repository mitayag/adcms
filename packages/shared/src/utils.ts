import type { ApiErrorBody, ApiErrorField } from './types';

/** Narrows out null and undefined without a truthiness cast. */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/** Builds the single API error envelope shape used by the API and web clients. */
export function createApiError(
  code: string,
  message: string,
  options: { fields?: ApiErrorField[]; requestId?: string } = {},
): ApiErrorBody {
  const error: ApiErrorBody['error'] = { code, message };
  if (options.fields) error.fields = options.fields;
  if (options.requestId) error.requestId = options.requestId;
  return { error };
}
