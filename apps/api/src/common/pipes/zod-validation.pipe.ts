import {
  BadRequestException,
  Injectable,
  type ArgumentMetadata,
  type PipeTransform,
} from '@nestjs/common';
import { toValidationFields } from '@adcms/validation';
import type { ZodType } from 'zod';

interface ZodMeta {
  zodSchema?: ZodType;
}

/**
 * Validation foundation: validates a value against an explicit Zod schema or a
 * schema attached to a DTO metatype as a static `zodSchema` property. When no
 * schema is present the value passes through, so the global pipe is safe before
 * business DTOs exist.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema?: ZodType) {}

  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    const schema = this.schema ?? (metadata.metatype as ZodMeta | undefined)?.zodSchema;
    if (!schema) return value;

    const result = schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'The request is invalid.',
        fields: toValidationFields(result.error),
      });
    }
    return result.data;
  }
}
