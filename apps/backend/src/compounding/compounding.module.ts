import { Module } from '@nestjs/common';
import { CompoundingService } from './compounding.service';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [NotificationModule],
  providers: [CompoundingService],
  exports: [CompoundingService],
})
export class CompoundingModule {}
