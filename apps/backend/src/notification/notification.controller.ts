import { Controller, Get, Put, Body, UseGuards, BadRequestException, Inject } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(@Inject(NotificationService) private notificationService: NotificationService) {}

  @Get()
  async getNotifications(@CurrentUser('userId') userId: string) {
    const list = await this.notificationService.getNotifications(userId);
    return {
      success: true,
      message: 'Notifications retrieved successfully.',
      data: list,
    };
  }

  @Put('read')
  async markRead(
    @CurrentUser('userId') userId: string,
    @Body('notificationId') notificationId: string,
  ) {
    if (!notificationId) {
      throw new BadRequestException('notificationId is required.');
    }
    
    await this.notificationService.markRead(userId, notificationId);
    return {
      success: true,
      message: 'Notification marked as read.',
    };
  }

  @Put('read-all')
  async markAllRead(@CurrentUser('userId') userId: string) {
    await this.notificationService.markAllRead(userId);
    return {
      success: true,
      message: 'All notifications marked as read.',
    };
  }
}
