import { Module } from '@nestjs/common';
import { WithdrawalController } from './withdrawal.controller';
import { WithdrawalService } from './withdrawal.service';
import { AuthModule } from '../auth/auth.module';
import { TotpModule } from '../totp/totp.module';

@Module({
  imports: [AuthModule, TotpModule],
  controllers: [WithdrawalController],
  providers: [WithdrawalService],
  exports: [WithdrawalService],
})
export class WithdrawalModule {}
