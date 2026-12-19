# Decision-to-Code Traceability Register

**Project:** Mavuno Seedlings
**Phase:** B0 backend foundation
**Status:** DRAFT
**Date:** 17 December 2026
**Owner:** Project owner

This register records where every unresolved business decision lives in the
B0 codebase, what is implemented there today, and what must never be assumed
before approval. No decision is approved by this document.

**Legend**

- `BOUNDARY ONLY`: an interface/comment exists; no policy is selected.
- `SAFE DEFAULT`: implemented default is the most restrictive option.
- `DEFERRED`: does not affect B0; future module location is named.
- `PENDING`: awaiting owner/client input.

| Decision ID | Decision | Status | Source | Code location / boundary | Expected responsibilities | Implemented in B0 | Outstanding work | Blocking consequence | Approval dependency |
|---|---|---|---|---|---|---|---|---|---|
| BD-01 | Commercial authority | PENDING | BUSINESS_RULES §6 | None (governance) | Written authority record | None | Identify who may approve commercial decisions | Commercial approvals are provisional | Owner/client |
| BD-02 | Product pricing authority | PENDING | BUSINESS_RULES §6 | Future Pricing (B1) | Price read/write, history | None | Verify/approve all 53 prices | Real orders cannot be priced authoritatively | Owner/accountant |
| BD-03 | VAT and tax | PENDING | BUSINESS_RULES §6 | Future Pricing/Orders | Tax calculation, invoice display | None | Determine inclusive/exclusive/none | Checkout totals and receipts | Owner/accountant |
| BD-04 | Selling units | PENDING | BUSINESS_RULES §6 | Future Catalogue/Cart | Unit of measure, quantity rules | None | Define each/bulk/tiers | Cart and order line shape | Owner |
| BD-05 | SKU policy | PENDING | BUSINESS_RULES §6 | Future Catalogue | Nullable unique SKU | None | Confirm owner SKUs | Admin and inventory reconciliation | Owner |
| BD-06 | Stocktake and opening inventory | PENDING | BUSINESS_RULES §6 | Future Inventory; commented in `src/shared/policies/inventory-policy.ts` | Signed stocktake import | Boundary comment only | Physical count and approval | Production stock cannot be opened | Owner/nursery |
| BD-07 | Backorders | PENDING | BUSINESS_RULES §6 | `src/shared/policies/inventory-policy.ts` | Backorder allowance and limit | `DisabledBackorderPolicy` (SAFE DEFAULT) | Approve policy and limit | Backorders remain unavailable | Owner |
| BD-08 | Product images and rights | PENDING | BUSINESS_RULES §6 | Future Catalogue/media | Image pipeline and rights | None | Owner-supplied/authorized images | Placeholder imagery remains | Owner |
| BD-09 | Ratings and reviews | PENDING | BUSINESS_RULES §6 | Future Catalogue/Reviews | Rating source and display | None | Decide authenticity/removal | Misleading social proof | Owner |
| BD-10 | Testimonials | PENDING | BUSINESS_RULES §6 | Frontend content (not backend) | Authorization record | Not applicable | Confirm consent | Marketing accuracy | Owner |
| BD-11 | Delivery zones | PENDING | BUSINESS_RULES §6 | `src/shared/policies/delivery-pricing.ts` | `resolveZone(county)` | BOUNDARY ONLY; null = unserviceable | Approved zone data | Checkout cannot price delivery | Owner/client |
| BD-12 | Delivery rates | PENDING | BUSINESS_RULES §6 | `src/shared/policies/delivery-pricing.ts` | `calculate(lines, zone)` | BOUNDARY ONLY; throws | Approved fee data | Checkout cannot price delivery | Owner/client |
| BD-13 | Delivery coverage | PENDING | BUSINESS_RULES §6 | `src/shared/policies/delivery-pricing.ts` | County → zone mapping | BOUNDARY ONLY; unserviceable default | Approved county list | Delivery promises | Owner/client |
| BD-14 | Delivery surcharges | PENDING | BUSINESS_RULES §6 | `src/shared/policies/delivery-pricing.ts` | Surcharge calculation | BOUNDARY ONLY | Approved rules | Incomplete fees | Owner/client |
| BD-15 | Payment methods | PENDING | BUSINESS_RULES §6 | Future Payments (B5) | Provider adapters | None | Approve M-Pesa/card/POD | Checkout payment | Owner |
| BD-16 | Daraja credentials and integration | PENDING | BUSINESS_RULES §6 | Future Payments; environment | Secrets and shortcode | None | Credentials and sandbox | Live M-Pesa | Owner |
| BD-17 | Administrative roles | PENDING | BUSINESS_RULES §6 | `src/shared/policies/authorization.ts` | `can(actor, permission)` | `DenyAllAuthorizationPolicy` (SAFE DEFAULT) | Approve role set and matrix | Admin features cannot be exposed | Owner |
| BD-18 | Guest order retrieval | PENDING | BUSINESS_RULES §6 | Future Orders (B4) | Token, magic link, rate limits | None | Approve mechanism | Guest order access | Owner |
| BD-19 | Cart merge | PENDING | BUSINESS_RULES §6 | `src/shared/policies/cart-reconciliation.ts` | `merge(anonymous, authenticated)` | BOUNDARY ONLY; throws | Approve merge rule | Cart synchronisation | Owner |
| BD-20 | Email verification | PENDING | BUSINESS_RULES §6 | Future Identity (B2) | Verification flow | None | Approve requirement | Account activation | Owner |
| BD-21 | Password recovery | PENDING | BUSINESS_RULES §6 | Future Identity (B2) | Reset tokens | None | Approve flow | Account recovery | Owner |
| BD-22 | Order cancellation | PENDING | BUSINESS_RULES §6 | Future Orders; `refund-policy.ts` | Cancellation eligibility | None | Approve policy | Cancellation UX | Owner |
| BD-23 | Refunds | PENDING | BUSINESS_RULES §6 | `src/shared/policies/refund-policy.ts` | `canRefund(request)` | `DenyAllRefundPolicy` (SAFE DEFAULT) | Approve policy and process | Refunds | Owner |
| BD-24 | Hosting budget | PENDING | BUSINESS_RULES §6 | Deployment (no code) | Provider selection | None | Approve budget | Deployment | Owner |
| BD-25 | Operational ownership | PENDING | BUSINESS_RULES §6 | Operations (no code) | Support ownership | None | Assign responsibility | Launch | Owner |
| BD-26 | Payment acceptance policy | PENDING | BUSINESS_RULES §6 | `src/shared/policies/payment-acceptance.ts` | `evaluate(evidence)` | BOUNDARY ONLY; throws | Approve Policy A or B | Automated paid orders | Owner/security |
| BD-27 | Reservation policy | PENDING | BUSINESS_RULES §6 | Commented in `inventory-policy.ts` | Expiry/cap values | None | Approve values | Reservation timing | Owner |
| BD-28 | Privacy counsel and compliance | PENDING | BUSINESS_RULES §6 | Documentation/legal (no code) | Privacy policy, ODPC review | None | Engage counsel | Production launch | Owner/counsel |

## New decisions introduced in B0

| ID | Decision | Why it was not in the existing register | Status | Location |
|---|---|---|---|---|
| B0-DEC-01 | Adopt Fastify + Drizzle + `pg` for the backend foundation | Existing BD register covers business decisions, not tooling; owner expressed this preference during B0 and authorized continuation | OWNER-EXPRESSED PREFERENCE / B0 AUTHORIZATION (formal ADR pending) | `backend/package.json` |
| B0-DEC-02 | Use `tsx` as the dev/test TypeScript runner | Node's native type stripping does not resolve NodeNext `.js` specifiers to `.ts`; compiling tests first is the zero-dependency alternative | PROPOSED / low-impact dev tooling | `backend/package.json` |

## B1 decisions

| ID | Decision | Status | Location |
|---|---|---|---|
| B1-DEC-01 | Catalogue owns identity, classification, media and publication state; Pricing and Inventory own price and stock. | **IMPLEMENTED** | `backend/src/modules/catalogue/**` |
| B1-DEC-02 | Legacy import creates DRAFT/UNVERIFIED products and quarantines price, stock, rating and review count in `legacy_catalogue_snapshots`; per-record hashes detect later source drift without overwriting. | **IMPLEMENTED** | `legacy-import.ts` |
| B1-DEC-03 | A product cannot be published until it is verified and has a primary image; enforced in the service, by a database CHECK, and structurally by a deferred composite FK from `products.primary_image_id` to `product_images(product_id,id)`. | **IMPLEMENTED** | `catalogue-service.ts`, migrations 0001 and 0003 |
| B1-DEC-04 | Administrative catalogue routes use an injected authorization policy; B1 ships deny-all until B2 supplies authentication. | **IMPLEMENTED WITH SAFE PLACEHOLDER** | `index.ts`, `authorization.ts` |
| B1-DEC-05 | Frontend consumer cutover is deferred until Pricing and Inventory APIs exist; a single transitional adapter is added and no existing consumer is changed. | **PARTIALLY IMPLEMENTED**: adapter implemented and tested, **not consumed**, no API integration verified | `src/domain/catalogueAdapter.js` |
| B1-DEC-06 | The public Catalogue API returns an allowlisted public DTO, and the module interface exposes only the application service, not the persistence repository. | **IMPLEMENTED** | `backend/src/modules/catalogue/index.ts`, `backend/src/modules/catalogue/application/public-dto.ts` |

No ADR is accepted by these entries. They require owner review.

## Safety rule

A boundary must fail closed. No default in this codebase may enable a
backorder, accept a payment, price a delivery, merge a cart or grant a
permission until the corresponding decision is approved.
