# Mavuno Seedlings Backend

Backend foundation for Mavuno Seedlings (B0). It is a modular monolith written
in TypeScript with Fastify, Drizzle ORM and PostgreSQL.

**Status:** Backend foundation. The Catalogue module (B1) and owner
administrator authentication (Identity, first part of B2) are implemented.
Pricing, Inventory, Orders, Payments and Daraja are not implemented.

## Requirements

- Node.js >= 24 (Node 26 LTS recommended for production)
- PostgreSQL (16 or newer; tested locally against 18.1)

## Setup

```bash
cp .env.example .env    # fill in local values; never commit .env
npm install
npm run db:migrate     # applies the Drizzle migrations in drizzle/
npm run dev
```

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Watch-mode development server |
| `npm run typecheck` | Strict TypeScript check (src + tests) |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run the compiled server |
| `npm test` | Unit + integration tests (`node:test`) |
| `npm run test:unit` | Unit tests only |
| `npm run test:integration` | Database tests (requires `TEST_DATABASE_URL`) |
| `npm run db:generate` | Generate SQL migrations with Drizzle Kit |
| `npm run db:migrate` | Apply migrations |

## Environment

Validated at startup by `src/config/env.ts` (Zod). Missing or invalid values
fail fast with a message naming the variable, never printing its value.

| Variable | Required | Default |
|---|---|---|
| `DATABASE_URL` | Yes | — |
| `NODE_ENV` | No | `development` |
| `HOST` | No | `127.0.0.1` |
| `PORT` | No | `3000` |
| `LOG_LEVEL` | No | `info` |
| `CORS_ORIGINS` | No | `http://localhost:5173` |
| `TRUST_PROXY` | No | `0` |
| `DB_STATEMENT_TIMEOUT_MS` | No | `30000` |
| `DB_LOCK_TIMEOUT_MS` | No | `5000` |
| `DB_IDLE_IN_TRANSACTION_TIMEOUT_MS` | No | `60000` |
| `DB_QUERY_TIMEOUT_MS` | No | `0` (disabled) |
| `ADMIN_EMAIL` | No* | — |
| `ADMIN_PASSWORD_HASH` | No* | — |
| `ADMIN_SESSION_TTL_MINUTES` | No | `60` (5–1440) |
| `ADMIN_COOKIE_SECURE` | No | `true` in production, else `false` |

\* `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` are optional at startup so the public
storefront can run. When either is missing, administrator sign-in returns 503
and every administrative action is denied. There is no default password.
Generate the hash from `backend/` with `npm run admin:password`. Session cookies
are `HttpOnly` and `SameSite=Strict`; `ADMIN_COOKIE_SECURE` overrides the
production default only for unusual local setups.

`TRUST_PROXY` is the number of trusted proxy hops. Leave it at 0 unless the API
is behind a proxy you control; trusting `X-Forwarded-For` incorrectly defeats
the M-Pesa callback IP allowlist.

The `DB_*` timeouts are a provisional policy: server-side statement, lock and
idle-in-transaction bounds plus an optional client-side backstop. Tune them
against real workloads rather than scattering `SET` statements through modules.

## Administrator password

Run from the **`backend/`** directory (the repository root has no such script):

```bash
npm run admin:password
```

Enter and confirm the password. Input is hidden in an interactive terminal and must be at least 15 characters. The command prints **only** the scrypt hash to stdout; prompts and errors go to stderr. Use `npm run --silent admin:password` if you want to suppress npm's own script banner when capturing the output.

Place the hash in `ADMIN_PASSWORD_HASH` in `backend/.env` for local development, or in your deployment secret manager for production. The command never edits `.env` itself.

## Testing against PostgreSQL

Integration tests need a disposable PostgreSQL database and explicit
destructive-test authorization:

```bash
createdb -O mavuno_test mavuno_test

psql -U mavuno_test -d mavuno_test -c \
  "CREATE TABLE mavuno_test_environment (run_id uuid PRIMARY KEY, purpose text NOT NULL); \
   INSERT INTO mavuno_test_environment VALUES ('<uuid>', 'backend-integration');"

export TEST_DATABASE_URL=postgres://mavuno_test@localhost:5432/mavuno_test
export TEST_DATABASE_NAME=mavuno_test
export TEST_DATABASE_ROLE=mavuno_test
export TEST_RUN_ID=<uuid>
export ALLOW_DESTRUCTIVE_TEST_DB=1

npm run test:integration
```

Without `TEST_DATABASE_URL` the database tests skip. With a URL but without the
matching guard, the destructive migration test refuses to run. It never relies
on the database name alone.

## Structure

```
src/
  main.ts                 API entrypoint and graceful shutdown
  config/                 validated environment contract
  db/schema.ts            Drizzle schema entry (re-exports module schemas)
  platform/
    db/                   pool, client, health, retry, migrations
    http/                 Fastify server, errors, problem details, health
    auth/                 password hashing, session tokens, cookies, CSRF
    logging/              pino options and redaction paths
  modules/
    catalogue/            B1 product catalogue (domain/application/infra/http)
    identity/             owner administrator authentication and sessions
  shared/policies/        fail-closed boundaries for unresolved decisions
tests/
  unit/                   pure logic
  integration/            Fastify inject + real PostgreSQL
  fixtures/               migration fixture
```

Module rule: a module may import another module only through its public
`index.ts`. Admin may depend on all modules; no module depends on Admin.
Notifications and Analytics consume events rather than being imported.

## Catalogue (B1)

Read endpoints (public; only published and verified products):

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/products` | List/filter products (`category`, `q`, `tag`, `zone`, `page`, `pageSize`) |
| GET | `/api/v1/products/:id` | Product detail |
| GET | `/api/v1/categories` | Categories |

Administrative endpoints require an owner session cookie and a valid CSRF
token (`x-csrf-token`); authorization is enforced by `OwnerAuthorizationPolicy`
(BD-17 roles and permissions remain unresolved):
`GET/POST/PATCH /api/v1/admin/catalogue/products`, `PATCH /api/v1/admin/catalogue/products/:id/publication`, `POST/PATCH /api/v1/admin/catalogue/categories`.

Import the legacy catalogue once (idempotent):

```bash
npm run catalogue:import-legacy
```

It creates 53 DRAFT/UNVERIFIED products and 10 categories, preserves every ID,
and stores the unverified price/stock/rating/review values in
`legacy_catalogue_snapshots` only. It never publishes a product.

## Security foundation

- Helmet security headers and an explicit CORS allowlist.
- RFC 9457 problem responses without stack traces or internal messages.
- Request IDs on every response.
- Log redaction for credentials, tokens, cookies and customer data.
- Environment validation at startup.
- Trusted-proxy configuration is explicit and defaults to off.

This is a foundation, not a security certification. No OWASP ASVS assessment
has been performed.

## Unresolved decisions

Business policies are represented by interfaces that fail closed:

| Boundary | Decision |
|---|---|
| `shared/policies/payment-acceptance.ts` | BD-26 |
| `shared/policies/delivery-pricing.ts` | BD-11, BD-12, BD-13, BD-14 |
| `shared/policies/inventory-policy.ts` | BD-06, BD-07, BD-27 |
| `shared/policies/cart-reconciliation.ts` | BD-19 |
| `shared/policies/refund-policy.ts` | BD-22, BD-23 |
| `shared/policies/authorization.ts` | BD-17 |

See `docs/DECISION_TO_CODE_TRACEABILITY.md` in the repository.
