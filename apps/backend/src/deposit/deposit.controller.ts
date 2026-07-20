import { Controller, Post, Get, Body, Query, UseGuards, UseInterceptors, UploadedFile, BadRequestException, Inject } from '@nestjs/common';
import { DepositService } from './deposit.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { createDepositSchema } from '@investment-platform/shared-validators';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('deposit')
@UseGuards(JwtAuthGuard)
export class DepositController {
  constructor(@Inject(DepositService) private depositService: DepositService) {}

  @Post('request')
  async createRequest(
    @CurrentUser('userId') userId: string,
    @Body(new ZodValidationPipe(createDepositSchema)) input: any,
  ) {
    const result = await this.depositService.createRequest(userId, input);
    return {
      success: true,
      message: 'Deposit request created successfully.',
      data: result,
    };
  }

  @Post('upload-proof')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 5 * 1024 * 1024 }, // Max file size 5MB
    fileFilter: (req: any, file: any, cb: any) => {
      const allowedMimes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException('Only JPEG, PNG images and PDF documents are allowed as proof.'), false);
      }
    }
  }))
  async uploadProof(
    @CurrentUser('userId') userId: string,
    @Query('depositId') depositId: string,
    @UploadedFile() file: any,
  ) {
    if (!depositId) {
      throw new BadRequestException('depositId query parameter is required.');
    }
    if (!file) {
      throw new BadRequestException('Proof document file is required.');
    }

    const result = await this.depositService.uploadProof(depositId, userId, file);
    return {
      success: true,
      message: 'Payment proof uploaded successfully.',
      data: result,
    };
  }

  @Get('history')
  async getHistory(@CurrentUser('userId') userId: string) {
    const history = await this.depositService.getHistory(userId);
    return {
      success: true,
      message: 'Deposit history retrieved successfully.',
      data: history,
    };
  }

  @Get('address')
  async getPlatformAddress() {
    const addressDetails = this.depositService.getPlatformAddress();
    return {
      success: true,
      message: 'Deposit address retrieved successfully.',
      data: addressDetails,
    };
  }
}
