# Architecture Decision Record

> **Current status (17 December 2026): DRAFT register. NO ADR IS ACCEPTED.**
>
> **Current governing position**
> - ADR-001 to ADR-012 all remain `Proposed`. The owner has approved several *directions* (modular monolith, PostgreSQL, REST, cookie sessions, hybrid cart), but that is not an ADR acceptance.
> - The owner has expressed a stack preference (Fastify + TypeScript + Drizzle + PostgreSQL) and authorized B0. This is a preference/authorization, not an accepted ADR.
> - Amendments are pending for ADR-006 (inventory), ADR-007 (payments), ADR-008 (authentication), ADR-009 (money) and ADR-010 (cart).
> - New ADRs are proposed for payment acceptance policy, guest order access, outbox/worker fencing and catalogue publication integrity.
> - Only the project owner may accept an ADR.

**Project:** Mavuno Seedlings
**Document:** `ARCHITECTURE_DECISION_RECORD.md`
**Phase:** 2 onward
**Status:** DRAFT (register; no decision accepted)
**Date:** 15 December 2026
**Owner:** Project owner (only the owner can mark an ADR Accepted)

---

## 1. Purpose

To maintain a durable register of significant architecture decisions: their context, options, proposed decision, rationale and consequences.

## 2. Scope

Decisions affecting the catalogue model, backend shape, data stores, API style, payments, authentication and migration. Routine implementation choices are not ADRs.

## 3. Status Vocabulary

| Status | Meaning |
|---|---|
| **Proposed** | Documented recommendation awaiting owner decision |
| **Accepted** | Approved by the project owner |
| **Rejected** | Considered and declined |
| **Superseded** | Replaced by a later ADR |
| **Deferred** | Explicitly postponed |

**No ADR in this register is Accepted.** The "Decision" section of each ADR describes a proposal.

## 4. Register

| ID | Title | Status | Blocks | Related |
|---|---|---|---|---|
| ADR-001 | Backend architecture style | Proposed | Backend start | `BACKEND_ARCHITECTURE.md` |
| ADR-002 | Primary database | Proposed | Schema implementation | `DATABASE_SCHEMA.md` |
| ADR-003 | API style | Proposed | API implementation | `API_SPECIFICATION.md` |
| ADR-004 | Product identity and SKU strategy | Proposed | Catalogue canonicalization | `PRODUCT_DOMAIN_MODEL.md` |
| ADR-005 | Catalogue migration strategy | Proposed | Frontend migration | `PRODUCT_MIGRATION_PLAN.md` |
| ADR-006 | Inventory management approach | Proposed | Stock enforcement | `DOMAIN_MODEL.md` |
| ADR-007 | Payment integration approach | Proposed | Checkout | `SECURITY_REQUIREMENTS.md` |
| ADR-008 | Authentication strategy | Proposed | Accounts/admin | `SECURITY_REQUIREMENTS.md` |
| ADR-009 | Money representation | Proposed | Pricing schema/API | `PRODUCT_DOMAIN_MODEL.md` |
| ADR-010 | Cart persistence model | Proposed | Cart API | `API_SPECIFICATION.md` |
| ADR-011 | Ratings and reviews source of truth | Proposed | Product display | `PRODUCT_DATA_QUALITY_REPORT.md` |
| ADR-012 | Product image storage and delivery | Proposed | Media pipeline | `PRODUCT_DOMAIN_MODEL.md` |

---

## ADR-001 — Backend architecture style

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Mavuno has no backend. Expected initial traffic is low; one team; one database; commerce requires transactional consistency across stock, orders and payments.

**Options considered:**

1. Modular monolith (single deployable, explicit modules).
2. Microservices per domain.
3. Serverless functions.

**Decision (PROPOSED):** Modular monolith.

**Rationale:** Simplest transactional model, lowest operational cost, fastest to deliver, preserves the option to extract modules later. Microservices add distributed-transaction and operational complexity with no current justification. Serverless is viable for the API but complicates background jobs, connection pooling and local development.

**Consequences:** Module discipline must be enforced by review; scaling is vertical/horizontal on one service; extraction later requires boundary cleanup.

**Related:** `BACKEND_ARCHITECTURE.md` §5, ADR-002, ADR-003.

---

## ADR-002 — Primary database

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Commerce data is highly relational (orders, payments, line items) and needs transactions, constraints and reliable backups.

**Options considered:**

1. PostgreSQL.
2. MySQL/MariaDB.
3. SQLite.
4. Document database (MongoDB).

**Decision (PROPOSED):** PostgreSQL.

**Rationale:** Strong constraints and transactions, partial/expression indexes, `jsonb` for provider payloads, mature managed offerings and PITR. SQLite is excellent for local development but weak for concurrent multi-instance production writes; document stores make money/order integrity harder.

**Consequences:** Requires operational knowledge and a managed host; migration tooling must be chosen.

**Related:** `DATABASE_SCHEMA.md` §3.

---

## ADR-003 — API style

**Date:** 2026-12-15
**Status:** Proposed

**Context:** The frontend is a React SPA with simple resource reads and transactional commands.

**Options considered:**

1. REST/JSON.
2. GraphQL.
3. tRPC (TypeScript-only RPC).

**Decision (PROPOSED):** REST/JSON with a versioned path.

**Rationale:** Simple caching, broad tooling, easy provider webhooks, understandable contracts for a small team. GraphQL adds schema and authorization complexity with no measured benefit; tRPC couples client and server types and is less friendly to webhooks/third parties.

**Consequences:** Must design pagination/filtering carefully; over-fetching possible; contract tests required.

**Related:** `API_SPECIFICATION.md`.

---

## ADR-004 — Product identity and SKU strategy

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Existing IDs (`av-001`...) are embedded in customers' localStorage. There is no SKU field. Variants are not represented.

**Options considered:**

1. Keep legacy IDs as permanent primary keys; SKU as optional attribute.
2. Generate new IDs and migrate persistence.
3. Composite identity (category + sequence).

**Decision (PROPOSED):** Option 1. Legacy IDs are permanent and opaque. SKU is an optional unique attribute until variants exist, at which point SKU moves to the variant.

**Rationale:** Zero risk of losing persisted carts/wishlists; simplest migration; the format only happens to look meaningful.

**Consequences:** IDs never encode new meaning; renaming a product keeps its ID; admin search must use names/SKU.

**Related:** `PRODUCT_DOMAIN_MODEL.md`, ADR-005.

---

## ADR-005 — Catalogue migration strategy

**Date:** 2026-12-15
**Status:** Proposed

**Context:** 14 modules import the catalogue; no tests exist; cart persistence depends on IDs.

**Options considered:**

1. Big-bang replacement.
2. Incremental migration with a compatibility projection.
3. Dual catalogue behind a feature flag.
4. Backend-first canonical catalogue.

**Decision (PROPOSED):** No strategy selected. Option 2 is described as the lowest-risk candidate for the frontend.

**Rationale:** Without tests, a big-bang change is hard to verify. The projection confines mixed shapes to one boundary. The owner must weigh calendar time and duplication against risk.

**Consequences:** If Option 2 is chosen, temporary duplication and adapter maintenance are accepted; if Option 1, a test suite must exist first.

**Related:** `PRODUCT_MIGRATION_PLAN.md` §17.

---

## ADR-006 — Inventory management approach

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Current `stock` is a number with unknown semantics. Overselling must be prevented if stock is real.

**Options considered:**

1. Mutable stock number only.
2. Balance row + append-only movement ledger.
3. Full multi-location warehouse system.
4. Ledger-only (balance derived each time).

**Decision (PROPOSED):** Option 2 for one location: `inventory_items` balance + `inventory_movements` ledger, reservations, optional backorders.

**Rationale:** Auditable, supports reservations and reconciliation, avoids the complexity of multi-location. Ledger-only is elegant but slower to query; warehouses are unjustified.

**Consequences:** Every stock change must go through the Inventory module; drift between ledger and balance must be monitored; multi-location later requires a `location_id`.

**Related:** `DOMAIN_MODEL.md` §6.4–6.5, `DATABASE_SCHEMA.md` §6.2.

---

## ADR-007 — Payment integration approach

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Kenyan customers primarily expect M-Pesa. Card payment may be needed for international or premium buyers. Checkout is currently UI-only.

**Options considered:**

1. M-Pesa Daraja only.
2. M-Pesa + hosted card provider.
3. Aggregator (one provider for both).
4. Pay on delivery only.

**Decision (PROPOSED):** Start with M-Pesa via Daraja behind a provider adapter; evaluate a hosted card provider (or aggregator) later. Pay-on-delivery only if the owner approves. **Providers are not selected (UD-12).**

**Rationale:** M-Pesa is the dominant local method; hosted card fields keep PCI scope minimal; the adapter prevents lock-in.

**Consequences:** STK push requires callback handling, reconciliation and idempotency; Daraja sandbox testing is mandatory; provider fees affect pricing.

**Related:** `SECURITY_REQUIREMENTS.md` §13, `API_SPECIFICATION.md` §14.6–14.7.

---

## ADR-008 — Authentication strategy

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Customers may check out as guests; administrators need strong protection. No auth exists.

**Options considered:**

1. Server sessions with httpOnly cookies.
2. JWT access + refresh tokens.
3. Managed identity provider.

**Decision (PROPOSED):** No mechanism selected. Evaluate option 1 for both customer and admin flows (with CSRF protection and MFA for admins) because server-side revocation is simple in a monolith.

**Rationale:** Sessions are easy to revoke and don't require token-storage decisions in the browser. JWTs suit distributed services, which are not justified yet.

**Consequences:** If the SPA and API are on different sites, cookie `SameSite`/CORS must be designed carefully; if tokens are chosen, refresh rotation and revocation lists are required.

**Related:** `SECURITY_REQUIREMENTS.md` §6–9.

---

## ADR-009 — Money representation

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Current prices are whole KES numbers. Payments may require cents, and arithmetic must never lose precision.

**Options considered:**

1. Integer minor units + currency code (`bigint`).
2. Decimal major units (`numeric(12,2)`).
3. Floating point (rejected).

**Decision (PROPOSED):** Option 1 in storage and API (`{ amountMinor, currency }`), with an adapter that converts to the legacy whole-KES number for existing components.

**Rationale:** Integers avoid rounding errors; currency is explicit; legacy display is preserved by conversion.

**Consequences:** Every display and form must convert; the legacy `price * quantity` arithmetic stays correct only through the adapter; KES has 2 decimal places by ISO 4217 but M-Pesa charges whole shillings.

**Related:** `PRODUCT_DOMAIN_MODEL.md` §5.4, `DATABASE_SCHEMA.md`.

---

## ADR-010 — Cart persistence model

**Date:** 2026-12-15
**Status:** Proposed

**Context:** The current cart is client-side and ID-based. A backend could keep it, take it over, or hybridize.

**Options considered:**

1. Keep client cart until checkout; server validates submitted lines.
2. Server-authoritative cart from the first "add to cart".
3. Hybrid: guest cart client-side, server cart for authenticated customers.

**Decision (PROPOSED):** No option selected. Option 1 is the smallest change for R1; Option 2 gives consistency across devices; Option 3 adds complexity but best UX for accounts.

**Rationale:** Every option can reuse the same product IDs. The choice depends on UD-15 (accounts) and how much cart consistency the owner wants.

**Consequences:** Option 1 keeps localStorage as a semi-trusted input; Option 2 requires merging existing local carts into server carts; all options require server revalidation.

**Related:** `API_SPECIFICATION.md` §13.2, `PRODUCT_MIGRATION_PLAN.md` §10–11.

---

## ADR-011 — Ratings and reviews source of truth

**Date:** 2026-12-15
**Status:** Proposed

**Context:** Ratings (4.3–4.9) and review counts (7–312) are static catalogue values with no reviews behind them. Their authenticity is unknown (UD-01).

**Options considered:**

1. Keep static values as-is.
2. Keep but label as illustrative.
3. Remove until a review system exists.
4. Build a verified-review system now.

**Decision (PROPOSED):** No source-of-truth decision. Recommendation: do not display unverified values as if they were real; decide between labelling and removal with the owner, and defer a review system to R3.

**Rationale:** Displaying fabricated social proof is a trust and potential consumer-protection issue. Building reviews now expands scope before the catalogue is verified.

**Consequences:** ProductCard and ProductDetail display logic changes; sorting by rating loses meaning if removed; the backend `rating_average` cache stays nullable.

**Related:** `PRODUCT_DATA_QUALITY_REPORT.md` §4, §7.

---

## ADR-012 — Product image storage and delivery

**Date:** 2026-12-15
**Status:** Proposed

**Context:** All 53 products use single Unsplash URLs; five are duplicated; accuracy is unverified (UD-09).

**Options considered:**

1. Keep external Unsplash URLs.
2. Owner-supplied images in object storage + CDN.
3. Third-party image service.

**Decision (PROPOSED):** Option 2 when the owner provides real seedling images: object storage (S3-compatible) with a CDN, validated uploads, and a media table. Keep placeholders until then, clearly labelled.

**Rationale:** External placeholders can disappear or change; real imagery is a business asset; storage + CDN is standard and cheap.

**Consequences:** Requires an upload/admin pipeline, storage credentials and image processing; cart/order snapshots must keep historical image URLs.

**Related:** `PRODUCT_DOMAIN_MODEL.md` §5.5, `SECURITY_REQUIREMENTS.md` §10.

---

## 5. Open Questions

- Which ADRs will the owner accept before backend work starts?
- Are any decisions urgent enough to accept provisionally?
- Who besides the owner has authority to accept ADRs?

## 6. Related Documents

- `BACKEND_AGENT_HANDOFF.md`
- `BACKEND_ARCHITECTURE.md`
- `PRODUCT_MIGRATION_PLAN.md`
- `BUSINESS_RULES.md`
- `SECURITY_REQUIREMENTS.md`

## 7. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial ADR register (12 proposed decisions). |
