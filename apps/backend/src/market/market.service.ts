import { Injectable, OnModuleInit, Inject } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { Cron } from '@nestjs/schedule';

export interface MarketAsset {
  symbol: string;
  name: string;
  pair: string;
  price: string;
  change: string;
  isNegative: boolean;
  logo: string;
}

export interface CachedMarketPayload {
  assets: MarketAsset[];
  timestamp: string;
  source: string;
}

const FALLBACK_MARKET: MarketAsset[] = [
  { symbol: 'BTC', name: 'BTC', pair: '/USDT', price: '64,250.00', change: '+1.24%', isNegative: false, logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=024' },
  { symbol: 'ETH', name: 'ETH', pair: '/USDT', price: '3,480.50', change: '+2.15%', isNegative: false, logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=024' },
  { symbol: 'SOL', name: 'SOL', pair: '/USDT', price: '185.20', change: '+4.80%', isNegative: false, logo: 'https://cryptologos.cc/logos/solana-sol-logo.svg?v=024' },
  { symbol: 'XRP', name: 'XRP', pair: '/USDT', price: '0.6240', change: '-0.45%', isNegative: true, logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.svg?v=024' },
  { symbol: 'LTC', name: 'LTC', pair: '/USDT', price: '74.30', change: '+0.80%', isNegative: false, logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.svg?v=024' },
  { symbol: 'BCH', name: 'BCH', pair: '/USDT', price: '380.10', change: '-1.10%', isNegative: true, logo: 'https://cryptologos.cc/logos/bitcoin-cash-bch-logo.svg?v=024' },
];

const COIN_IDS = 'bitcoin,ethereum,solana,ripple,litecoin,bitcoin-cash';
const COINGECKO_URL = `https://api.coingecko.com/api/v3/simple/price?ids=${COIN_IDS}&vs_currencies=usd&include_24hr_change=true`;

const COIN_MAP: Record<string, { symbol: string; name: string; logo: string }> = {
  bitcoin:        { symbol: 'BTC', name: 'BTC', logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=024' },
  ethereum:       { symbol: 'ETH', name: 'ETH', logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=024' },
  solana:         { symbol: 'SOL', name: 'SOL', logo: 'https://cryptologos.cc/logos/solana-sol-logo.svg?v=024' },
  ripple:         { symbol: 'XRP', name: 'XRP', logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.svg?v=024' },
  litecoin:       { symbol: 'LTC', name: 'LTC', logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.svg?v=024' },
  'bitcoin-cash': { symbol: 'BCH', name: 'BCH', logo: 'https://cryptologos.cc/logos/bitcoin-cash-bch-logo.svg?v=024' },
};

const REDIS_MARKET_KEY = 'market:prices';
const REDIS_TTL_SECONDS = 300; // 5 minutes TTL

@Injectable()
export class MarketService implements OnModuleInit {
  constructor(@Inject(RedisService) private redisService: RedisService) {}

  async onModuleInit() {
    await this.refreshMarketPricesCache();
  }

  @Cron('*/1 * * * *')
  async handleCronRefresh() {
    await this.refreshMarketPricesCache();
  }

  async refreshMarketPricesCache(): Promise<CachedMarketPayload> {
    try {
      const response = await fetch(COINGECKO_URL, {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        console.warn(`[MarketService] CoinGecko status ${response.status}. Retaining cached prices.`);
        return this.getCachedPayloadOrFallback();
      }

      const data = await response.json();
      const assets: MarketAsset[] = Object.entries(COIN_MAP).map(([id, meta]) => {
        const coin = data[id];
        if (!coin) {
          const fallback = FALLBACK_MARKET.find((f) => f.symbol === meta.symbol);
          return fallback || { ...meta, pair: '/USDT', price: '—', change: '—', isNegative: false };
        }

        const priceNum = coin.usd ?? 0;
        const formattedPrice = priceNum.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: priceNum > 100 ? 2 : 4,
        });

        const pct = coin.usd_24h_change ?? 0;
        return {
          ...meta,
          pair: '/USDT',
          price: formattedPrice,
          change: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
          isNegative: pct < 0,
        };
      });

      const payload: CachedMarketPayload = {
        assets,
        timestamp: new Date().toISOString(),
        source: 'CoinGecko API (Redis Cached)',
      };

      await this.redisService.set(REDIS_MARKET_KEY, JSON.stringify(payload), REDIS_TTL_SECONDS);
      console.log(`[MarketService] Market prices refreshed & cached in Redis at ${payload.timestamp}.`);
      return payload;
    } catch (err: any) {
      console.warn('[MarketService] CoinGecko fetch exception:', err?.message || err);
      return this.getCachedPayloadOrFallback();
    }
  }

  async getMarketData() {
    const payload = await this.getCachedPayloadOrFallback();
    const fetchedAt = new Date(payload.timestamp).getTime();
    const now = Date.now();
    const stalenessSeconds = Math.max(0, Math.floor((now - fetchedAt) / 1000));
    const isStale = stalenessSeconds > 180; // Flag as stale if > 3 minutes old

    return {
      success: true,
      source: payload.source,
      timestamp: payload.timestamp,
      stalenessSeconds,
      isStale,
      data: payload.assets,
    };
  }

  private async getCachedPayloadOrFallback(): Promise<CachedMarketPayload> {
    try {
      const cachedStr = await this.redisService.get(REDIS_MARKET_KEY);
      if (cachedStr) {
        return JSON.parse(cachedStr) as CachedMarketPayload;
      }
      const fallbackPayload: CachedMarketPayload = {
        assets: FALLBACK_MARKET,
        timestamp: new Date().toISOString(),
        source: 'Fallback System Static Rates',
      };
      await this.redisService.set(REDIS_MARKET_KEY, JSON.stringify(fallbackPayload), REDIS_TTL_SECONDS);
      return fallbackPayload;
    } catch (err: any) {
      console.error('[MarketService] Redis read/write error:', err?.message || err);
      return {
        assets: FALLBACK_MARKET,
        timestamp: new Date().toISOString(),
        source: 'Fallback System Static Rates',
      };
    }
  }
}
