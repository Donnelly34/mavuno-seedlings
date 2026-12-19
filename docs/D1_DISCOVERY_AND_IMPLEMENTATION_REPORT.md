# D1 Discovery & Implementation Report

**Project:** Mavuno Seedlings
**Status:** DRAFT FOR OWNER REVIEW
**Date:** 18 December 2026
**Branch:** `feat/backend-foundation`
**HEAD:** `9391978148bbd9f9b4e8e385488f81fa84d0dfd8`
**Commits / pushes:** None

---

## 0. B1 Acceptance Decision

| Area | Status | Evidence |
|---|---|---|
| Backend architecture / module boundaries | **PASS** | Modular monolith; Catalogue is the only business module |
| Catalogue implementation and data integrity | **PASS** | 53 products / 10 categories; structural publication FK + CHECK |
| Database configuration and schema | **PASS** | PostgreSQL 18.1; Drizzle; migrations 0000–0003 |
| Migration safety / reproducibility | **PASS** | Forward-only, advisory-locked, guarded tests |
| API structure and validation | **PASS** | REST, Zod, RFC 9457, public DTO |
| Error handling and logging | **PASS** | Central handler; allowlisted error logging; redaction |
| Security foundations | **PARTIAL** | Deny-all admin, CORS, helmet, trusted proxy; no auth/RBAC until B2 |
| Configuration / env handling | **PASS** | Zod startup validation |
| Test coverage / reproducibility | **PASS** | Last full run 65/65; unit re-run 44/44 after Money |
| Frontend/backend integration | **PARTIAL** | Catalogue API exists; frontend adapter is not consumed |
| Payment architecture / implementation | **DOCUMENTED / NOT IMPLEMENTED** | M1 design; no payment code or Daraja |
| Order, inventory, delivery, identity boundaries | **DOCUMENTED** | M2.1 and M1 contracts; no modules |
| Documentation accuracy | **PARTIAL** | Registers reconciled; historical sections remain |
| Operational readiness | **PARTIAL** | CI never executed; no deployment |

**B1 technical acceptance: GRANTED for the technical scope above.**
Commercial authorization (prices, stock, delivery, payments, roles) remains owner-controlled and is not granted by this assessment. B1 is not a working commerce platform.

---

## 1. D1 Discovery Report

### Purpose
Establish what must be built next from the actual repository, then implement the smallest coherent, production-conscious D1 foundation without inventing business policy.

### Scope judgement
The mandate's architecture requirements are backend-oriented, while the project's approved strategic priority is a premium demonstration. The repository has exactly one commerce module (Catalogue). Orders, Pricing, Inventory, Delivery, Payments and Identity are absent, and every one of them depends on owner policies that are explicitly unresolved (prices, VAT, stock semantics, reservation, backorders, delivery zones/rates, payment acceptance, roles, guest lifetime).

Implementing any of those modules now would either (a) invent commercial policy, or (b) produce a module that cannot function in production. The mandate permits isolation of unresolved decisions and continuation of independent work. D1 therefore implements:

- **D1-A:** the global link-interaction standard (mandatory hover correction).
- **D1-B:** the policy-neutral commerce money kernel (exact KES arithmetic).
- **D1-C:** discovery, documentation and verification.

Backend commerce modules are recorded as blocked, not silently skipped.

### What was inspected
Backend structure, modules, schema, migrations, API routes, validation, services, repositories, policies, tests, config; frontend routes, components, stores, persistence, checkout; M1/M2 registers and readiness reports.

---

## 2. Current Architecture Map

```
Frontend (React 19 / Vite / Zustand / Tailwind / Framer Motion)
  App → Layout (Navbar, main, Footer) → lazy routes
  Home, Shop, ProductDetail, Cart, Checkout, Wishlist, About, ProjectStatus
  data/products.js (consumer source)
  domain/catalogueAdapter.js (unused)
  store/useCartStore, useWishlistStore, useFilterStore + persistence

Backend (Node 24 / Fastify 5 / TypeScript / Drizzle / pg)
  platform/db (pool, migrations, retry, health)
  platform/http (server, errors, health)
  platform/logging
  shared/policies (payment acceptance, delivery pricing, inventory, cart merge, refunds, authorization)
  shared/money (new)
  modules/catalogue (domain, application, infrastructure, http)
  tests (unit + real-PostgreSQL integration)

PostgreSQL: catalogue tables + legacy snapshots + audit events (migrations 0000–0003)
Absent: orders, pricing, inventory, delivery, payments, identity, admin UI, workers
```

---

## 3. Proposed Architecture Map

```
Client (premium storefront)
   │ REST / JSON
   ▼
Fastify API ── shared policies (fail closed)
   │
   ├── Catalogue (existing)
   ├── Identity / Guest access        (future, owner policy)
   ├── Pricing (Money + prices)       (future, owner values)
   ├── Inventory (stock + reservations)(future, owner policy)
   ├── Orders (checkout + lifecycle)   (future, M2.1 design)
   ├── Payments (attempts + evidence)  (future, M1 design)
   └── Delivery (zone quotes)         (future, owner data)

PostgreSQL + outbox/worker (same codebase, no broker)
Daraja adapter (only after sandbox credentials)
```

D1 does not add these modules. It establishes the money primitive they will share and the interaction standard the client uses.

---

## 4. Existing-versus-Required Module Matrix

| Module | Existing | Required | Status | D1 action |
|---|---|---|---|---|
| Catalogue | Yes | Yes | Verified | Reuse |
| Platform (DB/HTTP/logging) | Yes | Yes | Verified | Reuse |
| Money kernel | No | Yes | **Added in D1** | `backend/src/shared/money.ts` |
| Policy boundaries | Interfaces | Yes | Partial | Reuse; no policy selected |
| Identity / guest access | No | Yes | Blocked by owner | Document |
| Pricing | No | Yes | Blocked by owner | Document |
| Inventory | No | Yes | Blocked by owner | Document |
| Orders | No | Yes | Design only | Document |
| Payments | No | Yes | Design only | Document |
| Delivery | No | Yes | Blocked by owner | Document |
| Administration | Deny-all Catalogue | Yes | Partial | Document |
| Notifications | No | Later | Deferred | Document |
| Frontend API cutover | No | Yes | Blocked by modules | Document |

---

## 5. Dependency and Integration Map

```mermaid
flowchart TD
    CAT[Catalogue ✅] --> PR[Pricing ❌]
    CAT --> INV[Inventory ❌]
    PR --> ORD[Orders ❌]
    INV --> ORD
    DEL[Delivery ❌] --> ORD
    ID[Identity / Guest access ❌] --> ORD
    ORD --> PAY[Payments ❌]
    PAY --> DAR[Daraja adapter ❌]
    ADM[Administration ❌] --> ORD
    ADM --> PAY
    FE[Frontend ✅ demo] --> ADAPTER[Compatibility adapter]
    ADAPTER -.-> CAT

    MONEY[Money kernel ✅ D1] -. shared by .-> PR
    MONEY -. shared by .-> ORD
    MONEY -. shared by .-> PAY
```

Design dependencies can proceed in parallel. Implementation dependencies are the arrows. The smallest coherent rule set before commerce implementation remains: authoritative amount, delivery quote, reservation/no-reservation policy, guest ownership, payment acceptance policy.

---

## 6. Database Assessment

- PostgreSQL 18.1 locally; Drizzle ORM; `pg` pool; forward-only SQL migrations under `backend/drizzle`, applied by an advisory-locked CLI step.
- Conventions: stable `text` IDs for catalogue identity, UUIDs for generated records, `timestamptz`, CHECK constraints, partial/unique indexes, `RESTRICT` for financial/history references.
- Current schema: Catalogue only (products, categories, images, tags, zones, legacy snapshots, audit events).
- **D1 added no schema change.** The Money kernel is pure TypeScript; no table or migration is justified.
- Orders, payments, inventory and delivery tables remain M2 work and require owner policy approval. No migration was created.

---

## 7. Security Assessment

| Control | State |
|---|---|
| Administrative access | Deny-all; no auth/RBAC until B2 |
| Public API exposure | Published + verified products only; allowlisted DTO |
| Secrets | Server-side env only; no M-Pesa credentials present |
| Payment trust | Documented: callbacks unsigned; STK Query outcome-only; statement needed for settlement |
| Input validation | Zod at boundaries |
| SQL safety | Drizzle parameterized queries |
| CORS / headers | Explicit allowlist; Helmet |
| Trusted proxy | Explicit hop count; default off |
| Logging | Redaction + allowlisted error summaries |
| Money arithmetic | Integer minor units; safe-integer validation; no floats |
| ASVS assessment | Not performed |
| Penetration test | Not performed |

Residual risks: no authentication exists; unsigned callbacks (when payments exist); no legal/privacy review; unverified commercial data.

---

## 8. Testing Strategy

| Layer | Tooling | Status |
|---|---|---|
| Backend unit | `node:test` + `tsx` | Executed: 44/44 |
| Backend integration | Real PostgreSQL via guarded test DB | Last full run 65/65; not re-run after the Money unit |
| Frontend build | Vite | Executed: passed |
| Frontend unit/component | None (no runner) | Blocked by owner test-runner decision |
| Browser interaction | OpenCode browser | Routes, CTAs, carousel, cart, wishlist and keyboard executed; pointer hover blocked by a hit-test tool failure |
| Live CSS contract | Browser stylesheet inspection | Executed for hover and CTA rules |
| Provider sandbox | Daraja | Not executed |

Rule: mocked tests never prove PostgreSQL concurrency; static inspection never proves hover or screen-reader behaviour.

---

## 9. Owner Decision Register

| Decision | Why it matters | Recommendation | Needed by |
|---|---|---|---|
| BD-01 commercial authority | Who approves commercial facts | Clarify in writing | Now |
| BD-02 prices / BD-03 VAT | Payable total | Verify with accountant | Pricing |
| BD-04 selling units / BD-05 SKU | Line semantics | Each, optional SKU | Pricing/Catalogue |
| UD-03/04 stock meaning/enforcement | Availability | Reserve + block if maintainable | Inventory |
| BD-06 stocktake | Opening balances | Signed physical count | Inventory |
| BD-07/UD-05 backorders | Overselling | Disabled | Inventory |
| BD-27 reservation duration | Stock hold | 60-minute cap | Inventory |
| BD-11–14 delivery | Fee/coverage | Owner values | Delivery |
| BD-15/16 payments/Daraja | Provider | M-Pesa first; sandbox credentials | Payments |
| BD-17 admin roles | Permissions | 3–4 roles | B2 |
| BD-18 guest retrieval | Privacy | Token + magic link | Orders |
| BD-19 cart merge | Sync rule | Max + notice or prompt | Cart |
| BD-22/23 cancellation/refunds | Order lifecycle | Define before payments | Orders/Payments |
| BD-26 acceptance evidence | Settlement | Keep A/B; default safe | Payments |
| BD-28 privacy counsel | Compliance | Engage | Production |
| A11Y-05 palette / A11Y-23 test runner | Accessibility | Owner decisions | D1 follow-up |

## 10. D1 Implementation Scope

| Unit | Scope | Out of scope |
|---|---|---|
| D1-A | Global pointer-hover link interaction: soft glow only; no hard ring, underline or hover border; focus-visible separate; disabled excluded; touch excluded; reduced motion respected | Reworking every component hover style |
| D1-B | Money kernel: KES integer cents, exact decimal parsing, whole-shilling STK conversion, formatting, addition, bounds | Prices, tax, discounts, payment implementation |
| D1-C | Discovery, documentation, verification record | D2+ capabilities |

## 11. Acceptance Criteria

| Unit | Criteria | Evidence | Status |
|---|---|---|---|
| D1-A | Live CSS hover rule has a single blurred shadow and no 1px ring | Browser stylesheet inspection | **PASS** |
| D1-A | No `:hover` underline rule for the CTA; focus-visible underline remains | Browser stylesheet inspection | **PASS** |
| D1-A | Disabled/ARIA-disabled controls excluded | CSS selector inspection | **PASS** |
| D1-A | Production build succeeds | Vite build | **PASS** |
| D1-A | Pointer hover visually verified | Browser hover automation | **BLOCKED (tooling)** |
| D1-B | Exact parsing, bounds, whole-shilling rejection | 7 unit tests | **PASS** |
| D1-B | TypeScript strict check | `tsc` | **PASS** |
| D1-C | Report and registers updated | This document | **PASS** |

---

## 12. Implementation Record

| ID | File | Change | Reason |
|---|---|---|---|
| D1-IMP-01 | `src/index.css` | Removed the 1px ring from the global hover glow | The hard edge could read as a hover border |
| D1-IMP-02 | `src/index.css` | CTA underline reveal now applies on `:focus-visible` only | Pointer hover must show glow only |
| D1-IMP-03 | `src/pages/Home.jsx`, `src/pages/Cart.jsx`, `src/components/filters/FilterSidebar.jsx`, `src/components/filters/sidebar/TagFilter.jsx` | Removed hover underlines and the tag hover border | Owner hover requirement |
| D1-IMP-04 | `backend/src/shared/money.ts` | Added exact KES money kernel | Shared commerce primitive, no policy |
| D1-IMP-05 | `backend/tests/unit/money.test.ts` | 7 tests | Verify exact arithmetic and provider boundaries |

---

## 13. Verification Results

| Check | Result |
|---|---|
| Frontend production build | **PASSED** (14.30 s) |
| Backend typecheck | **PASSED** |
| Backend unit suite | **44/44 passed** |
| Backend full suite | Not re-run; previous 65/65 |
| Live CSS: hover glow | Single `0 0 18px` shadow; no ring |
| Live CSS: CTA underline | `:focus-visible` only; no `:hover` rule |
| Browser routes / CTAs / carousel / cart / wishlist / keyboard (earlier in session) | Passed |
| Pointer hover automation | **BLOCKED** (`DOM.getNodeForLocation`) |
| Reduced motion / zoom / print / screen reader | Not executed |
| GitHub Actions | Not executed |
| Daraja sandbox | Not executed |

## 14. Outstanding Defects and Limitations

A11Y-05 (palette), A11Y-23 (test runner), pointer-hover evidence, reduced-motion/zoom/print/AT verification, frontend API cutover, absent commerce modules, unverified commercial data, unexecuted CI, untested Daraja, historical documentation sections.

## 15. Recommendation

The D1 foundation units are complete and verified to the extent possible in this environment. The next engineering phase should be owner review followed by D1 demonstration polish under the approved brand direction. Commerce module implementation should wait for owner policies. This is not authorization to proceed to D2.

**Stopping here. No commit or push was made.**
