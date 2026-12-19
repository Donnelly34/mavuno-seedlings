import test from 'node:test';
import assert from 'node:assert/strict';

import { checkDatabase } from '../../src/platform/db/health.js';
import { closePool } from '../../src/platform/db/pool.js';
import { resetEnvCache } from '../../src/config/env.js';

const testUrl = process.env.TEST_DATABASE_URL;

test('connects to a real PostgreSQL database', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  resetEnvCache();

  t.after(async () => {
    await closePool();
  });

  assert.equal(await checkDatabase(), true);
});
