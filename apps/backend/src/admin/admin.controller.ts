import { Controller, Post, Get, Put, Body, Param, Res, UseGuards, UseInterceptors, BadRequestException, Inject } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuditLogInterceptor } from '../common/interceptors/audit-log.interceptor';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import * as express from 'express';

@Controller('admin')
@UseGuards(ThrottlerGuard)
export class AdminController {
  constructor(@Inject(AdminService) private adminService: AdminService) {}

  private setTokenCookies(res: express.Response, accessToken: string) {
    const isProduction = process.env.NODE_ENV === 'production';
    
    // Admins use a separate 2-hour session expiry
    res.cookie('admin_access_token', accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 2 * 60 * 60 * 1000,
    });
  }

  private clearTokenCookies(res: express.Response) {
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('admin_access_token', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
      expires: new Date(0),
    });
  }

  @Post('auth/login')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // Limit admin logins to 5 attempts per minute
  async login(
    @Body() body: { email?: string; password?: string },
    @Res({ passthrough: true }) res: express.Response,
  ) {
    if (!body.email || !body.password) {
      throw new BadRequestException('Administrative email and password are required.');
    }

    const result = await this.adminService.login(body.email, body.password);
    this.setTokenCookies(res, result.token);

    return {
      success: true,
      message: 'Administrative login completed successfully.',
      data: {
        admin: result.admin,
      },
    };
  }

  @Post('auth/logout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async logout(
    @CurrentUser('userId') adminId: string,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    await this.adminService.logout(adminId);
    this.clearTokenCookies(res);
    return {
      success: true,
      message: 'Administrative logout completed successfully.',
    };
  }

  @Get('users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async listUsers() {
    const users = await this.adminService.listUsers();
    return {
      success: true,
      message: 'Users list retrieved successfully.',
      data: users,
    };
  }

  @Put('users/:id/suspend')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async suspendUser(@Param('id') userId: string) {
    await this.adminService.suspendUser(userId);
    return {
      success: true,
      message: 'User account has been suspended successfully.',
    };
  }

  @Put('users/:id/activate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async activateUser(@Param('id') userId: string) {
    await this.adminService.activateUser(userId);
    return {
      success: true,
      message: 'User account has been activated successfully.',
    };
  }

  @Put('users/:id/reset-password')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async resetUserPassword(
    @Param('id') userId: string,
    @Body() body: { password?: string },
  ) {
    if (!body.password || body.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters long.');
    }

    await this.adminService.resetUserPassword(userId, body.password);
    return {
      success: true,
      message: 'User password has been reset successfully.',
    };
  }

  @Post('users/:id/force-logout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async forceLogoutUser(@Param('id') userId: string) {
    await this.adminService.forceLogoutUser(userId);
    return {
      success: true,
      message: 'User session has been revoked and forced to logout.',
    };
  }

  @Get('deposits')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getPendingDeposits() {
    const list = await this.adminService.getPendingDeposits();
    return {
      success: true,
      message: 'Pending deposits retrieved successfully.',
      data: list,
    };
  }

  @Put('deposits/:id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async approveDeposit(
    @Param('id') depositId: string,
    @CurrentUser('userId') adminId: string,
  ) {
    await this.adminService.approveDeposit(depositId, adminId);
    return {
      success: true,
      message: 'Investment deposit approved and credited successfully.',
    };
  }

  @Put('deposits/:id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async rejectDeposit(
    @Param('id') depositId: string,
    @CurrentUser('userId') adminId: string,
    @Body('reason') reason?: string,
  ) {
    const rejectReason = reason || 'No justification provided by Administrator.';
    await this.adminService.rejectDeposit(depositId, adminId, rejectReason);
    return {
      success: true,
      message: 'Investment deposit rejected successfully.',
    };
  }

  @Get('withdrawals')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getPendingWithdrawals() {
    const list = await this.adminService.getPendingWithdrawals();
    return {
      success: true,
      message: 'Pending withdrawals retrieved successfully.',
      data: list,
    };
  }

  @Put('withdrawals/:id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async approveWithdrawal(
    @Param('id') withdrawalId: string,
    @CurrentUser('userId') adminId: string,
  ) {
    await this.adminService.approveWithdrawal(withdrawalId, adminId);
    return {
      success: true,
      message: 'Withdrawal request approved and finalized successfully.',
    };
  }

  @Put('withdrawals/:id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async rejectWithdrawal(
    @Param('id') withdrawalId: string,
    @CurrentUser('userId') adminId: string,
    @Body('reason') reason?: string,
  ) {
    const rejectReason = reason || 'No justification provided by Administrator.';
    await this.adminService.rejectWithdrawal(withdrawalId, adminId, rejectReason);
    return {
      success: true,
      message: 'Withdrawal request rejected and refunded successfully.',
    };
  }

  @Get('audit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN') // Super Admins only for sensitive security logs access
  async getAuditLogs() {
    const logs = await this.adminService.getAuditLogs();
    return {
      success: true,
      message: 'Immutable audit logs retrieved successfully.',
      data: logs,
    };
  }

  @Post('announcements/broadcast')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async broadcastAnnouncement(
    @CurrentUser('userId') adminId: string,
    @Body() body: { title: string; message: string },
  ) {
    const result = await this.adminService.broadcastAnnouncement(adminId, body.title, body.message);
    return {
      success: true,
      message: `Announcement broadcasted to ${result.totalUsersNotified} users via in-app notifications and email.`,
      data: result,
    };
  }

  @Post('investments/bulk-preview')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  async bulkPreviewInvestments(
    @CurrentUser('userId') adminId: string,
    @Body() body: { rawCsv?: string; rows?: Array<{ email?: string; userId?: string; amount?: number; description?: string }> },
  ) {
    const preview = await this.adminService.bulkPreviewInvestments(adminId, body);
    return {
      success: true,
      message: `Bulk update preview generated: ${preview.summary.validCount} valid rows, ${preview.summary.invalidCount} invalid rows.`,
      data: preview,
    };
  }

  @Post('investments/bulk-confirm')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @UseInterceptors(AuditLogInterceptor)
  async bulkConfirmInvestments(
    @CurrentUser('userId') adminId: string,
    @Body('previewToken') previewToken: string,
  ) {
    const result = await this.adminService.bulkConfirmInvestments(adminId, previewToken);
    return {
      success: true,
      message: `Bulk wallet updates confirmed & executed: ${result.successCount} wallets credited with ${result.totalCreditedUsdt} USDT.`,
      data: result,
    };
  }
}
