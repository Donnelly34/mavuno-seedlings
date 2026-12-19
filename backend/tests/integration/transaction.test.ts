import test from 'node:test';
import assert from 'node:assert/strict';
import { sql } from 'drizzle-orm';

import { resetEnvCache } from '../../src/config/env.js';
import { createDatabase } from '../../src/platform/db/client.js';
import { closePool, getPool } from '../../src/platform/db/pool.js';
import { withTransaction } from '../../src/platform/db/transaction.js';

const testUrl = process.env.TEST_DATABASE_URL;

test('each retry is a distinct transaction and failed attempts roll back', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  resetEnvCache();

  const pool = getPool();
  const db = createDatabase();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS retry_probe (
      attempt integer NOT NULL,
      txid text NOT NULL
    )
  `);

  t.after(async () => {
    await pool.query('DROP TABLE IF EXISTS retry_probe');
    await closePool();
  });

  const txids: string[] = [];
  let attempt = 0;

  await withTransaction(
    db,
    async (tx) => {
      attempt += 1;
      const result = await tx.execute(
        sql`SELECT pg_current_xact_id()::text AS txid`
      );
      const txid = String(result.rows[0]?.txid ?? '');
      txids.push(txid);

      await tx.execute(
        sql`INSERT INTO retry_probe (attempt, txid) VALUES (${attempt}, ${txid})`
      );

      if (attempt < 3) {
        throw Object.assign(new Error('serialization failure'), {
          code: '40001',
        });
      }
    },
    { baseDelayMs: 1, maxDelayMs: 2 }
  );

  assert.equal(attempt, 3);
  assert.equal(new Set(txids).size, 3, 'each attempt used a new transaction');

  const rows = await pool.query<{ attempt: number }>(
    'SELECT attempt FROM retry_probe ORDER BY attempt'
  );
  assert.deepEqual(rows.rows, [{ attempt: 3 }]);
});

test('a non-retryable database error is not retried', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  resetEnvCache();

  const db = createDatabase();

  t.after(async () => {
    await closePool();
  });

  let attempts = 0;

  await assert.rejects(
    withTransaction(db, async () => {
      attempts += 1;
      throw Object.assign(new Error('unique violation'), { code: '23505' });
    }),
    /unique violation/
  );

  assert.equal(attempts, 1);
});
