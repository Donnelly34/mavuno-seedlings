import type { Database } from './client.js';

/**
 * Transaction retry foundation.
 *
 * Only PostgreSQL serialization failures (40001) and deadlocks (40P01) are
 * retried. `withTransaction` owns the transaction boundary: every attempt
 * starts a fresh transaction and a failed attempt is rolled back by Drizzle.
 *
 * The callback must contain database work only. External effects (HTTP,
 * email, Daraja) belong after a successful commit, or behind a transactional
 * outbox. A database retry must never repeat an external side effect.
 */
const RETRYABLE_PG_CODES = new Set(['40001', '40P01']);

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

export type Transaction = Parameters<
  Parameters<Database['transaction']>[0]
>[0];

function hasPgCode(error: unknown): error is { code: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code?: unknown }).code === 'string'
  );
}

export function isRetryableTransactionError(error: unknown): boolean {
  return hasPgCode(error) && RETRYABLE_PG_CODES.has(error.code);
}

async function delay(ms: number): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Exponential backoff with full jitter, never below 1 ms. */
export function backoffDelay(
  attempt: number,
  baseDelayMs = 50,
  maxDelayMs = 500
): number {
  const ceiling = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
  return Math.max(1, Math.floor(Math.random() * ceiling));
}

/**
 * Retries a database-only operation. Prefer `withTransaction` so the
 * operation cannot accidentally be retried without a transaction.
 */
export async function retryDatabaseOperation<T>(
  run: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const maxAttempts = options.maxAttempts ?? 3;
  const baseDelayMs = options.baseDelayMs ?? 50;
  const maxDelayMs = options.maxDelayMs ?? 500;

  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (!isRetryableTransactionError(error) || attempt >= maxAttempts) {
        // Preserve the original failure, including its SQLSTATE.
        throw error;
      }
      await delay(backoffDelay(attempt, baseDelayMs, maxDelayMs));
    }
  }
}

/** Runs `work` inside a real transaction, starting a new one per retry. */
export async function withTransaction<T>(
  db: Database,
  work: (tx: Transaction) => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  return retryDatabaseOperation(
    () => db.transaction(async (tx) => work(tx)),
    options
  );
}
