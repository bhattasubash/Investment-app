import { Controller, Post, Get, Body, Req, Res, UseGuards, UnauthorizedException, Inject, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterInput, LoginInput, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema, ChangePasswordInput } from '@investment-platform/shared-validators';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import * as express from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    @Inject(AuthService) private authService: AuthService,
    @Inject(PrismaService) private prisma: PrismaService,
  ) {}

  private setTokenCookies(res: express.Response, accessToken: string, refreshToken: string) {
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000, // 15 minutes matching access token expiry
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days matching refresh token expiry
    });
  }

  private clearTokenCookies(res: express.Response) {
    const isProduction = process.env.NODE_ENV === 'production';
    
    // Explicitly overwrite cookies with empty value, maxAge 0, and expires in the past
    // to guarantee client-side deletion across all compliant browsers.
    res.cookie('access_token', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });

    res.cookie('refresh_token', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });
  }

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit registration submissions to 10 per minute
  async register(
    @Body(new ZodValidationPipe(registerSchema)) input: any,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const typedInput = input as RegisterInput;
    const result = await this.authService.register(typedInput);
    this.setTokenCookies(res, result.accessToken, result.refreshToken);
    return {
      success: true,
      message: 'Registration completed successfully.',
      data: {
        user: result.user,
        tokens: {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      },
    };
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // Limit login requests to 5 per minute per IP
  async login(
    @Body(new ZodValidationPipe(loginSchema)) input: any,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const typedInput = input as LoginInput;
    const result = await this.authService.login(typedInput);
    this.setTokenCookies(res, result.accessToken, result.refreshToken);
    return {
      success: true,
      message: 'Login completed successfully.',
      data: {
        user: result.user,
        tokens: {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      },
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @CurrentUser('userId') userId: string,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    await this.authService.logout(userId);
    this.clearTokenCookies(res);
    return {
      success: true,
      message: 'Logout completed successfully.',
    };
  }

  @Post('refresh-token')
  async refreshToken(@Req() req: express.Request, @Res({ passthrough: true }) res: express.Response) {
    let token: string | undefined;

    // 1. Check cookies (web client)
    const rawCookie = req.headers.cookie;
    if (rawCookie) {
      const parsedCookies = Object.fromEntries(
        rawCookie.split('; ').map((c: string) => {
          const [key, ...val] = c.split('=');
          return [key, val.join('=')];
        }),
      );
      token = parsedCookies['refresh_token'];
    }

    // 2. Check request body or Authorization header (mobile / non-browser client)
    if (!token && req.body?.refreshToken) {
      token = req.body.refreshToken;
    }
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedException({
        message: 'Refresh token is missing from request.',
        errorCode: 'ERR_AUTH_006',
      });
    }

    const result = await this.authService.refreshToken(token);
    this.setTokenCookies(res, result.accessToken, result.refreshToken);

    return {
      success: true,
      message: 'Tokens refreshed successfully.',
      data: {
        tokens: {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      },
    };
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 60000 } }) // Limit reset request triggers to 3 per minute
  async forgotPassword(@Body(new ZodValidationPipe(forgotPasswordSchema)) input: any) {
    const typedInput = input as { email: string };
    await this.authService.forgotPassword(typedInput.email);
    return {
      success: true,
      message: 'If a matching account exists, a password reset link has been dispatched.',
    };
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // Limit reset attempts to 5 per minute
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) input: any,
  ) {
    await this.authService.resetPassword(input.token, input.newPassword);
    return {
      success: true,
      message: 'Password reset completed successfully.',
    };
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async changePassword(
    @CurrentUser('userId') userId: string,
    @Body(new ZodValidationPipe(changePasswordSchema)) input: ChangePasswordInput,
  ) {
    await this.authService.changePassword(userId, input.currentPassword, input.newPassword);
    return {
      success: true,
      message: 'Password changed successfully. All sessions have been terminated — please log in again.',
    };
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@CurrentUser('userId') userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        referralCode: true,
        referredBy: true,
        accountStatus: true,
        currentRank: true,
        totpEnabled: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException({
        message: 'User profile not found.',
        errorCode: 'ERR_GEN_001',
      });
    }

    return {
      success: true,
      message: 'Profile retrieved successfully.',
      data: {
        user,
      },
    };
  }
}
