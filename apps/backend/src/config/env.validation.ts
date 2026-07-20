import { z } from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional().default(''),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRATION: z.string().default('15m'),
  JWT_REFRESH_EXPIRATION: z.string().default('7d'),
  BACKEND_PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  BACKEND_API_URL: z.string().url().default('http://localhost:4000'),
  STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
  TOTP_ENCRYPTION_KEY: z.string().optional(),
  
  // ---- SMTP ----
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().email(),
  SMTP_PASSWORD: z.string().min(1, 'SMTP_PASSWORD is required'),
  SMTP_FROM_EMAIL: z.string().email().default('mismatch2026@gmail.com'),
  SMTP_FROM_NAME: z.string().default('Investment Platform'),
}).refine((data) => {
  if (data.NODE_ENV === 'production' && !data.TOTP_ENCRYPTION_KEY) {
    return false;
  }
  return true;
}, {
  message: 'TOTP_ENCRYPTION_KEY must be configured in environment when running in production mode.',
  path: ['TOTP_ENCRYPTION_KEY'],
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validate(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    console.error('❌ Invalid environment variables configuration:');
    console.error(JSON.stringify(result.error.format(), null, 2));
    throw new Error('Environment validation failed');
  }

  return result.data;
}
