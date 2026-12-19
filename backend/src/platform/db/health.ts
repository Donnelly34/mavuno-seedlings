import { getPool } from './pool.js';

/** Readiness probe: a trivial round-trip to PostgreSQL. */
export async function checkDatabase(): Promise<boolean> {
  const result = await getPool().query('SELECT 1 AS ok');
  return result.rowCount === 1;
}
