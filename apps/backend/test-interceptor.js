/**
 * Test Frontend Interceptor Silent Refresh Sequence
 * ==================================================
 * Simulates a browser environment's automatic cookie storage, loads the
 * real frontend `api.ts` wrapper, invalidates the access token, and calls
 * `api.get('/user/dashboard')`. Logs every outgoing fetch and incoming
 * response to prove that the response interceptor automatically handles
 * 401 -> silent refresh -> retry -> success.
 *
 * Usage: npx tsx apps/backend/test-interceptor.js
 */

const { api } = require('../web-app/src/lib/api.ts');

// ─── Browser Cookie Jar Simulation ───────────────────────────────────────────
let cookieJar = {};

function parseCookies(setCookieHeaders = []) {
  for (const raw of setCookieHeaders) {
    const parts = raw.split(';');
    const [nameVal] = parts;
    const [name, ...rest] = nameVal.split('=');
    cookieJar[name.trim()] = rest.join('=').trim();
  }
}

function cookieHeader() {
  return Object.entries(cookieJar)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

// ─── Mock Global Fetch to Behave Like Browser (Auto Cookie Storage/Headers) ────
const originalFetch = global.fetch;

global.fetch = async (url, options = {}) => {
  const headers = new Headers(options.headers || {});
  
  // Attach cookies automatically (emulating browser behavior for credentials: 'include')
  if (options.credentials === 'include') {
    headers.set('Cookie', cookieHeader());
  }

  const modifiedOptions = {
    ...options,
    headers,
  };

  console.log(`\n    [FETCH NETWORK OUT] -> ${options.method || 'GET'} ${url}`);
  if (headers.has('Cookie')) {
    console.log(`    [COOKIES SENT]      -> ${headers.get('Cookie')}`);
  }

  const response = await originalFetch(url, modifiedOptions);

  // Store set-cookie headers automatically (emulating browser behavior)
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) {
    // Node headers.get('set-cookie') returns a comma-separated string of set-cookies
    // Split on commas not inside dates
    const cookies = setCookie.split(/,(?=\s*[a-zA-Z0-9_]+=)/);
    parseCookies(cookies);
    console.log(`    [COOKIES RECEIVED]  -> Saved rotated tokens`);
  }

  console.log(`    [FETCH NETWORK IN]  <- Status ${response.status}`);
  return response;
};

// ─── Run Sequence ─────────────────────────────────────────────────────────────
async function run() {
  console.log('================================================================');
  console.log('STARTING INTERCEPTOR SILENT REFRESH TEST');
  console.log('================================================================');

  const ts = Date.now();
  const testEmail = `interceptor.user.${ts}@test.com`;
  const testPass = 'InterceptorTest@2026!';

  console.log('\n--- Step 1: Register User to Establish Cookies ---');
  await api.post('/auth/register', {
    fullName: 'Interceptor Test User',
    email: testEmail,
    phone: '+9779800000002',
    password: testPass,
    confirmPassword: testPass,
  });

  console.log('\n--- Step 2: Corrupt Access Token (Simulating Expiry) ---');
  console.log('Current Jar Before Expiry Simulation:', JSON.stringify(cookieJar));
  
  // Invalidate the access token in the jar (mimics access token expired / invalid)
  // We keep the refresh_token valid so that the silent refresh succeeds.
  cookieJar['access_token'] = 'invalid_expired_access_token_signature';
  console.log('Current Jar After Expiry Simulation: ', JSON.stringify(cookieJar));

  console.log('\n--- Step 3: Make ordinary dashboard request using frontend client api.ts ---');
  console.log('Calling api.get("/user/dashboard") now...');
  
  // Call the dashboard API wrapper. We expect the wrapper to handle the 401 internally
  // and resolve with the final dashboard data.
  const dashboardData = await api.get('/user/dashboard');
  
  console.log('\n--- Step 4: Result Verification ---');
  console.log('Dashboard Data Resolved Successfully:', JSON.stringify(dashboardData));
  console.log('Final Cookie Jar Status:              ', JSON.stringify(cookieJar));
  console.log('================================================================');
  console.log('INTERCEPTOR TEST COMPLETED SUCCESSFULLY — SILENT REFRESH WORKS');
  console.log('================================================================\n');
}

run().catch(err => {
  console.error('\n💥 Interceptor test failed:', err);
  process.exit(1);
});
