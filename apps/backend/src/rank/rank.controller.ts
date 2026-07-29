import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { RankService } from './rank.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('api/user/rank')
@UseGuards(JwtAuthGuard)
export class RankController {
  constructor(private readonly rankService: RankService) {}

  /**
   * GET /api/user/rank
   * Returns the authenticated user's current rank, raw stats, and next-rank requirements.
   * Used by the mobile app Profile and Rank screens.
   */
  @Get()
  async getMyRank(@Request() req: any) {
    return this.rankService.getUserRankSnapshot(req.user.userId);
  }

  /**
   * GET /api/user/rank/history
   * Returns the authenticated user's full rank change history (newest first).
   */
  @Get('history')
  async getMyRankHistory(@Request() req: any) {
    return this.rankService.getUserRankHistory(req.user.userId);
  }
}
