# Production Backend Deployment Plan

**Project:** Mavuno Seedlings
**Document:** `PRODUCTION_DEPLOYMENT.md`
**Branch:** `feat/backend-foundation`
**HEAD at time of writing:** `129afbbc3dd131b9096d2899be9e12111407e1b4` plus local changes
**Date:** 19 December 2026
**Status:** PREPARED, NOT DEPLOYED. No hosting resource, database or billing change was created.

> Severity keys: **BLOCKER**, **HIGH**, **MEDIUM**, **LOW**, **INFORMATIONAL**.
> Anything marked BLOCKER must be resolved before the owner can sign in to a
> real deployment.

---

## 1. Backend Production-Readiness Assessment

### 1.1 What is implemented and verified

| Area | State | Evidence |
|---|---|---|
| Fastify 5 + strict TypeScript | Implemented | `npm run typecheck` passes |
| Production build | Implemented | `npm run build` passes; `node dist/main.js` started successfully |
| PostgreSQL + Drizzle | Implemented | 5 forward-only migrations, advisory-locked runner |
| Owner authentication | Implemented | scrypt hashes, opaque sessions, hashed tokens |
| Sessions | Implemented | server-side `admin_sessions`, expiry, revocation |
| CSRF | Implemented | double-submit cookie + `x-csrf-token` |
| Rate limiting | Implemented, single-process only | 5 failures / 15 min per IP + email |
| Authorization | Implemented | `OwnerAuthorizationPolicy`, server-side actor |
| Health checks | Implemented | `/health/live`, `/health/ready` |
| Error handling | Implemented | RFC 9457 problems, no internal leakage |
| Logging | Implemented | Pino with redaction allow-list |
| Graceful shutdown | Implemented | bounded HTTP and pool close |
| Unit tests | 44/44 pass | `npm run test:unit` |
| Integration tests | 29/29 pass | Real PostgreSQL 18, disposable cluster |
| Runtime dependency audit | 0 vulnerabilities | `npm audit --omit=dev` |

### 1.2 Findings

| ID | Severity | Finding |
|---|---|---|
| F-01 | **BLOCKER** | No hosting service, managed database or production secrets exist. Creating them requires owner approval and billing. |
| F-02 | **INFORMATIONAL (resolved)** | The public frontend is now deployed and browser-verified at `https://donnelly34.github.io/mavuno-seedlings/` (homepage, shop, product, cart, wishlist; zero console errors and zero failed requests). Administration correctly shows an unavailable notice because no backend is deployed there yet. |
| F-03 | **BLOCKER** | Cross-site cookies: the admin session cookie is `SameSite=Strict`. If the frontend stays on `github.io` and the API is on `onrender.com`, the browser will not send the session cookie on API requests. Admin sign-in cannot work cross-site. |
| F-04 | **BLOCKER** | CORS preflight did not allow `PATCH`, so every admin save/publication failed. **Corrected** in `backend/src/platform/http/server.ts` (explicit methods list); the correction must be committed and deployed. |
| F-05 | **BLOCKER** | `CORS_ORIGINS` must contain the exact frontend origin. The default is `http://localhost:5173`. |
| F-06 | **HIGH** | `TRUST_PROXY` must be `1` behind the hosting proxy. With `0`, `request.ip` is the proxy address, weakening login rate limiting and future M-Pesa IP allowlisting. |
| F-07 | **HIGH** | The login rate limiter is an in-memory `Map`: it resets on restart/deploy and is not shared between instances. Fine for one instance, not a distributed control. |
| F-08 | **HIGH** | `VITE_API_URL` must be supplied at frontend build time. Without it, the production build correctly disables administration (it no longer targets the visitor's localhost), but the dashboard is not operational. |
| F-09 | **HIGH** | Database TLS is not configured explicitly in the pool; it depends on the provider URL (`sslmode`). Verify against the managed database before go-live. |
| F-10 | **HIGH** | The owner account is single-factor. Use a long unique password, keep the hash in the provider secret manager and plan rotation. No MFA or self-service reset exists. |
| F-11 | **HIGH** | No monitoring, alerting, uptime checks or documented backup/restore policy exist in the repository. |
| F-12 | **HIGH** | Free tiers are unsuitable for an admin dashboard: Render's free web service spins down and its free PostgreSQL expires after 30 days. |
| F-13 | **MEDIUM** | Expired and revoked sessions are never pruned; the table grows indefinitely. |
| F-14 | **MEDIUM** | Public catalogue read endpoints have no rate limiting; only login is limited. |
| F-15 | **MEDIUM** | The CSRF token is stored in `localStorage` (XSS trade-off). This is acceptable only while XSS is prevented; a security review is outstanding. |
| F-16 | **MEDIUM** | Admin session records store IP address and user agent; a privacy notice and retention policy are owner responsibilities. |
| F-17 | **MEDIUM** | Node 24 must be selected on the host; `engines` alone is advisory. |
| F-18 | **LOW** | No Dockerfile. Render/Railway build Node natively; not required. |
| F-19 | **LOW** | Production build emits source maps. They are not served by the API, but should not be published as static files. |
| F-20 | **LOW** | Cookies do not use the `__Host-` prefix. |
| F-21 | **INFORMATIONAL** | Health endpoints, error mapping, log redaction, migration locking and graceful shutdown are well designed and verified. |

---

## 2. Security Findings Summary

- Authentication is real: scrypt password hashing, server-side sessions, hashed session tokens, constant-time comparisons.
- Authorization is server-side and does not trust client headers.
- CSRF is enforced on every state-changing admin route and was verified (403 without token, session preserved).
- The critical deployment risks are **cookie cross-site behaviour**, **CORS configuration**, **proxy trust**, and **secret handling** - not the authentication code itself.
- No production secrets exist in the repository; `.env` is git-ignored.
- No security certification or penetration test has been performed.

---

## 3. Recommended Hosting Provider

| Criterion | Render | Railway |
|---|---|---|
| Node service | Native, health checks, deploy history | Native, simple |
| Managed PostgreSQL | Separate managed service | PostgreSQL as a service with a volume |
| Env/secret management | Dashboard + secret files | Dashboard/variables |
| Free tier | Web service spins down; free DB expires | $5 credit model |
| Pricing predictability | Flat plan prices | Usage-based |
| Rollback | Deploy history / rollback | Deploy history |
| Reliability | Established PaaS | Established PaaS |

**Recommendation: Render** for a single-owner, low-traffic administration system where predictable cost and a managed database matter more than fine-grained resource tuning. Railway is a valid cheaper alternative if the owner is comfortable with usage-based billing.

### Recommended architecture

```
GitHub Pages (static storefront)
        │  HTTPS, CORS allow-list
        ▼
Render Web Service (Node 24, Fastify API)
        │  internal connection
        ▼
Render Managed PostgreSQL
```

For a production admin session, prefer **same-site custom domains**:

- Frontend: `www.mavunoseedlings.co.ke` (or the GitHub Pages default during the demo)
- API: `api.mavunoseedlings.co.ke`

Both are subdomains of the same registrable domain, so `SameSite=Strict` cookies work and third-party-cookie restrictions do not apply. If the owner keeps `github.io` + `onrender.com`, the cookie must become `SameSite=None; Secure`, which is weaker and may be blocked by browsers.

---

## 4. Estimated Monthly Cost

Approximate USD list prices (December 2026; verify at purchase - no service was purchased):

| Item | Render | Railway |
|---|---|---|
| Web service | Starter $7 | Hobby $5 includes $5 usage |
| PostgreSQL | From $6 (256 MB) | Usage-based, typically a few USD |
| **Typical total** | **~$13/month** | **~$5-12/month** |
| Custom domain | Free (TLS managed) | Free |

The Render free tier is not recommended: spin-down latency and a 30-day database expiry are unacceptable for owner administration.

---

## 5. Required Environment Variables (names only)

Backend (provider secret manager):

```text
DATABASE_URL
NODE_ENV
HOST
PORT
LOG_LEVEL
CORS_ORIGINS
TRUST_PROXY
DB_STATEMENT_TIMEOUT_MS
DB_LOCK_TIMEOUT_MS
DB_IDLE_IN_TRANSACTION_TIMEOUT_MS
DB_QUERY_TIMEOUT_MS
ADMIN_EMAIL
ADMIN_PASSWORD_HASH
ADMIN_SESSION_TTL_MINUTES
ADMIN_COOKIE_SECURE
```

Frontend build (GitHub repository variable, **public**):

```text
VITE_API_URL
```

Never put a secret in a `VITE_` variable; Vite inlines them into public JavaScript.

A template with safe placeholders is in `backend/.env.production.example`.

---

## 6. Database Deployment Strategy

### 6.1 Initial database

1. Create an empty managed PostgreSQL instance dedicated to Mavuno. Do not reuse a CI or development database.
2. Generate a unique database password; store it only in the provider secret manager. Do not reuse the disposable CI credential.
3. Use the provider **internal** URL for the web service and the **external** URL (with TLS, usually `?sslmode=require`) only for migrations from a trusted machine.
4. Keep the database private (no public access unless required for migrations).

### 6.2 Migration procedure

1. Take a verified backup/snapshot first.
2. Run from `backend/` with the production `DATABASE_URL`:
   `npm run db:migrate`
3. Never run migrations at application startup. The runner takes a PostgreSQL advisory lock, so concurrent deploys cannot double-apply.
4. Verify `drizzle.__drizzle_migrations` against `backend/drizzle/meta/_journal.json` (5 migrations, `0000`-`0004`).
5. Roll forward only. Do not edit an applied migration.

### 6.3 Owner provisioning

1. Run `npm run admin:password` locally from `backend/`.
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` in the provider secret manager.
3. The owner keeps the password; it is never committed, logged or sent in chat.
4. With either value missing, sign-in returns 503 and all admin actions are denied (no default account).

### 6.4 Catalogue data: exactly what would enter production

If the owner chooses to import the legacy catalogue (`npm run catalogue:import-legacy`):

| Table | Rows | Meaning |
|---|---|---|
| `categories` | 10 | Category identity and labels |
| `products` | 53 | All created as **draft / unverified** |
| `product_images` | 53 | Legacy image URLs, unverified |
| `tags` / `product_tags` | 79 tags | Classification only |
| `climate_zones` / `product_climate_zones` | 6 zones | Classification only |
| `legacy_catalogue_snapshots` | 53 | Quarantined price, stock, rating, review count and image URL |

The import **never publishes a product** and never writes legacy price or stock into `products`. Product prices remain unverified demo values until the owner verifies them.

Alternative: start with an empty catalogue and let the owner create verified products deliberately. Either is safe; the import is optional.

Do **not** run integration tests, `TRUNCATE` or destructive migrations against production. The test guard requires an explicit environment marker table.

### 6.5 Backups

Use provider automated backups (verify retention on the chosen plan) plus a manual `pg_dump` before every migration. Test a restore before go-live.

---

## 7. Frontend Integration Requirements

| Requirement | Detail |
|---|---|
| API origin | `VITE_API_URL` repository variable, injected in `.github/workflows/deploy.yml` at build time |
| No localhost fallback | Already corrected: production without `VITE_API_URL` disables admin with an explicit notice |
| CORS origin | `CORS_ORIGINS` must equal the page origin (for example `https://donnelly34.github.io`) |
| Cookies | Same-site domains recommended; otherwise `SameSite=None; Secure` and third-party cookie risk |
| Session persistence | HttpOnly session cookie + CSRF token in `localStorage`; verified locally across reload |
| Logout | Clears server session and CSRF token; verified locally |
| Secrets | No private credential may appear in frontend code or `VITE_` variables |
| Pages deployment | The Pages workflow must be re-run and succeed before the admin can be reached publicly |

The public frontend is live and was browser-verified on 19 December 2026. No backend is deployed yet, so the admin screen honestly reports that administration is unavailable.

---

## 8. Outstanding Owner Inputs

1. Approve the hosting provider and monthly spend (Render ~$13/month recommended).
2. Decide the domain strategy (custom domain strongly recommended for cookie security).
3. Provide the owner admin email; choose the admin password privately.
4. Decide whether to import the legacy catalogue or start empty.
5. Provide verified prices, stock, photographs, descriptions and horticultural data.
6. Confirm delivery, payment, refund and support policies (not required for the admin panel alone).
7. Approve a privacy notice for admin session metadata.
8. Approve a legal/licence review before public commercial use.

---

## 9. Deployment Blockers

| # | Blocker | Owner of the fix |
|---|---|---|
| 1 | Hosting and managed PostgreSQL not created (no approval/billing) | Owner |
| 2 | Cross-site cookie architecture unresolved | Owner decision + optional code change |
| 3 | CORS `PATCH` correction not yet committed/deployed | Owner approval to commit |
| 4 | `VITE_API_URL` repository variable not set | Owner/agent after API exists |
| 5 | Production admin credentials not provisioned | Owner |
| 6 | `DATABASE_URL` and other secrets not created | Owner/provider |
| 7 | Migration not run against production | Owner/agent after DB exists |

---

## 10. Exact Next Actions

1. Re-run the GitHub Pages deployment and confirm the storefront is live.
2. Commit and push the CORS correction (and the `VITE_API_URL` build wiring).
3. Owner approves Render spend; create the Render Web Service and PostgreSQL.
4. Set all backend environment variables in Render's secret manager.
5. Deploy the backend and confirm `/health/ready` reports the database up.
6. Run `npm run db:migrate` against the managed database.
7. Provision the owner credential with `npm run admin:password`.
8. Set the GitHub `VITE_API_URL` variable and redeploy the frontend.
9. Verify sign-in, session persistence, logout, CSRF, rate limiting, authorization and persistence against the deployed system.
10. Configure custom domains (same registrable domain) before treating the deployment as production-ready.

---

## 11. Verification Record

### Executed locally on 19 December 2026

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run build` | Pass |
| `npm run test:unit` | 44/44 pass |
| `npm run test:integration` (disposable PostgreSQL 18) | 29/29 pass, 0 skipped |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Production build startup + `/health/live` + `/health/ready` | ok / ok / database up |
| Admin login page loads | Pass |
| Owner authenticates | Pass |
| Invalid credentials rejected | Pass (401 message) |
| Session persists across reload | Pass |
| Logout invalidates session | Pass (subsequent session 401) |
| Unauthorized admin operation | Pass (403 as guest) |
| CSRF enforced | Pass (logout without token 403; session stayed valid) |
| Rate limiting | Pass (5 x 401, then 429; UI shows the friendly message) |
| Owner-authorized catalogue edit | Pass (PATCH 200) |
| Database persistence | Pass (value survived reload and direct SQL query) |

### Not executed

- Backend deployment to any hosting provider (the static frontend is deployed).
- Sign-in against the public deployment.
- Backup/restore drill.
- Load, penetration or accessibility testing of the deployed system.
- Cross-site cookie behaviour on the real domains.

No claim of production deployment is made.
