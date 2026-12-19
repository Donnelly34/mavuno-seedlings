import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { resetEnvCache } from '../../src/config/env.js';
import { runMigrations } from '../../src/platform/db/migrate.js';
import { closePool, getPool } from '../../src/platform/db/pool.js';
import { requireDestructiveTestDatabase } from '../helpers/test-database.js';

const testUrl = process.env.TEST_DATABASE_URL;

test('the migration runner applies a migration exactly once', async (t) => {
  if (!testUrl) {
    t.skip('TEST_DATABASE_URL is not set');
    return;
  }

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = testUrl;
  resetEnvCache();

  const pool = getPool();
  let schema: string | null = null;

  t.after(async () => {
    if (schema) {
      await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    }
    await pool.query('DROP TABLE IF EXISTS migration_probe');
    await closePool();
  });

  // Fails closed unless the live database matches the run marker, role,
  // database name and explicit opt-in.
  const { runId } = await requireDestructiveTestDatabase(pool);
  schema = `test_migrations_${runId.replaceAll('-', '')}`;

  await pool.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);

  const folder = fileURLToPath(
    new URL('../fixtures/migrations', import.meta.url)
  );

  await runMigrations(pool, folder, { migrationsSchema: schema });
  await runMigrations(pool, folder, { migrationsSchema: schema });

  const result = await pool.query(
    `SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'migration_probe'`
  );

  assert.equal(result.rowCount, 1);
});
