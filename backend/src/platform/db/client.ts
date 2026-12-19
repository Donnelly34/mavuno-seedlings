import { drizzle } from 'drizzle-orm/node-postgres';

import * as schema from '../../db/schema.js';
import { getPool } from './pool.js';

/**
 * Drizzle is only a query layer over the shared pg pool.
 * No module may import this file directly; modules depend on their own
 * repository interfaces, whose PostgreSQL implementations live in
 * `modules/<module>/infrastructure`.
 */
export function createDatabase() {
  return drizzle(getPool(), { schema });
}

export type Database = ReturnType<typeof createDatabase>;
