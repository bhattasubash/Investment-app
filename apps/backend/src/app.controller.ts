import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redis: RedisService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async getHealth() {
    let dbStatus = 'DOWN';
    let redisStatus = 'DOWN';

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      dbStatus = 'HEALTHY';
    } catch (e: any) {
      dbStatus = `UNHEALTHY: ${e.message}`;
    }

    try {
      const ping = await this.redis.ping();
      redisStatus = ping === 'PONG' ? 'HEALTHY' : 'UNHEALTHY';
    } catch (e: any) {
      redisStatus = `UNHEALTHY: ${e.message}`;
    }

    const isHealthy = dbStatus === 'HEALTHY' && redisStatus === 'HEALTHY';

    return {
      status: isHealthy ? 'UP' : 'DEGRADED',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      services: {
        database: dbStatus,
        redis: redisStatus,
        marketWorker: 'ACTIVE',
      },
    };
  }

  @Get('ready')
  async getReadiness() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      const ping = await this.redis.ping();
      if (ping !== 'PONG') throw new Error('Redis not responding PONG');
      return { status: 'READY', timestamp: new Date().toISOString() };
    } catch (e: any) {
      return { status: 'NOT_READY', reason: e.message, timestamp: new Date().toISOString() };
    }
  }

  @Get('live')
  getLiveness() {
    return { status: 'ALIVE', timestamp: new Date().toISOString() };
  }
}
