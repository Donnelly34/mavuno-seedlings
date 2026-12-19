import type { Pool } from 'pg';

export interface DestructiveGuardInput {
  allowFlag: string | undefined;
  runId: string | undefined;
  expectedDatabase: string | undefined;
  expectedRole: string | undefined;
  actualDatabase: string;
  actualRole: string;
  markerRunId: string | null;
}

export type DestructiveGuardResult =
  | { allowed: true }
  | { allowed: false; reason: string };

/**
 * Fails closed. A database name containing "test" is never sufficient:
 * the caller must opt in, target the expected database and role, and match
 * the run ID recorded in the environment marker table.
 */
export function evaluateDestructiveGuard(
  input: DestructiveGuardInput
): DestructiveGuardResult {
  if (input.allowFlag !== '1') {
    return { allowed: false, reason: 'ALLOW_DESTRUCTIVE_TEST_DB is not 1' };
  }
  if (!input.runId) {
    return { allowed: false, reason: 'TEST_RUN_ID is not set' };
  }
  if (!input.expectedDatabase || input.actualDatabase !== input.expectedDatabase) {
    return {
      allowed: false,
      reason: `database mismatch (expected ${input.expectedDatabase ?? 'unset'}, got ${input.actualDatabase})`,
    };
  }
  if (!input.expectedRole || input.actualRole !== input.expectedRole) {
    return {
      allowed: false,
      reason: `role mismatch (expected ${input.expectedRole ?? 'unset'}, got ${input.actualRole})`,
    };
  }
  if (input.markerRunId !== input.runId) {
    return {
      allowed: false,
      reason: 'environment marker does not match TEST_RUN_ID',
    };
  }
  return { allowed: true };
}

/**
 * Verifies the live database before destructive DDL. The marker table is
 * provisioned only in a disposable test database.
 */
export async function requireDestructiveTestDatabase(
  pool: Pool
): Promise<{ runId: string }> {
  const identity = await pool.query<{ database: string; role: string }>(
    'SELECT current_database() AS database, current_user AS role'
  );

  const marker = await pool.query<{ run_id: string }>(
    'SELECT run_id::text AS run_id FROM mavuno_test_environment ORDER BY created_at DESC LIMIT 1'
  );

  const result = evaluateDestructiveGuard({
    allowFlag: process.env.ALLOW_DESTRUCTIVE_TEST_DB,
    runId: process.env.TEST_RUN_ID,
    expectedDatabase: process.env.TEST_DATABASE_NAME,
    expectedRole: process.env.TEST_DATABASE_ROLE,
    actualDatabase: identity.rows[0]?.database ?? '',
    actualRole: identity.rows[0]?.role ?? '',
    markerRunId: marker.rows[0]?.run_id ?? null,
  });

  if (!result.allowed) {
    throw new Error(`Destructive test refused: ${result.reason}`);
  }

  return { runId: process.env.TEST_RUN_ID as string };
}
