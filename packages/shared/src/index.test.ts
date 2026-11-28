import { describe, expect, it } from 'vitest';
import {
  API_PREFIX,
  APP_SHORT_NAME,
  CLINIC_TAGLINE,
  DEFAULT_CURRENCY,
  DEFAULT_TIMEZONE,
  createApiError,
  isDefined,
} from './index';

describe('@adcms/shared', () => {
  it('exposes stable project identity constants', () => {
    expect(APP_SHORT_NAME).toBe('ADCMS');
    expect(CLINIC_TAGLINE).toBe('Healthy Smile & Cosmetic Excellence');
    expect(DEFAULT_TIMEZONE).toBe('Asia/Manila');
    expect(DEFAULT_CURRENCY).toBe('PHP');
    expect(API_PREFIX).toBe('api/v1');
  });

  it('narrows defined values', () => {
    expect(isDefined('value')).toBe(true);
    expect(isDefined(null)).toBe(false);
    expect(isDefined(undefined)).toBe(false);
  });

  it('builds a stable error envelope', () => {
    expect(createApiError('VALIDATION_ERROR', 'Invalid input', { requestId: 'req-1' })).toEqual({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        requestId: 'req-1',
      },
    });
  });
});
