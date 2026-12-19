import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isRetryableTransactionError,
  retryDatabaseOperation,
} from '../../src/platform/db/transaction.js';

test('recognizes only PostgreSQL transient transaction codes', () => {
  assert.equal(isRetryableTransactionError({ code: '40001' }), true);
  assert.equal(isRetryableTransactionError({ code: '40P01' }), true);
  assert.equal(isRetryableTransactionError({ code: '23505' }), false);
  assert.equal(isRetryableTransactionError(new Error('network')), false);
});

test('retries a serialization failure and then succeeds', async () => {
  let calls = 0;

  const result = await retryDatabaseOperation(
    async () => {
      calls += 1;
      if (calls < 3) {
        throw Object.assign(new Error('serialization failure'), {
          code: '40001',
        });
      }
      return 'ok';
    },
    { baseDelayMs: 1, maxDelayMs: 2 }
  );

  assert.equal(result, 'ok');
  assert.equal(calls, 3);
});

test('does not retry non-retryable errors', async () => {
  let calls = 0;

  await assert.rejects(
    retryDatabaseOperation(async () => {
      calls += 1;
      throw Object.assign(new Error('unique violation'), { code: '23505' });
    }),
    /unique violation/
  );

  assert.equal(calls, 1);
});

test('stops after the configured attempt limit', async () => {
  let calls = 0;

  await assert.rejects(
    retryDatabaseOperation(
      async () => {
        calls += 1;
        throw Object.assign(new Error('deadlock'), { code: '40P01' });
      },
      { maxAttempts: 3, baseDelayMs: 1, maxDelayMs: 2 }
    ),
    /deadlock/
  );

  assert.equal(calls, 3);
});
