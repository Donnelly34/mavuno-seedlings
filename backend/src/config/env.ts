import { z } from 'zod';

/**
 * Environment contract for the backend.
 *
 * Validated once at startup and cached. Invalid or missing mandatory
 * configuration fails fast with a message that names the variable but never
 * prints its value.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  DATABASE_URL: z
    .string()
    .min(1)
    .refine(
      (value) =>
        value.startsWith('postgres://') || value.startsWith('postgresql://'),
      'must be a PostgreSQL connection URL'
    ),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
    ),
  /**
   * Server-side PostgreSQL timeouts. Values are centralized and provisional;
   * they bound runaway statements, lock waits and leaked open transactions.
   * `DB_QUERY_TIMEOUT_MS` is the client-side node-postgres backstop and must
   * exceed the statement timeout when enabled (0 disables it).
   */
  DB_STATEMENT_TIMEOUT_MS: z.coerce.number().int().min(0).max(600_000).default(30_000),
  DB_LOCK_TIMEOUT_MS: z.coerce.number().int().min(0).max(600_000).default(5_000),
  DB_IDLE_IN_TRANSACTION_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(0)
    .max(3_600_000)
    .default(60_000),
  DB_QUERY_TIMEOUT_MS: z.coerce.number().int().min(0).max(600_000).default(0),
  /**
   * Number of trusted reverse-proxy hops. 0 means X-Forwarded-For is not
   * trusted. Never raise this without knowing the deployment topology: a
   * spoofable client IP defeats the M-Pesa callback IP allowlist.
   */
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  /**
   * Owner administrator credentials. Optional at startup so the public
   * storefront can run; administrative authentication fails closed (503)
   * until both are configured. Never commit real values.
   */
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD_HASH: z.string().min(1).optional(),
  ADMIN_SESSION_TTL_MINUTES: z.coerce
    .number()
    .int()
    .min(5)
    .max(1440)
    .default(60),
  ADMIN_COOKIE_SECURE: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) =>
      value === undefined ? undefined : value === 'true'
    ),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return result.data;
}

let cached: Env | null = null;

export function getEnv(): Env {
  cached ??= parseEnv();
  return cached;
}

/** Test-only helper: clears the cached environment after process.env changes. */
export function resetEnvCache(): void {
  cached = null;
}
