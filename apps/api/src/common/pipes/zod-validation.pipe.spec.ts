import { BadRequestException } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from './zod-validation.pipe';

const metadata: ArgumentMetadata = { type: 'body' };

describe('ZodValidationPipe', () => {
  it('returns parsed data for valid input', () => {
    const pipe = new ZodValidationPipe(z.object({ name: z.string().min(2) }));
    expect(pipe.transform({ name: 'Ada' }, metadata)).toEqual({ name: 'Ada' });
  });

  it('rejects invalid input with a field-level error payload', () => {
    const pipe = new ZodValidationPipe(z.object({ name: z.string().min(2) }));
    try {
      pipe.transform({ name: 'A' }, metadata);
      throw new Error('Expected validation to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const response = (error as BadRequestException).getResponse() as Record<string, unknown>;
      expect(response.code).toBe('VALIDATION_ERROR');
      expect(Array.isArray(response.fields)).toBe(true);
    }
  });

  it('passes values through when no schema is configured', () => {
    const pipe = new ZodValidationPipe();
    expect(pipe.transform({ anything: true }, metadata)).toEqual({ anything: true });
  });
});
