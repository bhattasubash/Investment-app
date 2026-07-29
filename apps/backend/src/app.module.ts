import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from './config/config.module';
import { RedisModule } from './redis/redis.module';
import { RedisService } from './redis/redis.service';
import { StorageModule } from './common/storage/storage.module';
import { MailModule } from './common/mail/mail.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { WalletModule } from './wallet/wallet.module';
import { TotpModule } from './totp/totp.module';
import { DepositModule } from './deposit/deposit.module';
import { WithdrawalModule } from './withdrawal/withdrawal.module';
import { CompoundingModule } from './compounding/compounding.module';
import { ReferralModule } from './referral/referral.module';
import { NotificationModule } from './notification/notification.module';
import { AdminModule } from './admin/admin.module';
import { RankModule } from './rank/rank.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { RedisThrottlerStorage } from './common/throttler-storage/redis-throttler-storage';
import { ScheduleModule } from '@nestjs/schedule';
import { MarketModule } from './market/market.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    RedisModule,
    StorageModule,
    MailModule,
    ScheduleModule.forRoot(), // Enable NestJS Cron scheduling engine
    ThrottlerModule.forRootAsync({
      imports: [RedisModule],
      useFactory: (redisService: RedisService) => ({
        storage: new RedisThrottlerStorage(redisService),
        throttlers: [{
          ttl: 60000,
          limit: 60, // Default global throttler limit of 60 requests per minute
        }],
      }),
      inject: [RedisService],
    }),
    AuthModule,
    UserModule,
    WalletModule,
    TotpModule,
    DepositModule,
    WithdrawalModule,
    CompoundingModule,
    ReferralModule,
    NotificationModule,
    AdminModule,
    RankModule,
    MarketModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
