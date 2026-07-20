import { Injectable } from '@nestjs/common';
import { ThrottlerStorage } from '@nestjs/throttler';
import { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(private redisService: RedisService) {}

  async increment(
    key: string,
    ttl: number, // in milliseconds
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const redisKey = `throttler:${throttlerName}:${key}`;
    const client = this.redisService.getClient();

    const ttlSeconds = Math.ceil(ttl / 1000);

    // Use multi pipeline to increment key and check TTL atomically in Redis
    const multi = client.multi();
    multi.incr(redisKey);
    multi.ttl(redisKey);
    
    const results = await multi.exec();
    
    const totalHits = results[0] as number;
    let timeToExpire = results[1] as number;

    // If key has no TTL (first hit), set it to the designated expiration
    if (timeToExpire < 0) {
      await client.expire(redisKey, ttlSeconds);
      timeToExpire = ttlSeconds;
    }

    // Convert timeToExpire back to milliseconds
    const timeToExpireMs = timeToExpire * 1000;
    const isBlocked = totalHits > limit;

    return {
      totalHits,
      timeToExpire: Math.max(0, timeToExpireMs),
      isBlocked,
      timeToBlockExpire: isBlocked ? Math.ceil(blockDuration / 1000) * 1000 : 0,
    };
  }
}
