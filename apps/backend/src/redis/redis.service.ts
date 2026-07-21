import { Injectable, OnModuleInit, OnModuleDestroy, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType;

  constructor(@Inject(ConfigService) private configService: ConfigService) {
    const host = this.configService.get<string>('REDIS_HOST') || 'localhost';
    const port = this.configService.get<number>('REDIS_PORT') || 6380;
    const password = this.configService.get<string>('REDIS_PASSWORD') || '';

    const url = password
      ? `redis://:${password}@${host}:${port}`
      : `redis://${host}:${port}`;

    this.client = createClient({
      url,
    }) as RedisClientType;

    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });
  }

  async onModuleInit() {
    await this.client.connect();
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.disconnect();
    }
  }

  getClient(): RedisClientType {
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, {
        EX: ttlSeconds,
      });
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * Atomic compare-and-swap (CAS) operation using WATCH/MULTI/EXEC.
   * Compares the current value at `key` with `expectedValue`.
   * If they match, updates the value and returns true.
   * If they don't match or key doesn't exist, returns false.
   * This ensures that JTI rotation is atomic and prevents race conditions in refresh token validation.
   */
  async compareAndSwap(key: string, expectedValue: string, newValue: string, ttlSeconds?: number): Promise<boolean> {
    let maxRetries = 5;
    
    while (maxRetries > 0) {
      try {
        // Watch the key for changes
        await this.client.watch(key);
        
        // Get current value
        const currentValue = await this.client.get(key);
        
        // If current value doesn't match expected value, abort and return false
        if (currentValue !== expectedValue) {
          await this.client.unwatch();
          return false;
        }
        
        // Start transaction
        const multi = this.client.multi();
        
        // Set new value
        if (ttlSeconds) {
          multi.set(key, newValue, { EX: ttlSeconds });
        } else {
          multi.set(key, newValue);
        }
        
        // Execute transaction
        const result = await multi.exec();
        
        // If transaction succeeded (all commands executed), return true
        if (result !== null) {
          return true;
        }
        
        // Transaction aborted (watched key changed), retry
        maxRetries--;
      } catch (err) {
        await this.client.unwatch();
        throw err;
      }
    }
    
    // Max retries exceeded
    throw new Error('Atomic compare-and-swap failed after maximum retries');
  }
}
