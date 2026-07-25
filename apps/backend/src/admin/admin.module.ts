import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuthModule } from '../auth/auth.module';
import { ReferralModule } from '../referral/referral.module';
import { NotificationModule } from '../notification/notification.module';
import { MailModule } from '../common/mail/mail.module';

@Module({
  imports: [
    AuthModule,
    ReferralModule,
    NotificationModule,
    MailModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
