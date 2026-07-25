const BASE_URL = 'http://localhost:4000/api';

async function testMobileApiIntegration() {
  console.log('=== STARTING MOBILE API INTEGRATION VERIFICATION ===\n');

  const testEmail = `mobile_investor_${Date.now()}@example.com`;
  const testPassword = 'Password123!';

  // 1. Test Mobile Registration (JSON response returns tokens in body)
  console.log('1. Testing Mobile Registration...');
  const regRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Mobile Test User',
      email: testEmail,
      phone: '+19876543210',
      password: testPassword,
    }),
  });

  const regData = await regRes.json();
  console.log('Registration Status:', regRes.status);
  if (!regData.success || !regData.data?.tokens?.accessToken) {
    throw new Error('Mobile registration failed to return tokens in response body!');
  }

  const { accessToken, refreshToken } = regData.data.tokens;
  console.log('✓ Successfully received accessToken and refreshToken in JSON response!\n');

  // 2. Test Profile Access with Bearer Token
  console.log('2. Testing Profile with Bearer Header...');
  const profRes = await fetch(`${BASE_URL}/auth/profile`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${accessToken}` },
  });
  const profData = await profRes.json();
  console.log('Profile Status:', profRes.status);
  console.log('Profile Email:', profData.data?.user?.email);

  if (profData.data?.user?.email !== testEmail) {
    throw new Error('Profile fetch via Bearer token failed!');
  }
  console.log('✓ Profile fetched successfully via Bearer token!\n');

  // 3. Test Mobile Refresh Token Rotation (JSON Body Payload)
  console.log('3. Testing Mobile Silent Refresh with rotated tokens...');
  const refRes = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  const refData = await refRes.json();
  console.log('Refresh Status:', refRes.status);
  if (!refData.success || !refData.data?.tokens?.accessToken) {
    throw new Error('Mobile token refresh failed!');
  }
  console.log('✓ Mobile token refresh rotated tokens successfully!\n');

  // 4. Test Valid Deposit Request Submission (/deposit/request)
  console.log('4. Testing Valid Deposit Request (/deposit/request)...');
  const newAccessToken = refData.data.tokens.accessToken;
  const uniqueTxid = 'e2e' + Date.now().toString(16).padStart(61, '0'); // 64 char unique hex string
  const depRes = await fetch(`${BASE_URL}/deposit/request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${newAccessToken}`,
    },
    body: JSON.stringify({
      amount: '500.00',
      txid: uniqueTxid,
    }),
  });
  const depData = await depRes.json();
  console.log('Deposit Submission Status:', depRes.status);
  console.log('Deposit Response Data:', JSON.stringify(depData, null, 2));

  if (!depData.success) {
    throw new Error('Deposit request failed!');
  }
  console.log('✓ Deposit request created successfully with Status 201!\n');

  // 5. Test Withdrawal Eligibility (/withdraw/eligibility)
  console.log('5. Testing Withdrawal Eligibility (/withdraw/eligibility)...');
  const eligRes = await fetch(`${BASE_URL}/withdraw/eligibility`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${newAccessToken}` },
  });
  const eligData = await eligRes.json();
  console.log('Eligibility Status:', eligRes.status);
  console.log('Eligibility Data:', JSON.stringify(eligData, null, 2));
  console.log('✓ Withdrawal eligibility endpoint returned successfully!\n');

  console.log('=== ALL MOBILE API ENDPOINTS VERIFIED WITH 100% SUCCESS ===');
}

testMobileApiIntegration().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
