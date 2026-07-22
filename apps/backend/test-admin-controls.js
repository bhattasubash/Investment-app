module.paths.push('c:/Users/SUBASH/Desktop/dev/apps/backend/node_modules');
module.paths.push('c:/Users/SUBASH/Desktop/dev/node_modules');

const assert = require('assert');

const BASE_URL = 'http://localhost:4000/api';
let adminCookie = '';
let userCookie = '';

// Helper: HTTP request wrapper
async function apiCall(method, path, body = null, cookie = '') {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) {
    headers['Cookie'] = cookie;
  }

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  
  // Extract set-cookie
  const setCookie = res.headers.get('set-cookie');
  let newCookie = cookie;
  if (setCookie) {
    const access = setCookie.match(/((?:admin_)?access_token)=([^;]+)/);
    const refresh = setCookie.match(/refresh_token=([^;]+)/);
    let parts = [];
    if (access) parts.push(`${access[1]}=${access[2]}`);
    if (refresh) parts.push(`refresh_token=${refresh[1]}`);
    if (parts.length > 0) newCookie = parts.join('; ');
  }

  let data = null;
  try {
    data = await res.json();
  } catch (err) {
    // text
  }

  return { status: res.status, data, cookie: newCookie };
}

async function main() {
  try {
    console.log("============================================================");
    console.log("  ADMIN CONTROLS & EMAIL DISPATCH INTEGRATION TESTS");
    console.log("============================================================");

    // 1. Admin login
    console.log("Step 1: Administrative Login...");
    const adminLoginRes = await apiCall('POST', '/admin/auth/login', {
      email: 'admin@investment-platform.com',
      password: 'SuperSecureAdminPassword123!'
    });
    assert.strictEqual(adminLoginRes.status, 201);
    assert.strictEqual(adminLoginRes.data.success, true);
    adminCookie = adminLoginRes.cookie;
    console.log("✅ Admin Login Success!");

    // Create a temporary user to test controls
    console.log("\nStep 2: Creating temporary test user...");
    const userEmail = `mismatch2026+test_admin_ctrl_${Date.now()}@gmail.com`;
    const registerRes = await apiCall('POST', '/auth/register', {
      fullName: 'Test Admin Controls User',
      email: userEmail,
      phone: '+15550199123',
      password: 'password123',
    });
    assert.strictEqual(registerRes.status, 201);
    const tempUserId = registerRes.data.data.user.id;
    userCookie = registerRes.cookie;
    console.log(`✅ Temporary user created: id=${tempUserId}, email=${userEmail}`);

    // Verify user can access profile
    console.log("\nStep 3: Accessing user profile (Verifying session active)...");
    const profileRes = await apiCall('GET', '/user/profile', null, userCookie);
    assert.strictEqual(profileRes.status, 200);
    console.log("✅ User profile accessed successfully.");

    // Force Logout user from Admin API
    console.log("\nStep 4: Admin invokes Force Logout on user...");
    const logoutRes = await apiCall('POST', `/admin/users/${tempUserId}/force-logout`, null, adminCookie);
    assert.strictEqual(logoutRes.status, 201);
    assert.strictEqual(logoutRes.data.success, true);
    console.log("✅ Admin Force Logout returned success response.");

    // Check user is evicted (profile call should now return 401 Unauthorized)
    console.log("\nStep 5: Testing user request with evicted session...");
    const profileEvictedRes = await apiCall('GET', '/user/profile', null, userCookie);
    assert.strictEqual(profileEvictedRes.status, 401);
    console.log("✅ Session eviction confirmed: API returned 401 Unauthorized!");

    // Login user again
    console.log("\nStep 6: Logging in user to test Password Reset control...");
    const loginRes = await apiCall('POST', '/auth/login', {
      email: userEmail,
      password: 'password123'
    });
    assert.strictEqual(loginRes.status, 201);
    userCookie = loginRes.cookie;
    console.log("✅ User logged in again successfully.");

    // Reset password via Admin API
    console.log("\nStep 7: Admin resets user password to 'newpassword123'...");
    const resetRes = await apiCall('PUT', `/admin/users/${tempUserId}/reset-password`, { password: 'newpassword123' }, adminCookie);
    assert.strictEqual(resetRes.status, 200);
    assert.strictEqual(resetRes.data.success, true);
    console.log("✅ Admin password reset call returned success response.");

    // Test that old session is evicted
    console.log("\nStep 8: Testing user session after password reset...");
    const profileAfterResetRes = await apiCall('GET', '/user/profile', null, userCookie);
    assert.strictEqual(profileAfterResetRes.status, 401);
    console.log("✅ Session eviction after password reset confirmed: API returned 401 Unauthorized!");

    // Try logging in user with new password
    console.log("\nStep 9: Logging in user with new password...");
    const loginNewRes = await apiCall('POST', '/auth/login', {
      email: userEmail,
      password: 'newpassword123'
    });
    assert.strictEqual(loginNewRes.status, 201);
    console.log("✅ User successfully logged in with new password!");

    // Trigger forgot password to check SMTP dispatch
    console.log("\nStep 10: Triggering Forgot Password SMTP Email dispatch...");
    const forgotRes = await apiCall('POST', '/auth/forgot-password', { email: userEmail });
    assert.strictEqual(forgotRes.status, 201);
    console.log("✅ Forgot Password request processed. SMTP email should be sent to: " + userEmail);

    console.log("\n============================================================");
    console.log("  ALL ADMIN CONTROLS AND SMTP INTEGRATION TESTS PASSED!");
    console.log("============================================================");
  } catch (err) {
    console.error("❌ Test Failed:", err);
    process.exit(1);
  }
}

main();
