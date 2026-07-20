import { Injectable } from '@nestjs/common';
import { StorageService } from './storage.interface';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import * as path from 'path';

@Injectable()
export class S3StorageService implements StorageService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly region: string;

  constructor(private configService: ConfigService) {
    this.bucketName = this.configService.get<string>('S3_BUCKET') || '';
    // Production requirements mandate infrastructure to be hosted in the US.
    // Ensure regional configurations map to 'us-east-1' or 'us-west-2'.
    this.region = this.configService.get<string>('S3_REGION') || 'us-east-1';

    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.configService.get<string>('S3_ACCESS_KEY') || '',
        secretAccessKey: this.configService.get<string>('S3_SECRET_KEY') || '',
      },
      endpoint: this.configService.get<string>('S3_ENDPOINT') || undefined,
      forcePathStyle: !!this.configService.get<string>('S3_ENDPOINT'),
    });
  }

  async upload(
    file: { buffer: Buffer; originalname: string; mimetype: string },
    folder: string,
  ): Promise<string> {
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}${ext}`;
    const key = `${folder}/${filename}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const customEndpoint = this.configService.get<string>('S3_ENDPOINT');
    if (customEndpoint) {
      return `${customEndpoint}/${this.bucketName}/${key}`;
    }
    return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
  }

  async delete(fileUrl: string): Promise<void> {
    try {
      let key = '';
      if (fileUrl.includes('.amazonaws.com/')) {
        key = fileUrl.split('.amazonaws.com/')[1];
      } else {
        const parts = fileUrl.split(`/${this.bucketName}/`);
        if (parts.length >= 2) {
          key = parts[1];
        }
      }
      if (!key) return;

      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: key,
        }),
      );
    } catch (error) {
      console.error(`Failed to delete S3 file: ${fileUrl}`, error);
    }
  }
}
