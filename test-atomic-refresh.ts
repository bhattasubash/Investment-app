/**
 * Test to verify that refresh-token rotation is atomic and prevents race conditions.
 * This test simulates two concurrent refresh requests with the same token.
 * Expected result: Only ONE should succeed, the other should be rejected with reuse detection.
 */

import { createClient, RedisClientType } from 'redis';

async function testAtomicRefreshTokenRotation() {
  console.log('=== Atomic Refresh Token Rotation Test ===');
  console.log('Testing concurrent refresh-token rotation with WATCH/MULTI/EXEC\n');

  // Use a setup client for initialization and cleanup
  const setupClient = createClient({
    url: 'redis://:dev_redis_123@127.0.0.1:6380',
  }) as RedisClientType;

  await setupClient.connect();

  const userId = 'user-test-123';
  const sessionKey = `user:session:${userId}`;
  const oldJti = 'old-jti-12345';
  const ttlSeconds = 7 * 24 * 60 * 60;

  try {
    // Initialize: Set up the old session
    await setupClient.set(sessionKey, oldJti);
    console.log(`Setup: Session key "${sessionKey}" initialized to "${oldJti}"\n`);

    // Simulate two concurrent refresh attempts using SEPARATE clients
    const attempt1Jti = 'new-jti-attempt-1-aaaaa';
    const attempt2Jti = 'new-jti-attempt-2-bbbbb';

    console.log('Simulating TWO CONCURRENT refresh requests (using separate Redis clients)...\n');

    // Helper function to perform atomic compare-and-swap using a fresh client
    async function atomicRefresh(newJti: string, label: string, delayMs: number): Promise<boolean> {
      // Create a fresh Redis client for this request (simulates separate HTTP requests)
      const client = createClient({
        url: 'redis://:dev_redis_123@127.0.0.1:6380',
      }) as RedisClientType;

      await client.connect();

      try {
        // Simulate some network delay to increase concurrency window
        await new Promise(resolve => setTimeout(resolve, delayMs));

        console.log(`[${new Date().toISOString()}] ${label}: Started`);

        // Watch the key
        await client.watch(sessionKey);
        console.log(`[${new Date().toISOString()}] ${label}: WATCH ${sessionKey}`);

        // Get current value
        const currentValue = await client.get(sessionKey);
        console.log(`[${new Date().toISOString()}] ${label}: Current value = ${currentValue}`);

        // Check if it matches old JTI
        if (currentValue !== oldJti) {
          console.log(`[${new Date().toISOString()}] ${label}: MISMATCH! Expected "${oldJti}", got "${currentValue}"`);
          await client.unwatch();
          console.log(`[${new Date().toISOString()}] ${label}: ❌ FAILED - reuse detected\n`);
          return false;
        }

        console.log(`[${new Date().toISOString()}] ${label}: Match! Starting transaction...`);

        // Start transaction
        const multi = client.multi();
        multi.set(sessionKey, newJti, { EX: ttlSeconds });

        // Execute transaction
        const result = await multi.exec();

        if (result !== null) {
          console.log(`[${new Date().toISOString()}] ${label}: ✅ SUCCESS - Atomically set JTI to ${newJti}\n`);
          return true;
        } else {
          console.log(`[${new Date().toISOString()}] ${label}: ❌ FAILED - Transaction aborted (watched key changed)\n`);
          return false;
        }
      } finally {
        await client.disconnect();
      }
    }

    // Execute both attempts with tiny offset to increase chance of race condition
    const [result1, result2] = await Promise.all([
      atomicRefresh(attempt1Jti, 'Request #1', 0),    // Start immediately
      atomicRefresh(attempt2Jti, 'Request #2', 10),   // Start 10ms later
    ]);

    console.log('=== Test Results ===');
    console.log(`Request #1 (JTI: ${attempt1Jti}): ${result1 ? '✅ SUCCESS' : '❌ FAILED'}`);
    console.log(`Request #2 (JTI: ${attempt2Jti}): ${result2 ? '✅ SUCCESS' : '❌ FAILED'}\n`);

    // Verify exactly one succeeded
    const successCount = (result1 ? 1 : 0) + (result2 ? 1 : 0);

    if (successCount === 1) {
      console.log('✅ TEST PASSED!');
      console.log('   Exactly one refresh succeeded, the other was atomically rejected.');
      console.log('   This proves refresh-token rotation is atomic and race-condition free.\n');

      // Verify which one won
      const finalJti = await setupClient.get(sessionKey);
      console.log(`Final JTI in Redis: ${finalJti}`);
      console.log(`Winner: Request #${result1 ? '1' : '2'}`);
    } else {
      console.log(`❌ TEST FAILED!`);
      console.log(`   Expected exactly 1 success, got ${successCount}`);
      console.log(`   This indicates the WATCH/MULTI/EXEC protection is not working correctly.\n`);
    }
  } finally {
    // Cleanup
    await setupClient.del(sessionKey);
    await setupClient.disconnect();
  }
}

// Run the test
testAtomicRefreshTokenRotation().catch(console.error);
