import { Module } from '@nestjs/common';
import { CompoundingService } from './compounding.service';

@Module({
  providers: [CompoundingService],
  exports: [CompoundingService],
})
export class CompoundingModule {}
