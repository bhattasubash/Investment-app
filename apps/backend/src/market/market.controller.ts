import { Controller, Get, Inject } from '@nestjs/common';
import { MarketService } from './market.service';
import { Throttle } from '@nestjs/throttler';

@Controller('market')
export class MarketController {
  constructor(@Inject(MarketService) private marketService: MarketService) {}

  /**
   * GET /api/market/prices
   * Returns live market prices cached in Redis with source and staleness metadata.
   */
  @Get('prices')
  @Throttle({ default: { limit: 120, ttl: 60000 } })
  async getMarketPrices() {
    return this.marketService.getMarketData();
  }
}
