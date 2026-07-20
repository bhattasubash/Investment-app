import { Module } from '@nestjs/common';
import { DepositController } from './deposit.controller';
import { DepositService } from './deposit.service';
import { AuthModule } from '../auth/auth.module';
import { StorageModule } from '../common/storage/storage.module';

@Module({
  imports: [AuthModule, StorageModule],
  controllers: [DepositController],
  providers: [DepositService],
  exports: [DepositService],
})
export class DepositModule {}
