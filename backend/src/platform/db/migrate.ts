import { fileURLToPath } from 'node:url';

import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Pool, PoolClient } from 'pg';

import { closePool, getPool } from './pool.js';

/**
 * Stable, documented advisory-lock key for Mavuno migrations.
 * Session-scoped: it is released when the migration connection closes.
 */
export const MIGRATION_LOCK_KEY = '741852963001';

/**
 * Runs `work` while holding the migration advisory lock on the SAME client.
 * The lock is useless if it is held by a different session than the work.
 */
export async function withMigrationLock<T>(
  pool: Pool,
  work: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  let locked = false;
  let destroyConnection = false;

  try {
    await client.query('SELECT pg_advisory_lock($1::bigint)', [
      MIGRATION_LOCK_KEY,
    ]);
    locked = true;
    return await work(client);
  } finally {
    if (locked) {
      try {
        await client.query('SELECT pg_advisory_unlock($1::bigint)', [
          MIGRATION_LOCK_KEY,
        ]);
      } catch {
        // A session that may still hold the lock must not return to the pool.
        destroyConnection = true;
      }
    }
    client.release(destroyConnection);
  }
}

export interface RunMigrationsOptions {
  migrationsSchema?: string;
}

/**
 * Applies Drizzle SQL migrations. Forward-only in production.
 * Never call this at application startup: migrations are a deployment step.
 */
export async function runMigrations(
  pool: Pool,
  migrationsFolder: string,
  options: RunMigrationsOptions = {}
): Promise<void> {
  await withMigrationLock(pool, async (client) => {
    const migrationDb = drizzle(client);
    await migrate(migrationDb, {
      migrationsFolder,
      ...(options.migrationsSchema
        ? { migrationsSchema: options.migrationsSchema }
        : {}),
    });
  });
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isEntrypoint) {
  const folder =
    process.env.MIGRATIONS_DIR ??
    fileURLToPath(new URL('../../../drizzle', import.meta.url));
  const migrationsSchema = process.env.MIGRATIONS_SCHEMA;

  const pool = getPool();

  try {
    await runMigrations(
      pool,
      folder,
      migrationsSchema ? { migrationsSchema } : {}
    );
    console.log('Migrations applied.');
  } finally {
    await closePool();
  }
}
