import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalDiskStorageService } from './local-disk.storage';
import { S3StorageService } from './s3.storage';

@Global()
@Module({
  providers: [
    {
      provide: 'StorageService',
      useFactory: (configService: ConfigService) => {
        const provider = configService.get<string>('STORAGE_PROVIDER') || 'local';
        if (provider === 's3') {
          return new S3StorageService(configService);
        }
        return new LocalDiskStorageService(configService);
      },
      inject: [ConfigService],
    },
  ],
  exports: ['StorageService'],
})
export class StorageModule {}
