import { Controller, Get, Put, Body, UseGuards, Inject } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { updateProfileSchema, changePasswordSchema } from '@investment-platform/shared-validators';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(@Inject(UserService) private userService: UserService) {}

  @Get('profile')
  async getProfile(@CurrentUser('userId') userId: string) {
    const user = await this.userService.getProfile(userId);
    return {
      success: true,
      message: 'Profile retrieved successfully.',
      data: { user },
    };
  }

  @Put('profile')
  async updateProfile(
    @CurrentUser('userId') userId: string,
    @Body(new ZodValidationPipe(updateProfileSchema)) input: any,
  ) {
    const user = await this.userService.updateProfile(userId, input);
    return {
      success: true,
      message: 'Profile updated successfully.',
      data: { user },
    };
  }

  @Put('password')
  async changePassword(
    @CurrentUser('userId') userId: string,
    @Body(new ZodValidationPipe(changePasswordSchema)) input: any,
  ) {
    await this.userService.changePassword(userId, input);
    return {
      success: true,
      message: 'Password updated successfully. Active sessions terminated.',
    };
  }

  @Get('dashboard')
  async getDashboardSummary(@CurrentUser('userId') userId: string) {
    const summary = await this.userService.getDashboardSummary(userId);
    return {
      success: true,
      message: 'Dashboard metrics retrieved successfully.',
      data: { summary },
    };
  }
}
