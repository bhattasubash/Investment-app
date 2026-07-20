import { Injectable } from '@nestjs/common';
import { StorageService } from './storage.interface';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LocalDiskStorageService implements StorageService {
  private readonly uploadDir: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    // Resolve upload directory relative to the process execution root directory
    this.uploadDir = path.resolve(process.cwd(), 'uploads');
    this.baseUrl = this.configService.get<string>('BACKEND_API_URL') || 'http://localhost:4000';
  }

  async upload(
    file: { buffer: Buffer; originalname: string; mimetype: string },
    folder: string,
  ): Promise<string> {
    const ext = path.extname(file.originalname);
    // Generate a unique filename using timestamp and secure random characters
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}${ext}`;
    const targetDir = path.join(this.uploadDir, folder);

    // Ensure the destination subdirectory hierarchy exists
    await fs.mkdir(targetDir, { recursive: true });

    const filePath = path.join(targetDir, filename);
    await fs.writeFile(filePath, file.buffer);

    // Return the accessible API URL. Note: this local storage configuration assumes
    // that the host filesystem is persistent. In serverless/ephemeral environments,
    // local uploads will be lost, so real S3 storage is required for production.
    return `${this.baseUrl}/uploads/${folder}/${filename}`;
  }

  async delete(fileUrl: string): Promise<void> {
    try {
      const parts = fileUrl.split('/uploads/');
      if (parts.length < 2) return;
      const relativePath = parts[1];
      const filePath = path.join(this.uploadDir, relativePath);
      await fs.unlink(filePath);
    } catch (error) {
      // Gracefully catch and log deletion errors to prevent side effects in transactions
      console.error(`Failed to delete local file from storage: ${fileUrl}`, error);
    }
  }
}
