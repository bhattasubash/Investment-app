/**
 * Automated Verification Tests for Fraud Prevention & Withdrawal Controls
 * ======================================================================
 * Runs sequential HTTP E2E tests against the live localhost:4000 backend.
 * Uses the Prisma client directly to perform database state manipulations
 * (for simulating eligibility changes and checking actual DB entries).
 *
 * Run: npx tsx apps/backend/verification-tests.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const assert = require('assert');

const BASE_URL = 'http://localhost:4000/api';
let cookieJar = {};

// Helper: HTTP request wrapper that preserves cookies
async function apiCall(method, path, body = null) {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json' };
  
  if (cookieJar['access_token']) {
    headers['Cookie'] = `access_token=${cookieJar['access_token']}; refresh_token=${cookieJar['refresh_token'] || ''}`;
  }

  const options = {
    method,
    headers,
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  
  // Save cookies
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) {
    const cookies = setCookie.split(/,(?=\s*[a-zA-Z0-9_]+=)/);
    for (const raw of cookies) {
      const parts = raw.split(';');
      const [nameVal] = parts;
      const [name, ...rest] = nameVal.split('=');
      cookieJar[name.trim()] = rest.join('=').trim();
    }
  }

  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch (e) {}

  return { status: res.status, body: json };
}

// Logger helpers
function section(title) {
  console.log(`\n============================================================`);
  console.log(`  ${title.toUpperCase()}`);
  console.log(`============================================================`);
}

// Custom assert helper that prints response body on failure
function assertStatus(res, expectedStatus, stepName) {
  if (res.status !== expectedStatus) {
    console.error(`  ❌ [FAIL] ${stepName}: Expected status ${expectedStatus}, but got ${res.status}`);
    console.error('  Response Body:', JSON.stringify(res.body, null, 2));
    process.exit(1);
  }
}

function fail(name, error) {
  console.error(`  ❌ [FAIL] ${name}`);
  if (error) console.error(error);
  process.exit(1);
}

function pass(name, message = '') {
  console.log(`  ✅ [PASS] ${name}: ${message}`);
}

async function run() {
  const ts = Date.now();
  const testEmail = `fraud.user.${ts}@test.com`;
  const testPass = 'FraudTest@2026!';
  const adminEmail = 'admin@investment-platform.com';
  const adminPass = 'SuperSecureAdminPassword123!';

  let userId;
  let depositId;
  let withdrawalId;
  let adminCookies;
  let userCookies;

  // DB CLEANUP: Remove any existing fraud test data from DB
  try {
    await prisma.transaction.deleteMany({
      where: { user: { email: { startsWith: 'fraud.user.' } } }
    });
    await prisma.withdrawal.deleteMany({
      where: { user: { email: { startsWith: 'fraud.user.' } } }
    });
    // Also delete any deposit with the test TXID to prevent ERR_DEP_DUPLICATE
    const testTxid = `e2e0000000000000000000000000000000000000000000000000000000000500`;
    await prisma.deposit.deleteMany({
      where: { txid: testTxid }
    });
    await prisma.deposit.deleteMany({
      where: { user: { email: { startsWith: 'fraud.user.' } } }
    });
    await prisma.user.deleteMany({
      where: { email: { startsWith: 'fraud.user.' } }
    });
  } catch (e) {
    console.warn('Warning during database cleanup:', e.message);
  }

  // ─── PART 1: DEPOSIT TESTS ──────────────────────────────────────────────────
  section('Step 1: User Registration & Session');
  try {
    const res = await apiCall('POST', '/auth/register', {
      fullName: 'Fraud Prevention User',
      email: testEmail,
      phone: '+9779800000009',
      password: testPass,
      confirmPassword: testPass,
    });
    assertStatus(res, 201, 'User Registration');
    userId = res.body.data.user.id;
    userCookies = { ...cookieJar };
    pass('Registration', `userId=${userId}`);
  } catch (e) { fail('Registration', e); }

  section('Step 2: Invalid TXID Format Validation');
  try {
    const res = await apiCall('POST', '/deposit/request', {
      amount: '500.00',
      txid: 'invalid_short_hash',
      transactionReference: 'E2E-TEST'
    });
    assertStatus(res, 400, 'Invalid TXID Format Validation');
    assert.strictEqual(res.body.success, false);
    pass('Invalid TXID format rejected', `Error payload message: "${JSON.stringify(res.body.message)}"`);
  } catch (e) { fail('Invalid TXID format validation', e); }

  section('Step 3: Submit Valid TXID + Amount Overriding Check');
  try {
    cookieJar = { ...userCookies };
    // Submitting with amount="100.00" but the mock TXID ends in "500" representing 500 USDT on-chain
    const testTxid = `e2e0000000000000000000000000000000000000000000000000000000000500`;
    const res = await apiCall('POST', '/deposit/request', {
      amount: '100.00',
      txid: testTxid,
      transactionReference: `Ref-${ts}`
    });

    assertStatus(res, 201, 'Submit Valid Deposit');
    depositId = res.body.data.id;
    
    // Check if the amount saved in database is 500.00 (override), NOT the user-submitted 100.00
    const dbDeposit = await prisma.deposit.findUnique({ where: { id: depositId } });
    assert.strictEqual(dbDeposit.amount.toString(), '500', 'Amount overridden by verified on-chain value');
    
    pass('Amount overridden successfully', `User input = 100.00 USDT ➡ Credited = 500.00 USDT`);
  } catch (e) { fail('Valid deposit submission', e); }

  section('Step 4: Reject Duplicate TXID Replay Attack');
  try {
    cookieJar = { ...userCookies };
    const testTxid = `e2e0000000000000000000000000000000000000000000000000000000000500`;
    const res = await apiCall('POST', '/deposit/request', {
      amount: '500.00',
      txid: testTxid,
      transactionReference: `Ref-Dup-${ts}`
    });

    assertStatus(res, 400, 'Duplicate TXID Replay Attack');
    const errCode = res.body.errorCode;
    assert.strictEqual(errCode, 'ERR_DEP_DUPLICATE');
    pass('Duplicate TXID rejected', `Error payload code: "${errCode}"`);
  } catch (e) { fail('Duplicate TXID check', e); }

  section('Step 5: Admin Approves Deposit');
  try {
    cookieJar = {};
    const loginRes = await apiCall('POST', '/admin/auth/login', {
      email: adminEmail,
      password: adminPass,
    });
    assertStatus(loginRes, 201, 'Admin Login');
    adminCookies = { ...cookieJar };

    const approveRes = await apiCall('PUT', `/admin/deposits/${depositId}/approve`);
    assertStatus(approveRes, 200, 'Admin Deposit Approval');
    pass('Admin approved deposit', `depositId=${depositId}`);
  } catch (e) { fail('Deposit approval', e); }

  section('Step 6: Confirm Legacy/Null-TXID Approval Prevention');
  try {
    cookieJar = { ...adminCookies };
    
    // Create a legacy deposit in database directly with no txid
    const legacyDeposit = await prisma.deposit.create({
      data: {
        userId,
        amount: '200.00',
        txid: null,
        status: 'PENDING'
      }
    });

    const approveRes = await apiCall('PUT', `/admin/deposits/${legacyDeposit.id}/approve`);
    assertStatus(approveRes, 400, 'Legacy/Null-TXID Approval Prevention');
    assert.strictEqual(approveRes.body.errorCode, 'ERR_DEP_MISSING_TXID');
    
    pass('Legacy null-TXID approval blocked', approveRes.body.message);
  } catch (e) { fail('Null-TXID check', e); }


  // ─── PART 2: WITHDRAWAL TESTS ──────────────────────────────────────────────
  section('Step 7: Configure Lock Period to 100 Days Ago');
  try {
    // Set first deposit date to 100 days ago to bypass lock checks
    await prisma.deposit.updateMany({
      where: { userId },
      data: { approvalDate: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000) }
    });
    
    cookieJar = { ...userCookies };
    const eligRes = await apiCall('GET', '/withdraw/eligibility');
    assertStatus(eligRes, 200, 'Check Withdrawal Eligibility');
    assert.strictEqual(eligRes.body.data.eligible, true, 'User is now eligible');
    pass('Eligibility lock bypassed', `eligible=${eligRes.body.data.eligible}`);
  } catch (e) { fail('Configure lock period', e); }

  section('Step 8: Submit First Withdrawal Request & Address Lock Check');
  try {
    cookieJar = { ...userCookies };
    const res = await apiCall('POST', '/withdraw/request', {
      amount: '100.00',
      walletAddress: 'TXpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M'
    });

    assertStatus(res, 201, 'Submit First Withdrawal');
    withdrawalId = res.body.data.id;

    // Verify fees were computed properly (12% of 100 = 12 fee, 88 net)
    assert.strictEqual(parseFloat(res.body.data.processingFee), 12);
    assert.strictEqual(parseFloat(res.body.data.netAmount), 88);
    assert.strictEqual(res.body.data.walletAddress, 'TXpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M');

    pass('First withdrawal request submitted', `payoutAddress=${res.body.data.walletAddress} netAmount=${res.body.data.netAmount} fee=${res.body.data.processingFee}`);
  } catch (e) { fail('Submit first withdrawal', e); }

  section('Step 9: Block Concurrent Pending Withdrawal Requests');
  try {
    cookieJar = { ...userCookies };
    const res = await apiCall('POST', '/withdraw/request', {
      amount: '50.00',
      walletAddress: 'TY2yY93P64R3uG869B3K64R3uG869B3K4R'
    });

    assertStatus(res, 400, 'Submit Concurrent Withdrawal');
    assert.strictEqual(res.body.errorCode, 'ERR_WITH_DUPLICATE');
    pass('Concurrent withdrawal blocked', res.body.message);
  } catch (e) { fail('Block concurrent pending requests', e); }

  section('Step 10: Approval-Time Re-validation (Exceed Daily Limit)');
  try {
    cookieJar = { ...adminCookies };
    
    // We will simulate that the daily approved withdrawals for this user
    // already total $2,950 today. This leaves only $50 of limit.
    // Our pending withdrawal is $100. So approving it would hit $3,050, exceeding the $3K limit!
    const mockApprovedToday = await prisma.withdrawal.create({
      data: {
        userId,
        requestedAmount: '2950.00',
        processingFee: '354.00',
        netAmount: '2596.00',
        walletAddress: 'TXpA6k4t4n8k1Z5n2M1p8k4t4n8k1Z5n2M',
        status: 'APPROVED',
        approvalDate: new Date(),
        approvedBy: '73dfe33e-3357-4735-8b83-fe6d6c10a6ef'
      }
    });

    const approveRes = await apiCall('PUT', `/admin/withdrawals/${withdrawalId}/approve`);
    assertStatus(approveRes, 400, 'Exceed Daily Limit Re-validation');
    assert.strictEqual(approveRes.body.errorCode, 'ERR_WITH_DAILY_LIMIT');
    
    pass('Approval-time limit re-validation blocked approval', approveRes.body.message);

    // Clean up mock withdrawal
    await prisma.withdrawal.delete({ where: { id: mockApprovedToday.id } });
  } catch (e) { fail('Approval-time limit re-validation', e); }

  console.log('\n============================================================');
  console.log('  ALL FRAUD PREVENTION VERIFICATION TESTS PASSED');
  console.log('============================================================\n');
}

run().catch(err => {
  console.error('💥 Test execution failed:', err);
  process.exit(1);
});
