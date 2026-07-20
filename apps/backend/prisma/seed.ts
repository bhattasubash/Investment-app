import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding system settings...');

  const settings = [
    {
      key: 'DEFAULT_COMPOUNDING_RATE',
      value: '1.0',
      description: 'Daily compounding growth rate in percentage (e.g. 1.0 = 1%)',
    },
    {
      key: 'DEFAULT_COMPOUNDING_INTERVAL_HOURS',
      value: '24',
      description: 'Interval in hours for the compounding engine to run (e.g. 24 = once daily)',
    },
    {
      key: 'DEFAULT_MIN_INVESTMENT_USDT',
      value: '100.00000000',
      description: 'Minimum deposit allowed for investment in USDT',
    },
    {
      key: 'DEFAULT_WITHDRAWAL_LOCK_DAYS',
      value: '90',
      description: 'Withdrawal lock period in days (e.g. 90 = 90 days lock)',
    },
    {
      key: 'DEFAULT_WITHDRAWAL_FEE_PERCENT',
      value: '12.0',
      description: 'Processing fee percentage deducted from withdrawals',
    },
    {
      key: 'DEFAULT_DAILY_WITHDRAWAL_LIMIT_USDT',
      value: '3000.00000000',
      description: 'Maximum cumulative withdrawal amount allowed per user per day in USDT',
    },
    {
      key: 'DEFAULT_REFERRAL_COMMISSION_PERCENT',
      value: '6.0',
      description: 'Referral commission percentage credited to referrers on deposit approvals',
    },
    {
      key: 'DEFAULT_REFERRAL_SETTLEMENT_DAY',
      value: '5',
      description: 'Day of the month when pending referral earnings are settled (credited to wallets)',
    },
    {
      key: 'DEFAULT_REFERRAL_MAX_LEVELS',
      value: '7',
      description: 'Maximum depth level of the referral network commission chain',
    },
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: {
        key: setting.key,
        value: setting.value,
        description: setting.description,
      },
    });
  }

  console.log('Seeding super administrator...');

  const superAdminEmail = 'admin@investment-platform.com';
  let defaultPassword = process.env.SUPER_ADMIN_PASSWORD;

  if (process.env.NODE_ENV === 'production') {
    if (!defaultPassword) {
      throw new Error(
        'CRITICAL SECURITY ERROR: The SUPER_ADMIN_PASSWORD environment variable must be set in production to seed the administrator. Default fallback password cannot be used.'
      );
    }
  } else {
    defaultPassword = defaultPassword || 'SuperSecureAdminPassword123!';
  }

  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: superAdminEmail },
    update: {},
    create: {
      name: 'Platform Super Administrator',
      email: superAdminEmail,
      passwordHash: passwordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    },
  });

  console.log('--------------------------------------------------');
  console.log('Seed completed successfully!');
  console.log(`Default Super Admin Email: ${superAdminEmail}`);
  console.log(`Default Super Admin Password: ${defaultPassword}`);
  console.log('--------------------------------------------------');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
