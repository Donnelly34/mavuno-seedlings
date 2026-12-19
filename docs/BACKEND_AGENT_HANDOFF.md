# Backend Agent Handoff

> **Current status (17 December 2026): DRAFT briefing.** Repository-state statements below may be historical.
>
> **Current governing position**
> - Branch `feat/backend-foundation`, HEAD `9391978…`, Node v24.13.0. The B0/B1 implementation is present in the working tree but **uncommitted**; the owner has not authorized a commit.
> - Owner-approved directions exist (D-18/D-19/D-20 and the stack). **No ADR has been accepted.** Read `ARCHITECTURE_DECISION_RECORD.md` and `DECISION_TO_CODE_TRACEABILITY.md`.
> - The implemented stack is Fastify 5 + TypeScript + Drizzle + `pg` + PostgreSQL, with `node:test` (via `tsx`).
> - Administrative catalogue routes are deny-all until B2; there is no authentication or RBAC.
> - The frontend still consumes legacy catalogue data. A compatibility adapter exists and is tested, but it is **not consumed** and no frontend API integration has been verified.
> - Prices, stock, ratings, images and horticultural data remain unverified; they are quarantined in `legacy_catalogue_snapshots` on the backend.
> - Re-inspect the repository before acting. Do not trust this briefing over actual code.

**Project:** Mavuno Seedlings
**Document:** `BACKEND_AGENT_HANDOFF.md`
**Phase:** 2 → 4 (handoff for future backend implementation)
**Status:** DRAFT
**Date:** 15 December 2026
**Audience:** A separate AI engineering agent (or human engineer) implementing the backend

---

## 1. How to Use This Briefing

You are being handed a frontend-only e-commerce project and a documentation set describing a proposed backend. **The documentation is a proposal, not a mandate.** The repository is the source of truth.

Before writing any code:

1. Inspect the repository yourself (§4).
2. Compare what you find with this briefing.
3. Report contradictions instead of silently choosing one.
4. Obtain owner decisions for blocking questions (§9).
5. Propose a plan for approval.

If repository evidence contradicts this document, **the repository wins** and the document must be corrected.

## 2. Project Overview

Mavuno Seedlings is a Kenyan horticultural e-commerce storefront selling fruit-tree seedlings to farmers, landscapers and home gardeners. The current product is a React single-page application with a local 53-product catalogue, client-side cart/wishlist, and a non-functional checkout UI. The business goal is a real storefront that can take, pay for and fulfil orders.

## 3. Current Frontend Architecture (verified 15 Dec 2026)

| Area | Facts |
|---|---|
| Stack | React 19, Vite 5, React Router 6, Zustand 4, Tailwind 3, Framer Motion 11, Lucide, simple-icons |
| Entry | `src/main.jsx` → `ThemeProvider` → `App` |
| Routing | `src/App.jsx`: `/`, `/shop`, `/shop/:id`, `/cart`, `/checkout`, `/wishlist`, `/about`, `*`; lazy-loaded pages with Suspense |
| Catalogue | `src/data/products.js` exports `CATEGORIES` (10) and `PRODUCTS` (53) |
| Filtering | `src/store/useFilterStore.js` (category, price, zones, tags, stock, search, sort) + URL sync |
| Persistence | Zustand `persist` in `src/store/useCartStore.js` / `useWishlistStore.js`, storage helpers in `src/store/persistence.js` (localStorage, ID-based, legacy fallback) |
| Cart/wishlist | Reconstructed from the catalogue by product ID; unknown IDs silently dropped |
| Checkout | `src/pages/Checkout.jsx`: 4 UI steps, no validation, no order persistence, no payment |
| Delivery | Hardcoded KES 300 fee, free ≥ KES 2,000, three counties in a dropdown |
| Design system | `src/design/**` themes/tokens/materials; several modules are empty files |
| Tests | **None** |
| Backend | **None** |

Working tree at handoff: branch `feat/phase-2-catalogue-migration`; uncommitted modifications in `src/hooks/useFilterCounts.js` and `src/pages/Checkout.jsx`; `docs/` untracked. **Treat these as someone else's work.**

## 4. Mandatory Repository Inspection

Read at minimum:

```
package.json
README.md
docs/*.md
src/data/products.js
src/store/useCartStore.js
src/store/useWishlistStore.js
src/store/persistence.js
src/store/useFilterStore.js
src/pages/Shop.jsx
src/pages/ProductDetail.jsx
src/pages/Cart.jsx
src/pages/Checkout.jsx
src/pages/Wishlist.jsx
src/pages/Home.jsx
src/components/product/ProductCard.jsx
src/components/product/ProductGrid.jsx
src/components/filters/**
src/hooks/useFilterCounts.js
src/hooks/useURLSync.js
src/App.jsx
```

Also check: `git status`, `git log --oneline`, `git diff`, and whether tests exist. Do not assume the briefing is current.

Useful commands (verify before use):

```
npm install
npm run dev
npm run build
npm run preview
```

## 5. Existing Catalogue Structure (verified)

```
PRODUCTS: 53 records, each {
  id, name, category, price, botanicalName, description, growingGuide,
  heightAtDelivery, climateZones[], stock, rating, reviewCount, tags[], image
}
CATEGORIES: 10 records { id, label, emoji, color }
```

- IDs are unique and category-prefixed (`av-001` ... `tr-011`).
- No duplicate IDs, names or botanical strings.
- Five image URLs are shared by two products each.
- All fields are present and typed, but price/stock/rating/reviews/botanical accuracy are **unverified**.
- 14 modules import the catalogue directly (2 are dead code). See `PRODUCT_CATALOGUE_AUDIT.md`.

## 6. Decision Status: Approved vs Proposed vs Unresolved

### Approved decisions

**None recorded as of 15 December 2026.** The repository contains no owner-approved architecture decisions.

### Documented proposals (NOT approved)

- Modular monolith backend (ADR-001).
- PostgreSQL (ADR-002).
- REST API (ADR-003).
- Legacy product IDs preserved (strongly recommended; still an ADR).
- Incremental catalogue migration with a compatibility projection (Strategy B described; not selected).
- Server-authoritative pricing, stock and totals.
- Guest checkout, M-Pesa first, delivery-zone pricing (pending UD-15, UD-12, UD-10/11).
- Role set for administrators.

### Unresolved owner decisions

UD-01 to UD-17 in `BUSINESS_RULES.md` §6. Do not resolve them yourself.

## 7. Domain and Data Design (proposals)

- Canonical product aggregate: `PRODUCT_DOMAIN_MODEL.md`.
- Business entities: `DOMAIN_MODEL.md`.
- Relational schema: `DATABASE_SCHEMA.md`.
- API: `API_SPECIFICATION.md`.
- Business rules: `BUSINESS_RULES.md`.
- Security: `SECURITY_REQUIREMENTS.md`.
- Roadmap: `BACKEND_IMPLEMENTATION_PLAN.md`.
- ADR register: `ARCHITECTURE_DECISION_RECORD.md`.

## 8. Hard Compatibility Requirements

These are contracts you must not break without explicit owner approval:

1. **Product IDs never change.** They are embedded in customers' cart/wishlist localStorage. Removing or renaming one silently discards customer data.
2. **Legacy product shape must remain available** during migration: `category` (string), `price` (number), `image` (string), `climateZones`/`tags` (arrays), `stock`/`rating`/`reviewCount` (numbers).
3. **localStorage keys remain readable:** `mavuno-cart-v2`, `mavuno-wishlist-v2`, with fallbacks `mavuno-cart`, `mavuno-wishlist`. Never clear user storage.
4. **Filter semantics** (AND across types, OR within zones/tags, price inclusive, search fields) must remain identical unless changed deliberately.
5. **Default "featured" order** relies on catalogue array order; preserve it (`sortOrder`) or document the change.
6. **ProductCard's first two tags** depend on tag order.
7. **Delivery constants** KES 300 / free ≥ KES 2,000 are current behaviour, not necessarily approved policy.
8. **No mixed product shapes** in the same render tree. Use one projection boundary.

## 9. Blocking Questions and Open Decisions to Escalate

Do not start stock enforcement, pricing, payments, delivery coverage or admin work until the owner answers the relevant items: UD-03, UD-04, UD-05, UD-06, UD-08, UD-10, UD-11, UD-12, UD-13, UD-15, UD-16.

If the owner does not answer, implement only the parts that do not depend on the decision and record the dependency.

## 10. Prohibited Actions

You must **not**:

- Rewrite the frontend unnecessarily or restyle existing pages.
- Change stable product identifiers or the meaning of existing localStorage keys.
- Invent business rules (fees, coverage, backorders, refunds, currencies).
- Add unnecessary dependencies or frameworks.
- Implement future features (reviews, recommendations, variants, multi-currency, microservices) before they are approved.
- Replace existing functionality without compatibility testing.
- Expose or commit secrets, or put secrets in `VITE_` variables.
- Modify unrelated files.
- Delete or overwrite existing documentation without preserving its content.
- Discard uncommitted working-tree changes or untracked docs.
- Force-push or rewrite git history.
- Run destructive database commands against non-development data.

## 11. Testing Expectations

- Add a frontend test framework if none exists (owner approval for the dependency).
- Unit tests for pricing, stock, order totals and state transitions.
- Integration tests against a real PostgreSQL instance for transactions, concurrency and idempotency.
- Contract tests for API responses and error envelopes.
- Persistence fixtures for every legacy cart/wishlist shape.
- E2E checkout test with the payment sandbox.
- Security tests for authorization, price tampering and webhook forgery.
- Manual browser checklist from `PRODUCT_MIGRATION_PLAN.md` §15.

No feature is "done" without tests.

## 12. Implementation Roadmap (proposal)

R1 must-have: catalogue read API, delivery quote, guest cart, orders with stock integrity, M-Pesa, minimal admin, email notification, backups and observability.

Then R2 (accounts, card, SMS, refunds, richer admin, analytics) and R3 (reviews, recommendations, variants, multi-currency, wholesale, multi-location).

Phases and acceptance criteria: `BACKEND_IMPLEMENTATION_PLAN.md`.

## 13. Technical Constraints

- Node.js and PostgreSQL are candidates; confirm before installing.
- Keep one deployable until a proven need to split.
- All prices, fees and totals are computed server-side.
- Money uses integers, never floats.
- Every stock change is a movement.
- Every money action is idempotent.
- Every admin action is audited.
- No personal or payment data in logs.
- The frontend must keep working during the migration.

## 14. Definition of Done for the Handoff

You have completed the handoff successfully when:

1. A written repository-vs-docs discrepancy report is delivered.
2. Blocking questions are escalated and non-blocking work is planned.
3. The first vertical slice (catalogue read API with parity) is implemented and tested, or a plan is approved for it.
4. No prohibited action was taken.
5. Documentation is updated with real decisions and statuses.

## 15. First Actions Checklist

- [ ] `git status`, `git log --oneline -n 15`, `git diff --stat`
- [ ] Read `package.json` and `src/data/products.js`
- [ ] Read `docs/README.md` and follow the recommended reading order
- [ ] Read `PRODUCT_CATALOGUE_AUDIT.md`, `PRODUCT_MIGRATION_PLAN.md`, `BUSINESS_RULES.md`
- [ ] Confirm the test/build commands available
- [ ] List contradictions between docs and code
- [ ] Ask the owner for decisions on blocking UDs and ADRs
- [ ] Propose a concrete first milestone
- [ ] Do not commit anything until the owner approves the plan

## 16. Related Documents

- `README.md` (documentation index)
- `BACKEND_ARCHITECTURE.md`
- `DOMAIN_MODEL.md`
- `DATABASE_SCHEMA.md`
- `API_SPECIFICATION.md`
- `BUSINESS_RULES.md`
- `SECURITY_REQUIREMENTS.md`
- `BACKEND_IMPLEMENTATION_PLAN.md`
- `ARCHITECTURE_DECISION_RECORD.md`
- `PRODUCT_MIGRATION_PLAN.md`

## 17. Attribution

| Role | Attribution |
|---|---|
| Codewriter | Donnel Muga |
| Editor | Donnel Muga |
| GitHub account owner | Donnelly34 (`https://github.com/Donnelly34`) |
| Repository | Mavuno Seedlings |
| Active branch | `feat/backend-foundation` |

GitHub account ownership identifies repository hosting and maintenance; it does not independently establish legal ownership of the Mavuno business, brand or intellectual property.

## 18. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial handoff briefing. |
| 2026-12-19 | 0.2 | Donnel Muga | Added attribution. Repository-state statements remain governed by the status block at the top. |
