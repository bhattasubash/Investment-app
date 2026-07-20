import { Controller, Get, Query, UseGuards, Inject } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(@Inject(WalletService) private walletService: WalletService) {}

  @Get()
  async getWalletSummary(@CurrentUser('userId') userId: string) {
    const summary = await this.walletService.getWalletSummary(userId);
    return {
      success: true,
      message: 'Wallet summary retrieved successfully.',
      data: { summary },
    };
  }

  @Get('balance')
  async getWalletBalance(@CurrentUser('userId') userId: string) {
    const balance = await this.walletService.getWalletBalance(userId);
    return {
      success: true,
      message: 'Wallet balance retrieved successfully.',
      data: { balance },
    };
  }

  @Get('history')
  async getWalletHistory(
    @CurrentUser('userId') userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    
    const result = await this.walletService.getWalletHistory(userId, pageNum, limitNum);
    return {
      success: true,
      message: 'Transaction history retrieved successfully.',
      data: result.transactions,
      pagination: result.pagination,
    };
  }
}
