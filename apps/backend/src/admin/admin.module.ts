import { Module, forwardRef } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuthModule } from '../auth/auth.module';
import { ReferralModule } from '../referral/referral.module';
import { NotificationModule } from '../notification/notification.module';
import { MailModule } from '../common/mail/mail.module';
import { RankModule } from '../rank/rank.module';

@Module({
  imports: [
    AuthModule,
    ReferralModule,
    NotificationModule,
    MailModule,
    forwardRef(() => RankModule), // forwardRef avoids potential circular dependency
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
