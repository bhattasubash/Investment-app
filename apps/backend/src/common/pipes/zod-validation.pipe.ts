import { PipeTransform, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { ZodSchema } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body') {
      return value;
    }

    try {
      const parsedValue = this.schema.parse(value);
      return parsedValue;
    } catch (error: any) {
      const errorMsg = error.errors?.map((err: any) => `${err.path.join('.')}: ${err.message}`).join('; ') 
        || 'Validation failed';
      
      throw new BadRequestException({
        message: errorMsg,
        errorCode: 'ERR_VAL_001',
      });
    }
  }
}
