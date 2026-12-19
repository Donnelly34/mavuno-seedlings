# Backend Correction Notice

**Project:** Mavuno Seedlings
**Status:** DRAFT
**Date:** 17 December 2026
**Purpose:** Record which statements in the existing architecture documents are superseded by later technical reconciliation, without overwriting the original documents.

## How to use this notice

The documents listed below were written before the A2-R2, R6 and R6A reconciliations and before the B0 implementation. Where this notice disagrees with a document, **this notice and the technical registers prevail**:

- `docs/DECISION_TO_CODE_TRACEABILITY.md`
- `docs/B0_IMPLEMENTATION_CHANGELOG.md`
- `backend/README.md`

No ADR is accepted by this notice. No business decision is resolved by it.

## Per-document supersession

| Document | Statements superseded | Current position |
|---|---|---|
| `README.md` | Status counts that exclude B0 documents | Additional B0 governance documents exist; all remain DRAFT |
| `BACKEND_ARCHITECTURE.md` | Cart module as optional; Pricing owns price column; Administration owns the audit log; seven-role assumption; worker topology | Hybrid cart is an owner-approved direction (merge policy open). R1 keeps price columns accessed through the Pricing boundary. Audit is platform-owned. Admin roles remain undecided. A worker process is optional in R1. |
| `DOMAIN_MODEL.md` | `verifying` payment state; implied refund flow; undefined session table | `verifying` is a transient worker condition, never a payment state. Refunds are future. Sessions are stored server-side when B2 is implemented. |
| `DATABASE_SCHEMA.md` | Single `reserved` backorder model; `orders.cart_id`; `provider_event_id`; price ownership; illustrative table order | Physical reservation and backorder commitments are separate; `cart_id` is deferred pending the domain decision (not unconditionally removed); STK callbacks use a derived `event_fingerprint`; Pricing owns price writes; migrations must be dependency-ordered. No migrations are created yet. |
| `API_SPECIFICATION.md` | `Authorization: Bearer` for all actors; client-submitted subtotal for delivery quotes; public exact stock; missing filter metadata and guest access | Browser actors use HTTP-only cookie sessions; provider callbacks use network controls plus reconciliation. Delivery quotes are server-priced. Exact stock visibility is undecided. |
| `BUSINESS_RULES.md` | Free delivery ≥ KES 2,000 as if approved; UD-15 entirely unresolved | D-20 supersedes the free threshold: every delivery is charged. Guest checkout + optional accounts are an approved direction; retrieval and verification details remain open. |
| `SECURITY_REQUIREMENTS.md` | Password minimum 12; M-Pesa callbacks signature-verified; seven roles; auth mechanism open | NIST SP 800-63B-4: 15 characters for single-factor passwords, 8 with MFA, no composition or forced rotation. Daraja STK callbacks are unsigned; IP allowlisting constrains origin only. Cookie sessions are an owner-approved direction. Roles remain undecided. |
| `BACKEND_IMPLEMENTATION_PLAN.md` | Server-cart assumption in P3; payment sequencing; no B0 reference | B0 is implemented. Cart direction is hybrid. Payment work follows sandbox verification. |
| `BACKEND_AGENT_HANDOFF.md` | Dirty working tree; untracked docs; "no approved decisions" | The branch `feat/backend-foundation` was clean at `9391978`; B0 exists; owner directions D-18/D-19/D-20 and the stack direction are recorded, but no ADR is accepted. |
| `ARCHITECTURE_DECISION_RECORD.md` | Any implication that ADRs are accepted | ADR-001…012 remain `Proposed`. ADR-006/007/008/009/010 need amendments; new ADRs are proposed for payment acceptance, guest access and outbox. Owner approval is required. |
| `DECISION_TO_CODE_TRACEABILITY.md` | `B0-DEC-01` described the stack as an owner-approved ADR direction | Corrected to owner-expressed preference plus B0 authorization; formal ADR pending. |
| `PRODUCT_CATALOGUE.md`, `PRODUCT_DATA_QUALITY_REPORT.md` | None; unverified labels remain accurate | Prices, stock, ratings, reviews, images and horticultural data remain unverified. |

## M-Pesa evidence categories (authoritative wording)

1. **Callback authenticity:** no cryptographic signature is documented for Daraja STK callbacks. IP allowlisting restricts network origin; it does not authenticate a payment.
2. **Payload validation:** shape and field checks, metadata read by name, decimal amounts parsed exactly.
3. **Provider-side verification:** STK Query confirms the outcome of a prompt identified by `CheckoutRequestID`. It does not return amount, receipt or phone.
4. **Amount/receipt matching:** callback metadata (unsigned) or the M-Pesa statement.
5. **Settlement reconciliation:** M-Pesa statement/portal only.

## Decision provenance

- D-18, D-19, D-20 and the stack directions are **owner-approved directions**, not complete technical specifications.
- The owner has expressed a preference for Fastify + TypeScript + Drizzle + PostgreSQL and authorized B0. That is not an accepted ADR.
- All ADRs remain **Proposed**.
- Business values (delivery rates, prices, VAT, roles, refunds) remain **unresolved**.

## Follow-up

When the owner authorizes document editing, these supersessions should be folded into each document and this notice retired. Until then, it is the single authoritative index of what has changed.
