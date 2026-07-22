import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(JwtService) private jwtService: JwtService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(RedisService) private redisService: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException({
        message: 'Authentication token missing',
        errorCode: 'ERR_GEN_001',
      });
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      });

      // ---- Single Device & Active Session Verification (via Redis) ----
      // Determine the session key prefix based on the token role
      const prefix = (payload.role === 'ADMIN' || payload.role === 'SUPER_ADMIN') ? 'admin' : 'user';
      const activeSession = await this.redisService.get(`${prefix}:session:${payload.userId}`);
      
      if (!activeSession) {
        throw new UnauthorizedException({
          message: 'Session has expired or was invalidated (password change/logout)',
          errorCode: 'ERR_GEN_001',
        });
      }

      // Check if current token's session ID (jti) matches the active session in Redis
      if (activeSession !== payload.jti) {
        throw new UnauthorizedException({
          message: 'Account logged in on another device. This session has been terminated.',
          errorCode: 'ERR_GEN_001',
        });
      }

      request['user'] = payload;
    } catch (err: any) {
      throw new UnauthorizedException({
        message: err.message || 'Invalid or expired authentication token',
        errorCode: 'ERR_GEN_001',
      });
    }

    return true;
  }

  private extractToken(request: any): string | undefined {
    // 1. Check Bearer Authorization Header (e.g. mobile apps / API testers)
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer' && token) {
      return token;
    }

    // 2. Check httpOnly Cookies (standard for web client safety)
    const rawCookie = request.headers.cookie;
    if (rawCookie) {
      const parsedCookies = Object.fromEntries(
        rawCookie.split('; ').map((c: string) => {
          const [key, ...val] = c.split('=');
          return [key, val.join('=')];
        })
      );
      
      // Keep admin and investor sessions independent when both apps share a host.
      const isAdminRoute = request.originalUrl?.startsWith('/api/admin/') || request.url?.startsWith('/api/admin/');
      const cookieName = isAdminRoute ? 'admin_access_token' : 'access_token';
      if (parsedCookies[cookieName]) {
        return parsedCookies[cookieName];
      }
    }

    return undefined;
  }
}
