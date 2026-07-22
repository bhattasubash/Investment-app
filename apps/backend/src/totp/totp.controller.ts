import { Controller, Post, Body, UseGuards, BadRequestException, Inject } from '@nestjs/common';
import { TotpService } from './totp.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('user/2fa')
@UseGuards(JwtAuthGuard)
export class TotpController {
  constructor(@Inject(TotpService) private totpService: TotpService) {}

  @Post('setup')
  async setup2Fa(@CurrentUser('userId') userId: string) {
    const setupData = await this.totpService.generateSetup(userId);
    return {
      success: true,
      message: '2FA setup initiated successfully.',
      data: {
        otpauthUrl: setupData.otpauthUrl,
      },
    };
  }

  @Post('verify')
  async verifySetup(
    @CurrentUser('userId') userId: string,
    @Body() body: { code?: string; otp?: string },
  ) {
    const code = body.code || body.otp;
    if (!code) {
      throw new BadRequestException('Verification code is required.');
    }
    
    const verifyResult = await this.totpService.verifySetup(userId, code);
    return {
      success: true,
      message: '2FA has been successfully configured and activated.',
      data: {
        recoveryCodes: verifyResult.recoveryCodes,
      },
    };
  }

  @Post('disable')
  async disable2Fa(
    @CurrentUser('userId') userId: string,
    @Body() body: { code?: string; recoveryCode?: string },
  ) {
    if (!body.code && !body.recoveryCode) {
      throw new BadRequestException('A valid 2FA code or a recovery backup code is required to disable 2FA.');
    }

    let isValid = false;
    if (body.code) {
      isValid = await this.totpService.verifyCode(userId, body.code);
    } else if (body.recoveryCode) {
      isValid = await this.totpService.useRecoveryCode(userId, body.recoveryCode);
    }

    if (!isValid) {
      throw new BadRequestException({
        message: 'Verification failed: The provided code is invalid.',
        errorCode: 'ERR_AUTH_005',
      });
    }

    await this.totpService.disableTotp(userId);
    return {
      success: true,
      message: '2FA has been successfully deactivated for this account.',
    };
  }
}
