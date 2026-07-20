import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  // Startup safety check
  const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
  const enableTxidStub = configService.get<string>('ENABLE_TXID_STUB') === 'true';
  if (nodeEnv === 'production' && enableTxidStub) {
    console.error('FATAL: Startup safety check failed. ENABLE_TXID_STUB cannot be set to true in production mode!');
    process.exit(1);
  }

  // Set global prefix for API endpoints
  app.setGlobalPrefix('api');

  // Register global standardized exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Configure CORS to support secure credentials and cookie sharing across local subdomains
  app.enableCors({
    origin: [
      configService.get<string>('LANDING_URL') || 'http://localhost:3000',
      configService.get<string>('WEB_APP_URL') || 'http://localhost:3001',
      configService.get<string>('ADMIN_PANEL_URL') || 'http://localhost:3002',
    ],
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  const port = configService.get<number>('BACKEND_PORT') || 4000;
  await app.listen(port);
  console.log(`NestJS application is running on: http://localhost:${port}/api`);
}
bootstrap();
