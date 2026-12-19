# Backend Implementation Plan

> **Current status (17 December 2026): DRAFT roadmap, partially executed.**
>
> **Current governing position**
> - **B0 (backend foundation) is implemented and locally verified.**
> - **B1 (Catalogue vertical slice) is implemented**: schema/migrations, domain, validation, service, Drizzle repository, REST API, deny-all administration boundary with audit events, idempotent legacy import and compatibility adapter. The guarded suite passes 52/52 locally.
> - B1-R1C added database-level publication integrity (deferred constraint trigger) and documentation consolidation.
> - **B2 is next but is not authorized by B1 completion.** It requires separate authorization and owner decisions on accounts, roles, sessions and guest retrieval.
> - Anonymous carts remain browser-managed; only authenticated carts use the server. Cart merge policy is unresolved.
> - Payment, inventory reservation, delivery and admin role designs remain conditional on owner decisions.
> - The GitHub Actions workflow exists but has not been executed.

**Project:** Mavuno Seedlings
**Document:** `BACKEND_IMPLEMENTATION_PLAN.md`
**Phase:** Phase 4 (backend) and beyond
**Status:** DRAFT (PROPOSED plan; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To sequence the backend work from the current frontend-only state to a production-ready commerce service, while separating the **initial production release** from later improvements and future capabilities.

The plan deliberately starts with the smallest coherent production-ready release. It avoids microservices, unnecessary infrastructure and speculative features.

## 2. Scope

Implementation sequencing, dependencies, milestones, deliverables, acceptance criteria and testing requirements for the backend and its frontend integration. Architecture is in `BACKEND_ARCHITECTURE.md`; the briefing for the implementing agent is `BACKEND_AGENT_HANDOFF.md`.

## 3. Planning Principles

1. Decisions before code: unresolved owner decisions block the features they affect.
2. Stabilize before expanding: each phase exits with tests and a demo.
3. Vertical slices: each milestone delivers a working end-to-end path.
4. No premature distribution: one deployable, one database.
5. Money paths are tested first and hardest.
6. Documentation is updated in the same change as code.

## 4. Assumptions (unapproved)

- Node.js and PostgreSQL are selected (ADR-001/ADR-002 are open).
- REST is the API style (ADR-003 open).
- M-Pesa is available at launch (UD-12 open).
- Guest checkout is allowed (UD-15 open).
- A single nursery location (unverified).
- Product IDs remain the legacy IDs.

If any assumption changes, the affected phases are re-estimated.

## 5. Release Definitions

| Release | Goal | Includes |
|---|---|---|
| **R1 — Initial production release** | Take real orders and payments safely | Catalogue API, cart, orders, stock, M-Pesa, delivery quote, minimal admin, notifications (email), security and backups |
| **R2 — Subsequent improvements** | Operate efficiently | Customer accounts, card payments, SMS, refunds workflow, richer admin, analytics basics |
| **R3 — Future capabilities** | Grow | Reviews, recommendations, variants, multi-currency, wholesale, multi-location, search service |

## 6. Phase Plan

Effort sizes: **S** (days), **M** (1–2 weeks), **L** (2–4 weeks), **XL** (more than a month) for a single competent engineer. They are relative, not commitments.

### P0 — Decision and Prerequisite Gate

**Depends on:** nothing.
**Effort:** S.

Deliverables:

- ADR-001, ADR-002, ADR-003, ADR-004, ADR-005, ADR-008, ADR-009 reviewed by the owner.
- UD-03, UD-04, UD-05, UD-08, UD-10, UD-11, UD-12, UD-13, UD-15 answered or explicitly deferred.
- Frontend working tree committed; documentation committed.
- Test framework decision for the frontend (none exists); the zero-dependency `node:test` baseline is proposed in `PRODUCT_MIGRATION_PLAN.md` §18.1.

Acceptance criteria:

- Every ADR has a status (`Accepted` by the owner or `Deferred` with a reason).
- No blocking UD remains undocumented.

### P1 — Backend Foundation

**Depends on:** P0.
**Effort:** M.

Deliverables:

- Backend repository/workspace structure, package manager and TypeScript (or documented JS choice).
- Configuration loader with validated environment variables.
- PostgreSQL connection pool, migration tool and initial migration.
- Health endpoints (`/health/live`, `/health/ready`).
- Structured logging, request IDs, error handler.
- CI: install, lint, type-check, tests, build.
- Docker/local development instructions (if chosen).

Acceptance criteria:

- `npm test` and `npm run build` pass in CI.
- Health endpoints work against a real database.
- No secrets committed.

Testing: configuration validation, health routes, migration up/down.

### P2 — Catalogue Read API

**Depends on:** P1; canonical model approved (ADR-005 at least directionally).
**Effort:** L.

Deliverables:

- Tables: categories, products, images, tags, climate zones and junctions.
- Seed/import script from `src/data/products.js` (53 products, 10 categories, 6 zones, 79 tags).
- Endpoints: `GET /products`, `GET /products/{id}`, `GET /categories`, `GET /products/{id}/availability`.
- Filtering, sorting, pagination per `API_SPECIFICATION.md`.
- Caching headers and ETags.
- Frontend catalogue adapter (compatibility projection) with feature flag or branch strategy.

Acceptance criteria:

- 53/53 products import with parity against `products.js`.
- Filters return the same result sets as the current frontend for the parity matrix.
- Unknown IDs return 404.
- No product ID changed.

Testing: importer idempotency, filter/sort/pagination, contract tests, frontend parity.

### P3 — Identity, Delivery and Cart

**Depends on:** P2; UD-10, UD-11, UD-15.
**Effort:** L.

Deliverables:

- Delivery zones seeded from the owner-approved county list with fees.
- `GET /delivery/zones`, `POST /delivery/quote`.
- Guest cart API (create, add, update, remove) plus optional customer auth if approved.
- Session/cookie or token implementation per ADR-008.
- Rate limiting baseline.

Acceptance criteria:

- Cart survives reload and is scoped to the guest token/customer.
- Unserviceable county is rejected with a clear message.
- Quote matches the server-side order calculation exactly.

Testing: cart ownership, quantity limits, delivery quote boundaries (below/at/above free threshold), session expiry.

### P4 — Inventory, Orders and Stock Integrity

**Depends on:** P3; UD-03, UD-04, UD-05.
**Effort:** L.

Deliverables:

- Inventory items and movement ledger.
- Reservation on payment initiation; release on timeout/cancel; commit on payment success.
- `POST /orders` with server pricing, totals, idempotency and order numbers.
- Order status history.
- `GET /orders`, `GET /orders/{id}`, cancellation rules.
- Concurrency tests.

Acceptance criteria:

- Concurrent checkouts cannot oversell (proved by a concurrency test).
- Totals equal `subtotal + delivery`.
- Replaying an idempotency key returns the same order.
- Failed payment releases the reservation.

Testing: row-lock contention, idempotency, reservation expiry, price authority, order snapshots.

### P5 — Payments (M-Pesa first)

**Depends on:** P4; UD-12.
**Effort:** L.

Deliverables:

- Payment provider adapter (sandbox first).
- STK push initiation endpoint.
- Verified callback endpoint with unique event storage.
- Reconciliation job for missed callbacks.
- Payment status endpoint.
- Sandbox test numbers and a documented manual test script.

Acceptance criteria:

- Forged callbacks are rejected.
- Replayed callbacks change nothing.
- A successful sandbox payment moves the order to `paid` exactly once.
- A failed/timeout payment releases stock.

Testing: signature verification, replay, timeout, reconciliation, amount mismatch.

### P6 — Administration and Notifications

**Depends on:** P2–P5; UD-13.
**Effort:** L.

Deliverables:

- Admin authentication with MFA and RBAC.
- Admin endpoints: products, images, inventory adjustments, order queue/status, delivery zones, audit log.
- Email notification on order placed/paid (SMS optional later).
- Audit logging for every privileged action.

Acceptance criteria:

- Unauthorized roles are denied on every endpoint (tested per role).
- Stock adjustments create movements and audit entries.
- Order status can only follow the state machine.
- Emails send from staging with redacted content.

Testing: RBAC matrix, audit completeness, status transitions, notification retries.

### P7 — Security and Operational Hardening

**Depends on:** P5, P6.
**Effort:** M–L.

Deliverables:

- Security headers, CORS, rate limits, input schemas.
- Secret management per environment.
- Backups with point-in-time recovery and a restore drill.
- Metrics, alerts, dashboards (minimal).
- Load smoke test.
- Privacy policy and legal review.
- External security review/penetration test if budgeted.

Acceptance criteria:

- Restore from backup performed successfully in staging.
- Security checklist from `SECURITY_REQUIREMENTS.md` signed off.
- No high-severity findings open.

Testing: restore drill, header scan, dependency audit, abuse cases.

### P8 — Launch Readiness (R1)

**Depends on:** P7.
**Effort:** S–M.

Deliverables:

- Production environment, domain, TLS.
- Real M-Pesa credentials and a controlled live test order.
- Runbook: deploy, rollback, incident, payment reconciliation.
- Support process for failed orders.
- Final browser/device checklist.

Acceptance criteria:

- One real end-to-end order paid, fulfilled and reconciled.
- Rollback demonstrated.
- Owner signs off.

## 7. Milestones

| Milestone | Phases | Outcome |
|---|---|---|
| M0 | P0 | Decisions and repository hygiene approved |
| M1 | P1–P2 | Backend running; catalogue served with parity |
| M2 | P3–P4 | Cart, stock and orders working safely |
| M3 | P5 | M-Pesa sandbox payment end-to-end |
| M4 | P6 | Admin operations and notifications |
| M5 | P7 | Security and backups verified |
| M6 | P8 | R1 live |

## 8. R1 Scope Summary

**Must (R1):** catalogue API, delivery quote, guest cart, orders, stock integrity, M-Pesa, minimal admin, email notification, backups, observability, security baseline.

**Should (R1 if capacity):** customer accounts, wishlist sync, SMS, refund workflow.

**Won't (deferred):** card payments, reviews, recommendations, variants, multi-currency, wholesale tiers, multi-warehouse, analytics dashboards, microservices, Kubernetes.

## 9. Testing Strategy

| Layer | Tooling (proposed) | Coverage |
|---|---|---|
| Unit | Vitest/Jest | Pricing, stock rules, state machine, validators |
| Integration | Test PostgreSQL (container or dedicated schema) | Repositories, transactions, concurrency, idempotency |
| API contract | Supertest + schema snapshots | Status codes, envelopes, error codes |
| Frontend parity | `node:test` (Node 24 built-in) for non-JSX logic; Vitest only if component tests are approved | Legacy projection, filters, persistence fixtures |
| E2E | Playwright | Browse → cart → checkout → sandbox payment → order |
| Security | Manual + scanner | Authz matrix, tampering, webhook forgery |
| Accessibility | axe (optional) | Key storefront pages |

No testing framework exists in the frontend today; adding one is a prerequisite.

## 10. Definition of Done (per phase)

- Code reviewed and merged.
- Tests written and passing.
- Documentation updated (this plan, API spec, schema, ADRs as needed).
- No unresolved high-severity security issue.
- Demo recorded or reproducible.
- Rollback described.

## 11. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Owner decisions delayed | Schedule | P0 gate; document deferred decisions |
| Payment integration complexity | Schedule | Sandbox-first, provider adapter, reconciliation |
| Unverified catalogue data | Wrong orders | Keep data unverified until owner signs off |
| No frontend tests | Regressions | Add Vitest before integration |
| Scope creep | Delay | R1 must-list is fixed; everything else is R2/R3 |
| Single engineer/bus factor | Risk | Documentation and handoff (this doc set) |

## 12. Open Questions

- Which ADRs will the owner accept at P0?
- Is M-Pesa the only launch payment method?
- Who operates the system after launch?
- Hosting budget and provider?
- Is an external penetration test planned?

## 13. Related Documents

- `BACKEND_ARCHITECTURE.md`
- `API_SPECIFICATION.md`
- `DATABASE_SCHEMA.md`
- `BUSINESS_RULES.md`
- `SECURITY_REQUIREMENTS.md`
- `BACKEND_AGENT_HANDOFF.md`
- `ARCHITECTURE_DECISION_RECORD.md`

## 14. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial phased implementation plan. |
| 2026-12-16 | 0.2 | Documentation engineer (AI) | Referenced the Node.js built-in test baseline for frontend parity work. |
