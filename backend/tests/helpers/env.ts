import { resetEnvCache } from '../../src/config/env.js';

export const TEST_DATABASE_URL_FALLBACK =
  'postgres://postgres:postgres@localhost:5432/mavuno_test';

export interface TestEnvOverrides {
  DATABASE_URL?: string;
  CORS_ORIGINS?: string;
  LOG_LEVEL?: string;
}

/** Sets a deterministic test environment and clears the cached config. */
export function setTestEnv(overrides: TestEnvOverrides = {}): void {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL =
    overrides.DATABASE_URL ?? TEST_DATABASE_URL_FALLBACK;
  process.env.CORS_ORIGINS =
    overrides.CORS_ORIGINS ?? 'http://localhost:5173';
  process.env.LOG_LEVEL = overrides.LOG_LEVEL ?? 'silent';
  resetEnvCache();
}
