import { Controller, Get, UseGuards, Inject } from '@nestjs/common';
import { ReferralService } from './referral.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('referral')
@UseGuards(JwtAuthGuard)
export class ReferralController {
  constructor(@Inject(ReferralService) private referralService: ReferralService) {}

  @Get()
  async getReferralSummary(@CurrentUser('userId') userId: string) {
    const summary = await this.referralService.getSummary(userId);
    return {
      success: true,
      message: 'Referral dashboard summary retrieved successfully.',
      data: summary,
    };
  }

  @Get('history')
  async getReferralHistory(@CurrentUser('userId') userId: string) {
    const history = await this.referralService.getHistory(userId);
    return {
      success: true,
      message: 'Referral history retrieved successfully.',
      data: history,
    };
  }
}
