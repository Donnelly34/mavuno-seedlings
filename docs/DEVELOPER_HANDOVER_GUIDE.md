# Developer Handover Guide

**Project:** Mavuno Seedlings
**Document:** `DEVELOPER_HANDOVER_GUIDE.md`
**Audience:** The next engineering team, maintainer or implementation agent
**Status:** CURRENT WORKING GUIDE (reflects the repository on the date below)
**Branch:** `feat/backend-foundation`
**Repository HEAD at time of writing:** `9391978148bbd9f9b4e8e385488f81fa84d0dfd8`
**Date:** 19 December 2026

> This guide describes what the repository actually contains. Where a design is
> proposed but not implemented, it says so. Read it together with
> `docs/README.md` (documentation index) and `docs/BACKEND_AGENT_HANDOFF.md`
> (backend implementation briefing).

---

## 1. Project Overview

### 1.1 Business purpose

Mavuno Seedlings is a Kenyan horticultural business selling fruit-tree and
other seedlings to farmers, landscapers and home gardeners. The digital product
aims to present the catalogue as a premium, editorial storefront rather than an
ordinary agricultural listing, and eventually to take, pay for and fulfil real
orders.

### 1.2 Application capabilities (current)

| Capability | State |
|---|---|
| Brand storefront and homepage | Implemented |
| Catalogue browsing (53 products, 10 categories) | Implemented from local data |
| Product detail pages | Implemented from local data |
| Search, category/price/climate/tag/stock filters | Implemented client-side |
| Cart and wishlist | Implemented, persisted in `localStorage` |
| Checkout | Simulated four-step UI only |
| Project Status page | Implemented (client-facing disclosure) |
| Owner admin sign-in | Implemented (single owner account) |
| Admin catalogue list, publication and product editing | Implemented against the backend API |
| Public API (products, product detail, categories) | Implemented |
| Orders, payments, M-Pesa, delivery pricing, inventory | Not implemented |
| Customer accounts | Not implemented |

### 1.3 Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 5, React Router 6, Zustand 4, Tailwind CSS 3, Framer Motion 11, lucide-react, simple-icons |
| Backend | Node.js >= 24, TypeScript, Fastify 5, Zod, Drizzle ORM, `pg` |
| Database | PostgreSQL (16+; locally tested against 18.1) |
| Backend tests | `node:test` executed through `tsx` |
| Frontend tests | None |
| CI | GitHub Actions for the backend only (`.github/workflows/backend-ci.yml`) |

### 1.4 Frontend and backend responsibilities

- **Frontend (`src/`)** owns presentation, routing, client state (cart,
  wishlist, filters), persistence in the browser, the admin user interface and
  the client-facing Project Status page. It currently reads the storefront
  catalogue from `src/data/products.js`.
- **Backend (`backend/`)** owns the canonical catalogue records, publication and
  verification rules, owner authentication, admin sessions, CSRF validation
  and the public read API. It does not yet own pricing, inventory, orders,
  payments or delivery.

### 1.5 Current implementation status

The project is a **working demonstration with a real backend foundation**:

- The storefront is functional and uses local product data.
- The backend catalogue and owner authentication are implemented and tested.
- The admin interface can edit the backend catalogue, but those edits do not
  appear on the public storefront (see §5).
- Checkout is a simulation: no order is created and no payment is taken.
- Prices, stock, ratings, photographs and horticultural claims are unverified
  legacy values.

### 1.6 Major architectural decisions

| Decision | Rationale |
|---|---|
| Modular monolith rather than microservices | Small team and early stage; modules have clear boundaries and can be extracted later |
| Domain / application / infrastructure / HTTP layers per module | Keeps business rules independent of Fastify and PostgreSQL |
| Only `index.ts` crosses a module boundary | Prevents another module reaching into tables or repositories |
| Catalogue owns identity, classification, media, publication, verification | Price and stock belong to future Pricing and Inventory modules |
| Publication requires verification and a primary image | Prevents unverified commercial data being exposed publicly |
| Legacy catalogue kept during transition | Avoids a risky cutover before Pricing and Inventory APIs exist |
| Fail-closed policy interfaces for unresolved business decisions | Code cannot silently invent a business rule |
| Owner-only admin model for the first release | Roles and permissions (BD-17) are unresolved |
| PostgreSQL + Drizzle with forward-only production migrations | Typed schema, reviewed SQL, no ORM surprises |

---

## 2. Repository Map

```
mavuno-seedlings/
├── index.html                  Vite entry document (title, fonts, metadata)
├── package.json                Frontend scripts and dependencies
├── vite.config.js              Vite configuration
├── tailwind.config.js          Tailwind theme mapping
├── README.md                   Root project overview
├── docs/                       Engineering knowledge base (see docs/README.md)
│   └── DEVELOPER_HANDOVER_GUIDE.md   This document
├── src/
│   ├── main.jsx                React entry: BrowserRouter → ThemeProvider → App
│   ├── App.jsx                 Route table, lazy loading, toast provider
│   ├── index.css               Global styles and utilities
│   ├── components/
│   │   ├── home/               Homepage-specific components
│   │   ├── layout/             Navbar, Footer, Layout
│   │   ├── product/            ProductCard, ProductGrid
│   │   ├── filters/            Filter sidebar, active chips, filter helpers
│   │   └── ui/                 Reusable primitives (Button, Badge, Toast, …)
│   ├── pages/                  Route pages, including admin/ screens
│   ├── store/                  Zustand stores and persistence helpers
│   ├── hooks/                  Shared hooks (motion, carousel, page transition)
│   ├── data/                   products.js, siteConfig.js, projectStatus.js
│   ├── domain/                 catalogueAdapter.js (transitional, unused at runtime)
│   ├── lib/                    adminApi.js (admin HTTP client)
│   └── design/                 Tokens, themes, accessibility and behaviour modules
└── backend/
    ├── src/
    │   ├── main.ts             API entrypoint and graceful shutdown
    │   ├── config/env.ts       Validated environment contract
    │   ├── db/schema.ts       Re-exports module schemas for Drizzle Kit
    │   ├── platform/           db, http, auth, logging infrastructure
    │   ├── modules/            catalogue/ and identity/
    │   └── shared/             money.ts and policy boundaries
    ├── tests/                  unit/ and integration/ suites
    ├── drizzle/                Generated SQL migrations and journal
    ├── .env.example            Local environment template
    └── README.md               Backend setup and operations notes
```

### 2.1 Where to work

| Task | Location |
|---|---|
| Storefront pages | `src/pages/` (`Home.jsx`, `Shop.jsx`, `ProductDetail.jsx`, `Cart.jsx`, `Wishlist.jsx`, `Checkout.jsx`, `About.jsx`, `ProjectStatus.jsx`, `NotFound.jsx`) |
| Product information (legacy) | `src/data/products.js` |
| Catalogue functionality (backend) | `backend/src/modules/catalogue/` |
| Cart and wishlist | `src/store/useCartStore.js`, `src/store/useWishlistStore.js`, `src/store/persistence.js` |
| Admin features | `src/pages/admin/`, `src/lib/adminApi.js`, `backend/src/modules/identity/`, `backend/src/modules/catalogue/http/routes.ts` |
| Authentication | `backend/src/modules/identity/`, `backend/src/platform/auth/` |
| API routes | `backend/src/modules/*/http/routes.ts`, registered in each module's `index.ts` under `/api/v1` |
| Database schema | `backend/src/modules/*/infrastructure/schema.ts`, re-exported by `backend/src/db/schema.ts` |
| Migrations | `backend/drizzle/` |
| Backend tests | `backend/tests/unit/`, `backend/tests/integration/` |
| Design tokens | `src/design/tokens/`, `src/design/themes/`, `tailwind.config.js` |
| Project Status content | `src/data/projectStatus.js`, `src/pages/ProjectStatus.jsx` |

---

## 3. Frontend Architecture

### 3.1 Application structure

`src/main.jsx` mounts React in `StrictMode` inside `BrowserRouter` and
`ThemeProvider`. `src/App.jsx` owns the toast context and the route table.
Every page is lazy-loaded with `React.lazy` and rendered inside a `Suspense`
boundary with `RouteLoadingFallback`, so each route ships as its own chunk.

### 3.2 Routing

| Path | Page |
|---|---|
| `/` | Home |
| `/shop` | Shop |
| `/shop/:id` | ProductDetail |
| `/cart` | Cart |
| `/checkout` | Checkout |
| `/wishlist` | Wishlist |
| `/about` | About |
| `/project-status` | ProjectStatus |
| `/admin/login` | AdminLogin |
| `/admin` and `/admin/catalogue` | AdminCatalogue (inside AdminLayout) |
| `/admin/catalogue/:id` | AdminProductEdit |
| `*` | NotFound |

`AnimatedRoutes` also sets `document.title` per route and scrolls to the top on
navigation unless a hash is present.

### 3.3 Components

- `components/layout/` — `Layout` wraps every page with `Navbar` and `Footer`.
- `components/product/` — `ProductCard` and `ProductGrid`.
- `components/filters/` — sidebar sections, active filter chips and helpers.
- `components/ui/` — design-system primitives: `Button`, `ButtonLink`, `Badge`,
  `Toast`, `Skeleton`, `StarRating`, `RouteLoadingFallback`.
- `components/home/` — homepage-specific components such as the featured
  seedlings carousel.

### 3.4 Zustand stores

| Store | Responsibility | Persistence |
|---|---|---|
| `useCartStore` | Add, remove, update quantity, clear, totals | `mavuno-cart-v2` in `localStorage` (legacy `mavuno-cart` fallback) |
| `useWishlistStore` | Toggle and check saved products | Versioned `localStorage` key with legacy fallback |
| `useFilterStore` | Category, price, climate zone, tag, stock and search state | Not persisted; synchronised with the URL by the Shop page |

### 3.5 Persistence

`src/store/persistence.js` is the single persistence boundary:

- It writes only compact identifiers (`{ productId, quantity }` for the cart,
  product IDs for the wishlist) instead of whole product objects.
- On load it resolves those identifiers against the current catalogue, drops
  unknown products, merges duplicates and normalizes quantities.
- It reads the current storage key first and falls back to the legacy key, so
  existing browsers do not lose their cart or wishlist on upgrade.
- Cart and wishlist are device-local. There is no customer account and no
  server-side basket.

### 3.6 API communication

`src/lib/adminApi.js` is the only frontend API client. It talks to
`VITE_API_URL` (default `http://localhost:3000`) and sends cookies with
`credentials: 'include'`. Non-GET requests echo the CSRF token from
`localStorage` in the `x-csrf-token` header. The storefront does **not** call the
API; it reads `src/data/products.js`.

### 3.7 Design system

`src/design/` is organised as:

- `tokens/` — foundation CSS variables and primitive tokens.
- `themes/` — theme definitions, applied by `ThemeProvider`.
- `accessibility/` — focus, contrast, interaction and motion helpers.
- `behavior/` — shared motion, scroll and variant definitions.
- `materials/`, `patterns/`, `composition/`, `content/` — reserved layers for
  visual and content patterns.

Tailwind utilities map to the CSS variables in `tailwind.config.js`. The
intent is that a visual identity can change through tokens without rewriting
product behaviour.

### 3.8 Admin interface

`AdminLayout` provides the authenticated shell. `AdminLogin` posts to
`/api/v1/admin/auth/login`. `AdminCatalogue` lists products with publication
status control. `AdminProductEdit` edits product content, verification status
and publication. Route protection is a UI convenience only: the backend
enforces authorization on every administrative request.

### 3.9 Loading and error states

- Route-level code splitting is covered by `RouteLoadingFallback`.
- Admin screens show explicit loading text, `role="alert"` errors and
  `role="status"` success notices.
- Skeleton primitives exist in `components/ui/Skeleton.jsx`.
- The storefront has no global error boundary; a thrown render error would
  currently surface as a blank route.

---

## 4. Backend Architecture

### 4.1 Runtime and language

Node.js (>= 24) with strict TypeScript, executed in development through `tsx`
and compiled to `dist/` for production.

### 4.2 API structure

`backend/src/main.ts` builds the Fastify server, registers the identity and
catalogue modules, and owns the listener and graceful shutdown.
`platform/http/server.ts` registers Helmet, the CORS allowlist, request IDs,
the RFC 9457 error handler and health routes. Each module registers its routes
under the `/api/v1` prefix.

Public endpoints:

| Method | Path | Purpose |
|---|---|---|
| GET | `/health/live`, `/health/ready` | Liveness and database readiness |
| GET | `/api/v1/products` | List published and verified products |
| GET | `/api/v1/products/:id` | Product detail |
| GET | `/api/v1/categories` | Categories |

Administrative endpoints (owner session + CSRF):

| Method | Path |
|---|---|
| GET | `/api/v1/admin/catalogue/products` |
| GET | `/api/v1/admin/catalogue/products/:id` |
| POST | `/api/v1/admin/catalogue/products` |
| PATCH | `/api/v1/admin/catalogue/products/:id` |
| PATCH | `/api/v1/admin/catalogue/products/:id/publication` |
| POST | `/api/v1/admin/catalogue/categories` |
| PATCH | `/api/v1/admin/catalogue/categories/:id` |
| POST | `/api/v1/admin/auth/login` |
| GET | `/api/v1/admin/auth/session` |
| POST | `/api/v1/admin/auth/logout` |

### 4.3 Services and repositories

Each module follows `domain / application / infrastructure / http`:

- **Domain** (`catalogue/domain/`) defines entities, invariants and the
  repository port. It has no Fastify or PostgreSQL imports.
- **Application** (`catalogue/application/`) contains `CatalogueService`, the
  use cases, validation schemas and public DTO mapping.
- **Infrastructure** (`catalogue/infrastructure/`) contains the Drizzle
  repository and schema.
- **HTTP** (`catalogue/http/routes.ts`) parses requests, resolves the actor and
  calls the service.

Cross-module access goes through `backend/src/modules/<module>/index.ts` only.
The catalogue module deliberately does not expose its repository.

### 4.4 Authentication

- A single owner administrator account, configured by `ADMIN_EMAIL` and
  `ADMIN_PASSWORD_HASH`.
- Passwords are hashed with Node's `scrypt` (`N=32768, r=8, p=1`, 16-byte random
  salt, 64-byte key) and compared in constant time. Minimum password length is
  15 characters.
- Login issues a 32-byte opaque session token. Only its SHA-256 hash is stored
  in `admin_sessions`.
- Sessions expire after `ADMIN_SESSION_TTL_MINUTES` (default 60).
- If credentials are absent, login returns 503 and all administrative actions
  are denied. There is no default password.

### 4.5 Authorization

`shared/policies/authorization.ts` defines the `Actor` and
`AuthorizationPolicy` interfaces. Two implementations exist:

- `DenyAllAuthorizationPolicy` — the default when no owner is configured.
- `OwnerAuthorizationPolicy` — grants only the configured owner email.

The actor is resolved from the server-side session cookie, never from a request
header. BD-17 (roles and permissions) remains an unresolved owner decision.

### 4.6 Validation

Every route input is parsed with Zod schemas in the module's `application/`
layer (for example `catalogue/application/validation.ts`). Unknown fields are
rejected where `.strict()` is used. Validation errors become structured 400
responses.

### 4.7 Error handling

`platform/http/error-handler.ts` and `errors.ts` produce RFC 9457-style problem
responses. Internal messages and stack traces are not sent to clients. Errors
are logged with redaction (`platform/logging/`).

### 4.8 Database access

`platform/db/` owns the pool, client, health check, timeout policy,
transaction helper and migration runner. Repositories use Drizzle with the
shared `Database` type. A transaction is the unit of consistency; external
calls must happen outside it (see §4.9).

### 4.9 Transactions and retries

`platform/db/transaction.ts` retries only PostgreSQL serialization failures
(`40001`) and deadlocks (`40P01`). The callback must contain database work
only. A retry must never repeat an HTTP call, email or Daraja request; external
effects belong after commit or in a transactional outbox.

### 4.10 Tests

- `backend/tests/unit/` — pure logic: money, policies, validation, config,
  errors, logging redaction, transaction helpers, the test-database guard and
  the frontend catalogue adapter.
- `backend/tests/integration/` — Fastify `inject` plus a real PostgreSQL
  database for HTTP, health, pool, transaction, migration, catalogue and admin
  auth.

---

## 5. Transitional Catalogue Architecture (CRITICAL)

There are currently **two independent catalogues**. They are not synchronised.

### 5.1 Legacy storefront catalogue

- File: `src/data/products.js`
- Exports `CATEGORIES` (10) and `PRODUCTS` (53).
- Consumed by the storefront pages and components: Home, Shop,
  ProductDetail, Cart, Wishlist, Footer, persistence and filters.
- Contains unverified prices, stock, ratings, review counts, image URLs and
  horticultural text. These values are demonstration data, not confirmed
  business facts.

### 5.2 Backend catalogue

- Tables: `categories`, `products`, `product_images`, `tags`, `product_tags`,
  `climate_zones`, `product_climate_zones`, `legacy_catalogue_snapshots`,
  `catalogue_events`.
- Managed through `CatalogueService` and the administrative API.
- Public reads return only products that are both **published** and
  **verified**.
- Publication is structurally protected: a product cannot be published unless
  it is verified and has a primary image.
- The legacy import creates 53 draft/unverified products and 10 categories,
  preserves IDs, and stores unverified commercial values in
  `legacy_catalogue_snapshots` only.
- The admin UI (`AdminCatalogue`, `AdminProductEdit`) reads and writes this
  catalogue.

### 5.3 Catalogue adapter

`src/domain/catalogueAdapter.js` converts a canonical backend product into the
flat legacy shape (`toLegacyProduct`, `toLegacyProducts`). It fills price,
stock, rating and review count from the legacy catalogue because the backend
does not own those values yet.

**Current usage:** no runtime consumer. The only reference is
`backend/tests/unit/frontend-catalogue-adapter.test.ts`. Its documented removal
criteria: delete it once Pricing and Inventory APIs exist and every consumer
imports the canonical contract directly.

### 5.4 Consequence

**Changes made through the backend admin catalogue do not automatically update
the legacy storefront catalogue.** Publishing or editing a product in `/admin`
changes what the backend API returns; it does not change `src/data/products.js`
and therefore does not change what a storefront visitor sees.

This is an architectural integration gap, not a bug in publication. Closing it
requires a deliberate catalogue cutover milestone (frontend consumers move to
the API, with Pricing and Inventory contracts or explicit fallbacks). Do not
attempt a broad migration as an incidental change.

---

## 6. Authentication and Security

| Control | Implementation |
|---|---|
| Owner authentication | Single owner email plus scrypt password hash |
| Password hashing | Node `scrypt`, 16-byte salt, 64-byte key, constant-time comparison |
| Session tokens | 32 random bytes, returned once; SHA-256 hash stored in `admin_sessions` |
| Session cookie | `mavuno_admin_session`, `HttpOnly`, `SameSite=Strict`, `Secure` in production (or when `ADMIN_COOKIE_SECURE=true`) |
| CSRF token | `mavuno_admin_csrf` non-HttpOnly cookie plus `x-csrf-token` header (double submit) |
| CSRF enforcement | Required on every state-changing admin route |
| Authorization | Server-side session → actor → policy; never a client header |
| Rate limiting | Login only: 5 failures per 15 minutes per `IP + email` |
| Security headers | Helmet |
| CORS | Explicit origin allowlist with credentials |
| Logging | Redaction of credentials, cookies, tokens and customer data |
| Proxy trust | `TRUST_PROXY` defaults to 0; do not trust `X-Forwarded-For` blindly |

### 6.1 The in-memory rate limiter

`backend/src/modules/identity/http/routes.ts` implements the login limiter with
a module-level `Map`. This is **process-local**:

- Counters are lost on restart or deploy.
- Each backend instance counts separately, so N instances allow roughly N
  times the attempts.
- It is not shared across serverless invocations.

It is acceptable for a single-instance deployment and as a first layer, but it
is **not a distributed rate-limiting solution**. A production multi-instance
deployment needs a shared store (for example Redis) or an edge/gateway limiter.
Do not remove the limiter without replacing it.

### 6.2 Environment configuration

See `backend/.env.example` and `backend/README.md`. Secrets (`DATABASE_URL`,
`ADMIN_PASSWORD_HASH`) belong in `.env` locally and a deployment secret manager
in production. Never commit them. `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH` are
optional at startup so the public storefront can run; admin authentication then
fails closed with 503.

---

## 7. Database and Migrations

### 7.1 PostgreSQL and Drizzle

- PostgreSQL is the only supported database.
- Drizzle ORM defines the schema in TypeScript and generates SQL migrations.
- `backend/drizzle.config.ts` points Drizzle Kit at `src/db/schema.ts` and the
  `drizzle/` output directory.

### 7.2 Schema organization

- Tables live beside the module that owns them:
  `modules/catalogue/infrastructure/schema.ts` and
  `modules/identity/infrastructure/schema.ts`.
- `src/db/schema.ts` re-exports them for Drizzle Kit.
- A module never queries another module's tables directly.

### 7.3 Migration history and ordering

`backend/drizzle/` contains five applied-in-order migrations:

| Order | File |
|---|---|
| 0000 | `0000_secret_donald_blake.sql` |
| 0001 | `0001_steady_madrox.sql` |
| 0002 | `0002_publication_image_integrity.sql` |
| 0003 | `0003_regular_cammi.sql` |
| 0004 | `0004_neat_molecule_man.sql` |

`meta/_journal.json` is the authoritative order. Never rename, reorder or edit
an already-applied migration.

### 7.4 Development versus production

- Development: a disposable local database, migrated with `npm run db:migrate`
  from `backend/`.
- Integration tests: a separate disposable database guarded by
  `TEST_DATABASE_URL`, `TEST_DATABASE_NAME`, `TEST_DATABASE_ROLE`,
  `TEST_RUN_ID` and `ALLOW_DESTRUCTIVE_TEST_DB=1`. Never point these at a real
  database.
- Production: apply migrations as a reviewed deployment step, never at
  application startup.

### 7.5 Safe migration practices

1. Generate with `npm run db:generate`.
2. Review the SQL, including destructive statements and constraints Drizzle Kit
   may not express.
3. Test against a disposable database.
4. Back up before applying to production.
5. Prefer expand/contract for breaking changes and keep a forward-only history.
6. Migrations are not business decisions; unresolved policies must not be
   encoded in them.

### 7.6 Backup expectations

No backup automation exists in the repository. Before any production migration
or import, take a verified PostgreSQL backup and confirm a restore has been
tested. Operational backup policy is an owner/deployment decision.

---

## 8. Development and Testing

### 8.1 Installation

Frontend (repository root):

```bash
npm install
```

Backend:

```bash
cd backend
npm install
cp .env.example .env   # fill in local values; never commit .env
```

### 8.2 Environment setup

Minimum backend variables: `DATABASE_URL`. Admin authentication additionally
needs `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH`. See §6.2 and
`backend/README.md` for the full table.

### 8.3 Development servers

```bash
npm run dev            # frontend, repository root (Vite)
cd backend && npm run dev   # backend, watch mode
```

### 8.4 Build and typecheck

```bash
npm run build                  # frontend production build
cd backend && npm run typecheck
cd backend && npm run build
```

### 8.5 Unit tests

```bash
cd backend && npm run test:unit
```

### 8.6 Integration tests

```bash
cd backend && npm run test:integration
```

They require a disposable PostgreSQL database and the guard variables listed
in `backend/README.md`. **Without `TEST_DATABASE_URL`, seven integration tests
skip.** A skip is not a pass: those paths are not verified against a live
database in such a run. Do not point them at an unknown or shared database.

### 8.7 Database prerequisites

- PostgreSQL 16 or newer.
- A local development database for the application.
- A separate, disposable database for integration tests.

### 8.8 CI

`.github/workflows/backend-ci.yml` runs on changes under `backend/`:
`npm ci`, typecheck, unit tests, integration tests against an ephemeral
PostgreSQL service, build and `npm audit --omit=dev`. There is **no frontend CI
workflow**.

### 8.9 Frontend testing gap

The frontend has **no automated test suite** and no lint script. Verification
is currently manual or through the production build. Adding a frontend test
strategy is a separate, owner-approved task.

### 8.10 Publication process

The working tree is prepared for publication as three sequential commits:

| Batch | Scope | Commit message |
|---|---|---|
| A | Backend foundation, backend CI and `.gitignore` | `feat(backend): catalogue, owner authentication and commerce foundation` |
| B | Frontend experience (storefront, admin surface, Project Status) | `feat(frontend): storefront polish, admin surface and project status` |
| C | Documentation and governance | `docs: architecture, decisions, audits and presentation readiness` |

The exact file inventory, exclusions and copy-paste Git commands are in
`docs/THREE_BATCH_PUBLICATION_MANIFEST.md`. The release-candidate evidence and
verdict are in `docs/FINAL_PUBLICATION_READINESS_REPORT.md`. No commit or push
is performed by the documentation pass; the owner reviews and executes the
commands. Never stage with `git add .` or `git add -A`: the batches are explicit
file lists precisely so that ignored local files (`.env`, `dist/`,
`node_modules/`) and owner-review items cannot slip in.

---

## 9. Outstanding Functionality

| Area | Classification | Current state |
|---|---|---|
| Storefront browsing, product detail, filters | **Implemented** | Uses local catalogue data |
| Cart and wishlist | **Implemented** | Device-local persistence only |
| Admin sign-in and catalogue management | **Implemented** | Single owner; backend catalogue only |
| Backend catalogue API | **Implemented** | Public reads require published + verified |
| Checkout | **Simulated** | Four UI steps; no order persisted, no payment taken |
| Catalogue integration (admin → storefront) | **Not implemented** | Two separate catalogues; adapter unused |
| Order processing | **Not implemented** | No Order module |
| M-Pesa / Daraja | **Not implemented** | Contracts and research only in `docs/M1_*` |
| Delivery and fulfilment | **Partially specified** | Hardcoded demo fee in checkout; zones and rates unresolved |
| Notifications | **Not implemented** | Planned as event consumers |
| Customer accounts | **Not implemented** | Owner admin account only |
| Inventory / stock | **Not implemented** | Stock comes from legacy demo data |
| Pricing | **Not implemented** | Price comes from legacy demo data |
| Deployment | **Not implemented** | No deployment configuration in the repository |
| Monitoring | **Not implemented** | Structured logging exists; no metrics, tracing or alerting |
| Backups | **Not implemented** | Owner/deployment responsibility |
| Production security assessment | **Not done** | Foundation controls exist; no formal assessment |
| Frontend end-to-end testing | **Not done** | No test framework |
| Legal and privacy review | **Not done** | Policies and consent flows require counsel and owner input |

No completion percentage is claimed for any area.

---

## 10. Attribution and Project Governance

| Role | Attribution |
|---|---|
| Codewriter | Donnel Muga |
| Editor | Donnel Muga |
| GitHub account owner | Donnelly34 |
| Repository | Mavuno Seedlings |
| Active branch | `feat/backend-foundation` |

GitHub account ownership identifies repository hosting and maintenance. It does
not independently establish legal ownership of the Mavuno business, brand or
intellectual property. No open-source licence is granted; the project is a
proprietary commercial initiative.

Owner decisions remain unresolved in `docs/BUSINESS_RULES.md` (§6) and
`docs/ARCHITECTURE_DECISION_RECORD.md`. Code must not invent an answer to an
unresolved business question; use the fail-closed policy boundaries in
`backend/src/shared/policies/`.

---

## 11. Where to Read Next

| Need | Document |
|---|---|
| Documentation index | `docs/README.md` |
| Backend implementation briefing | `docs/BACKEND_AGENT_HANDOFF.md` |
| Proposed backend architecture | `docs/BACKEND_ARCHITECTURE.md` |
| Business entities | `docs/DOMAIN_MODEL.md` |
| Database schema | `docs/DATABASE_SCHEMA.md` |
| API specification | `docs/API_SPECIFICATION.md` |
| Confirmed and proposed business rules | `docs/BUSINESS_RULES.md` |
| Security requirements | `docs/SECURITY_REQUIREMENTS.md` |
| Payment design (not implemented) | `docs/M1_PAYMENT_ARCHITECTURE.md`, `docs/M1_PAYMENT_STATE_MACHINE.md`, `docs/M1_SECURITY_AND_TRUST_MODEL.md` |
| Catalogue migration planning | `docs/PRODUCT_MIGRATION_PLAN.md` |
| Backend setup and commands | `backend/README.md` |

---

## 12. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-19 | 1.0 | Donnel Muga | Initial developer handover guide compiled from the current repository state. |
| 2026-12-19 | 1.1 | Donnel Muga | Added the three-batch publication process and readiness-document references. |
