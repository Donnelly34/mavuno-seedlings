import pg from 'pg';

import { getEnv } from '../../config/env.js';

const { Pool } = pg;

type PoolType = InstanceType<typeof Pool>;

export type PoolErrorHandler = (error: Error) => void;

let pool: PoolType | null = null;
let poolErrorHandler: PoolErrorHandler | null = null;

/**
 * Default handler: make the failure visible without terminating the process.
 * The application wires this to its structured logger in main.ts.
 */
const defaultPoolErrorHandler: PoolErrorHandler = (error) => {
  process.emitWarning(
    `Unexpected PostgreSQL pool error: ${error.message}`,
    'PostgresPoolWarning'
  );
};

/** Wire the pool's idle-client error handler (structured logger in production). */
export function setPoolErrorHandler(handler: PoolErrorHandler | null): void {
  poolErrorHandler = handler;
}

/**
 * Lazily creates the process-wide PostgreSQL pool.
 * Tests set DATABASE_URL (or TEST_DATABASE_URL) before the first call.
 */
export function getPool(): PoolType {
  if (!pool) {
    const env = getEnv();

    pool = new Pool({
      connectionString: env.DATABASE_URL,
      application_name: 'mavuno-backend',
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: env.DB_STATEMENT_TIMEOUT_MS || undefined,
      lock_timeout: env.DB_LOCK_TIMEOUT_MS || undefined,
      idle_in_transaction_session_timeout:
        env.DB_IDLE_IN_TRANSACTION_TIMEOUT_MS || undefined,
      query_timeout: env.DB_QUERY_TIMEOUT_MS || undefined,
    });

    // An idle client error is emitted as an EventEmitter 'error'. Without a
    // listener Node terminates the process, so this handler is mandatory.
    pool.on('error', (error) => {
      (poolErrorHandler ?? defaultPoolErrorHandler)(error);
    });
  }

  return pool;
}

export async function closePool(): Promise<void> {
  if (!pool) return;

  const current = pool;
  pool = null;
  await current.end();
}
