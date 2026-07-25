const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const BASE_URL = 'http://localhost:4000/api';
const prisma = new PrismaClient();

// Helper to base32 decode (required for generating TOTP codes)
function decodeBase32(base32) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let length = base32.length;
  while (base32.charAt(length - 1) === '=') {
    length--;
  }
  let buffer = Buffer.alloc(Math.ceil((length * 5) / 8));
  let bits = 0;
  let value = 0;
  let index = 0;
  for (let i = 0; i < length; i++) {
    const val = alphabet.indexOf(base32.charAt(i).toUpperCase());
    if (val === -1) throw new Error('Invalid base32 character');
    value = (value << 5) | val;
    bits += 5;
    if (bits >= 8) {
      buffer[index++] = (value >>> (bits - 8)) & 255;
      bits -= 8;
    }
  }
  return buffer;
}

// Custom TOTP generator using native crypto
function generateTOTP(secret) {
  const key = decodeBase32(secret);
  // Calculate 30-second time step counter
  const epoch = Math.floor(Date.now() / 1000);
  const time = Buffer.alloc(8);
  time.writeBigInt64BE(BigInt(Math.floor(epoch / 30)));

  const hmac = crypto.createHmac('sha1', key).update(time).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return (code % 1000000).toString().padStart(6, '0');
}

async function runTests() {
  console.log('🚀 Starting platform integration and sanity smoke tests...');

  // 1. Verify Health Check
  console.log('\n[TEST 1] Hitting /health endpoint...');
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  console.log('Health Check Response:', healthData);
  if (healthData.status !== 'UP') {
    throw new Error('Health check failed! Server might be offline.');
  }

  // Generate unique test credentials
  const testId = Math.floor(Math.random() * 10000);
  const userEmail = `user${testId}@test.com`;
  const userPassword = 'TestUserPassword123!';

  // 2. User Registration
  console.log(`\n[TEST 2] Registering new user: ${userEmail}...`);
  const registerRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Test User Integration',
      email: userEmail,
      phone: '+1234567890',
      password: userPassword,
    }),
  });
  const registerData = await registerRes.json();
  console.log('Registration Response:', registerData);
  if (!registerData.success) {
    throw new Error('User registration failed!');
  }

  let userCookies = registerRes.headers.get('set-cookie');
  console.log('User Cookies Extracted:', userCookies);

  // 3. User Login
  console.log('\n[TEST 3] Logging in user to verify token generation...');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: userEmail,
      password: userPassword,
    }),
  });
  const loginData = await loginRes.json();
  console.log('User Login Response:', loginData);
  if (!loginData.success) {
    throw new Error('User login failed!');
  }
  // Update userCookies to the login session (registration session was invalidated by login)
  const loginCookies = loginRes.headers.get('set-cookie');
  if (loginCookies) {
    userCookies = loginCookies;
  }

  // 4. Admin Login
  console.log('\n[TEST 4] Logging in Admin with seeded credentials...');
  const adminLoginRes = await fetch(`${BASE_URL}/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@investment-platform.com',
      password: 'SuperSecureAdminPassword123!',
    }),
  });
  const adminLoginData = await adminLoginRes.json();
  console.log('Admin Login Response:', adminLoginData);
  if (!adminLoginData.success) {
    throw new Error('Admin login failed!');
  }

  const adminCookies = adminLoginRes.headers.get('set-cookie');
  console.log('Admin Cookies Extracted:', adminCookies);

  // 5. Submit Deposit Request
  console.log('\n[TEST 5] Submitting a pending deposit request for 1000 USDT...');
  const depositRes = await fetch(`${BASE_URL}/deposit/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      amount: '1000.00000000',
      txid: 'e2e' + '0'.repeat(57) + '1000',
      transactionReference: 'TX-REF- smoke-test',
    }),
  });
  const depositData = await depositRes.json();
  console.log('Deposit Request Response:', depositData);
  if (!depositData.success) {
    throw new Error('Deposit request creation failed!');
  }
  const depositId = depositData.data.id;

  // 6. Admin Approves Deposit
  console.log(`\n[TEST 6] Admin approving deposit ${depositId}...`);
  const approveDepositRes = await fetch(`${BASE_URL}/admin/deposits/${depositId}/approve`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookies,
    },
  });
  const approveDepositData = await approveDepositRes.json();
  console.log('Approve Deposit Response:', approveDepositData);
  if (!approveDepositData.success) {
    throw new Error('Admin deposit approval failed!');
  }

  // Verify wallet balance
  const walletRes = await fetch(`${BASE_URL}/wallet`, {
    headers: { Cookie: userCookies },
  });
  const walletData = await walletRes.json();
  console.log('User Wallet Metrics post-deposit:', walletData.data.summary);
  if (parseFloat(walletData.data.summary.currentBalance) !== 1000) {
    throw new Error('Wallet currentBalance is incorrect after approval!');
  }

  // 7. Verify 90-Day Lock Period Block on Withdrawal
  console.log('\n[TEST 7] Attempting to withdraw immediately (should be blocked by 90-day lock)...');
  const lockWithdrawRes = await fetch(`${BASE_URL}/withdraw/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      amount: '100.00000000',
      walletAddress: 'TYpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M',
    }),
  });
  const lockWithdrawData = await lockWithdrawRes.json();
  console.log('Blocked Withdrawal Response:', lockWithdrawData);
  if (lockWithdrawData.errorCode !== 'ERR_WITH_001') {
    throw new Error('Expected withdrawal lock error (ERR_WITH_001) but got success or different error!');
  }

  // 8. Bypass lock period in DB to verify successful withdrawal path
  console.log('\n[TEST 8] Database manipulation: fast-forwarding deposit approval date 91 days in the past...');
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 91);
  await prisma.deposit.update({
    where: { id: depositId },
    data: { approvalDate: pastDate },
  });

  const eligibilityRes = await fetch(`${BASE_URL}/withdraw/eligibility`, {
    headers: { Cookie: userCookies },
  });
  const eligibilityData = await eligibilityRes.json();
  console.log('Withdrawal Eligibility post-date fast-forward:', eligibilityData.data);
  if (!eligibilityData.data.eligible) {
    throw new Error('User should now be eligible for withdrawals!');
  }

  // 9. Configure 2FA Setup
  console.log('\n[TEST 9] Setting up TOTP 2FA...');
  const setup2faRes = await fetch(`${BASE_URL}/user/2fa/setup`, {
    method: 'POST',
    headers: { Cookie: userCookies },
  });
  const setup2faData = await setup2faRes.json();
  const { tempSecret, recoveryCodes } = setup2faData.data;
  console.log('2FA Setup Data (secret generated, recovery codes):', { tempSecret: '*****', recoveryCodes });

  // Generate dynamic OTP using the raw temporary secret
  const secretFromUrl = setup2faData.data.otpauthUrl.split('secret=')[1].split('&')[0];
  const otpCode = generateTOTP(secretFromUrl);
  console.log(`Generated OTP code dynamically: ${otpCode}`);

  const verify2faRes = await fetch(`${BASE_URL}/user/2fa/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      code: otpCode,
      tempSecret,
      tempRecoveryCodes: recoveryCodes,
    }),
  });
  const verify2faData = await verify2faRes.json();
  console.log('Verify 2FA Response:', verify2faData);
  if (!verify2faData.success) {
    throw new Error('2FA verification/setup failed!');
  }

  // 10. Submit Withdrawal with 2FA verification
  console.log('\n[TEST 10] Submitting withdrawal request for 100 USDT with 2FA verification...');
  const withdrawOtpCode = generateTOTP(secretFromUrl);
  const withdrawRes = await fetch(`${BASE_URL}/withdraw/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      amount: '100.00000000',
      walletAddress: 'TYpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M',
      totpCode: withdrawOtpCode,
    }),
  });
  const withdrawData = await withdrawRes.json();
  console.log('Withdrawal Request Response:', withdrawData);
  if (!withdrawData.success) {
    throw new Error('Withdrawal request failed!');
  }
  const withdrawalId = withdrawData.data.id;

  // Confirm reserved wallet balance (1000 - 100 = 900)
  const walletResPostWithdraw = await fetch(`${BASE_URL}/wallet`, {
    headers: { Cookie: userCookies },
  });
  const walletDataPostWithdraw = await walletResPostWithdraw.json();
  console.log('Wallet Metrics post-withdrawal request (reserved balance):', walletDataPostWithdraw.data.summary);
  if (parseFloat(walletDataPostWithdraw.data.summary.currentBalance) !== 900) {
    throw new Error('Balance was not debited/escrowed properly during withdrawal request!');
  }

  // 11. Admin Approves Withdrawal
  console.log(`\n[TEST 11] Admin approving withdrawal ${withdrawalId}...`);
  const approveWithdrawRes = await fetch(`${BASE_URL}/admin/withdrawals/${withdrawalId}/approve`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookies,
    },
  });
  const approveWithdrawData = await approveWithdrawRes.json();
  console.log('Approve Withdrawal Response:', approveWithdrawData);
  if (!approveWithdrawData.success) {
    throw new Error('Admin withdrawal approval failed!');
  }

  // 12. Admin Rejects Withdrawal & Refunds Balance
  console.log('\n[TEST 12] Testing withdrawal rejection and balance refund...');
  // Request a second withdrawal of 200 USDT
  const wOtpCode2 = generateTOTP(secretFromUrl);
  const wRes2 = await fetch(`${BASE_URL}/withdraw/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      amount: '200.00000000',
      walletAddress: 'TYpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M',
      totpCode: wOtpCode2,
    }),
  });
  const wData2 = await wRes2.json();
  const withdrawalId2 = wData2.data.id;

  // Check balance before reject (900 - 200 = 700)
  const wBalBeforeReject = await prisma.wallet.findUnique({ where: { userId: registerData.data.user.id } });
  console.log('Balance before Admin rejection:', wBalBeforeReject.currentBalance.toString());

  // Admin Rejects
  const rejectWithdrawRes = await fetch(`${BASE_URL}/admin/withdrawals/${withdrawalId2}/reject`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Cookie: adminCookies,
    },
    body: JSON.stringify({ reason: 'Incorrect wallet address provided.' }),
  });
  const rejectWithdrawData = await rejectWithdrawRes.json();
  console.log('Reject Withdrawal Response:', rejectWithdrawData);

  // Check balance after reject (should be refunded to 900)
  const wBalAfterReject = await prisma.wallet.findUnique({ where: { userId: registerData.data.user.id } });
  console.log('Balance after Admin rejection (refunded):', wBalAfterReject.currentBalance.toString());
  if (parseFloat(wBalAfterReject.currentBalance.toString()) !== 900) {
    throw new Error('Wallet balance was not refunded properly upon rejection!');
  }

  // 13. Concurrency Lock check: firing two withdrawals simultaneously
  console.log('\n[TEST 13] Concurrency Double-Spend Check: firing two concurrent withdrawals...');
  // Current balance: 900. Limit: $3000.
  // We fire two withdrawals of 500 USDT simultaneously. Total requested: 1000 (which exceeds balance 900).
  // Only one withdrawal must succeed; the other must throw an Insufficient Balance error.
  const otpCon1 = generateTOTP(secretFromUrl);
  const otpCon2 = generateTOTP(secretFromUrl);

  const p1 = fetch(`${BASE_URL}/withdraw/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      amount: '500.00000000',
      walletAddress: 'TYpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M',
      totpCode: otpCon1,
    }),
  }).then((r) => r.json());

  const p2 = fetch(`${BASE_URL}/withdraw/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: userCookies,
    },
    body: JSON.stringify({
      amount: '500.00000000',
      walletAddress: 'TYpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M',
      totpCode: otpCon2,
    }),
  }).then((r) => r.json());

  const results = await Promise.all([p1, p2]);
  console.log('Concurrent Requests Output:', results);

  const successRequest = results.find((r) => r.success);
  const failedRequest = results.find((r) => !r.success);

  if (successRequest && failedRequest) {
    console.log('✅ Concurrency check passed! One transaction succeeded, one failed.');
    console.log('Failed request error details:', failedRequest);
  } else {
    throw new Error('Concurrency check failed! Either both succeeded (double-spend) or both failed!');
  }

  // Clean up test user to keep DB tidy
  console.log('\n[CLEANUP] Deleting test records...');
  await prisma.transaction.deleteMany({ where: { userId: registerData.data.user.id } });
  await prisma.withdrawal.deleteMany({ where: { userId: registerData.data.user.id } });
  await prisma.deposit.deleteMany({ where: { userId: registerData.data.user.id } });
  await prisma.wallet.deleteMany({ where: { userId: registerData.data.user.id } });
  await prisma.user.delete({ where: { id: registerData.data.user.id } });

  console.log('\n🏆 ALL SMOKE TESTS PASSED SUCCESSFULLY! The core financial engine runs, rejects, and locks correctly.');
  process.exit(0);
}

runTests().catch((e) => {
  console.error('\n❌ SMOKE TEST FAILED WITH EXCEPTION:', e);
  process.exit(1);
});
