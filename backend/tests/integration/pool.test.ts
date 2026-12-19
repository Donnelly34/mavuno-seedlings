import test from 'node:test';
import assert from 'node:assert/strict';

import { resetEnvCache } from '../../src/config/env.js';
import {
  closePool,
  getPool,
  setPoolErrorHandler,
} from '../../src/platform/db/pool.js';

const testUrl = process.env.TEST_DATABASE_URL;

test('pool survives idle errors and applies the timeout policy', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  resetEnvCache();

  t.after(async () => {
    setPoolErrorHandler(null);
    await closePool();
  });

  const pool = getPool();

  assert.equal(pool.listenerCount('error'), 1, 'an error listener must exist');

  let captured: Error | null = null;
  setPoolErrorHandler((error) => {
    captured = error;
  });

  // With a listener registered, this must not terminate the process.
  pool.emit('error', new Error('synthetic idle client error'));

  assert.equal((captured as Error | null)?.message, 'synthetic idle client error');

  const settings = await pool.query<{ name: string; setting: string }>(
    `SELECT name, setting FROM pg_settings
      WHERE name IN ('statement_timeout','lock_timeout','idle_in_transaction_session_timeout')`
  );
  const values = Object.fromEntries(
    settings.rows.map((row) => [row.name, row.setting])
  );

  assert.equal(values.statement_timeout, '30000');
  assert.equal(values.lock_timeout, '5000');
  assert.equal(values.idle_in_transaction_session_timeout, '60000');
});
