import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ConfigService } from '@nestjs/config';

import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  // Register Enterprise Security Headers via Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'https://api.coingecko.com', 'https://exp.host'],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      frameguard: { action: 'deny' },
      hidePoweredBy: true,
      hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
      noSniff: true,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );
  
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
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      
      const isLocalhost = /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (isLocalhost) {
        callback(null, true);
        return;
      }

      const allowedOrigins = [
        configService.get<string>('LANDING_URL'),
        configService.get<string>('WEB_APP_URL'),
        configService.get<string>('ADMIN_PANEL_URL'),
      ].filter(Boolean);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization, Cookie',
  });

  const port = configService.get<number>('BACKEND_PORT') || 4000;
  await app.listen(port);
  console.log(`NestJS application is running on: http://localhost:${port}/api`);
}
bootstrap();
