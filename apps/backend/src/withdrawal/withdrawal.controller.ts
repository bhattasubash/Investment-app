import { Controller, Post, Get, Body, UseGuards, Inject } from '@nestjs/common';
import { WithdrawalService } from './withdrawal.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { createWithdrawalSchema } from '@investment-platform/shared-validators';

@Controller('withdraw')
@UseGuards(JwtAuthGuard)
export class WithdrawalController {
  constructor(@Inject(WithdrawalService) private withdrawalService: WithdrawalService) {}

  @Post('request')
  async createRequest(
    @CurrentUser('userId') userId: string,
    @Body(new ZodValidationPipe(createWithdrawalSchema)) input: any,
    @Body('totpCode') totpCode?: string,
    @Body('recoveryCode') recoveryCode?: string,
  ) {
    const result = await this.withdrawalService.createRequest(userId, input, totpCode, recoveryCode);
    return {
      success: true,
      message: 'Withdrawal request submitted successfully.',
      data: result,
    };
  }

  @Get('eligibility')
  async checkEligibility(@CurrentUser('userId') userId: string) {
    const eligibility = await this.withdrawalService.checkEligibility(userId);
    return {
      success: true,
      message: 'Withdrawal eligibility details retrieved.',
      data: eligibility,
    };
  }

  @Get('history')
  async getHistory(@CurrentUser('userId') userId: string) {
    const history = await this.withdrawalService.getHistory(userId);
    return {
      success: true,
      message: 'Withdrawal history retrieved successfully.',
      data: history,
    };
  }
}
