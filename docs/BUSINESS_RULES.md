# Business Rules

> **Current status (17 December 2026): DRAFT (mixed confirmed behaviour, proposals and unresolved decisions).**
>
> **Current governing position**
> - **D-20 supersedes the free-delivery threshold.** Every delivery is chargeable; there is no free-delivery threshold. The KES 300 / free ≥ KES 2,000 constants still exist in `Cart.jsx` and `Checkout.jsx` and are a pending frontend correction, not approved policy.
> - D-18, D-19 and D-20 are **owner-approved directions**. Guest retrieval, cart merge, delivery zones/rates/coverage and surcharges remain unresolved.
> - Backorders are disabled by default; stock semantics remain unresolved.
> - Payment acceptance (BD-26) is unresolved. No payment may be treated as accepted automatically without the owner-approved policy.
> - Administrative roles are not decided; the implemented boundary denies all administrative catalogue actions until B2.
> - Confirmed frontend behaviour below describes what the code does today, not what the business has approved.

**Project:** Mavuno Seedlings
**Document:** `BUSINESS_RULES.md`
**Phase:** Phase 2 (data modelling) → Phase 5 (commerce)
**Status:** DRAFT (mixed: confirmed behaviour, proposals, unresolved decisions)
**Date:** 15 December 2026
**Owner:** Project owner (every business decision requires owner approval)

---

## 1. Purpose

To record the rules that govern selling, stock, pricing, delivery, payment, cancellation and refunds, and to keep unresolved owner decisions visible instead of silently resolving them in code or documentation.

## 2. Scope

Frontend-observed behaviour and proposed backend commerce rules. It does not define security controls (`SECURITY_REQUIREMENTS.md`) or API shapes (`API_SPECIFICATION.md`).

## 3. How to Read This Document

| Status | Meaning |
|---|---|
| **CONFIRMED** | Directly observed in the repository source |
| **PROPOSED** | A recommendation awaiting owner approval |
| **UNRESOLVED** | An owner decision is required; no behaviour should be assumed |
| **FUTURE** | Explicitly out of scope for the first production release |

A CONFIRMED rule describes what the code does, **not** what the business should do. Several confirmed behaviours are placeholders that must not be mistaken for approved policy.

## 4. Confirmed Current Behaviour

| ID | Rule | Evidence | Approval status |
|---|---|---|---|
| BR-C-01 | Delivery is KES 300; free when subtotal ≥ KES 2,000 | `Cart.jsx` lines 11–12; `Checkout.jsx` line 18 (hardcoded) | **UNRESOLVED (UD-10)** |
| BR-C-02 | Delivery fee depends only on subtotal; the county selector does not change it | `Cart.jsx` lines 20–22, 66–73 | **UNRESOLVED (UD-10/UD-11)** |
| BR-C-03 | Cart quantity never drops below 1 | `useCartStore.updateQty` uses `Math.max(1, qty)` | CONFIRMED behaviour |
| BR-C-04 | Cart/wishlist persist in localStorage by product ID, with legacy fallback keys | `persistence.js`, stores | CONFIRMED |
| BR-C-05 | Unknown/removed product IDs are silently discarded on rehydration | `normalizeCartItems`, `normalizeWishlistItems` | CONFIRMED (policy not approved) |
| BR-C-06 | Duplicate cart IDs are merged; wishlist duplicates are dropped | `persistence.js` | CONFIRMED |
| BR-C-07 | Stock does not block adding to cart or placing an order | No stock checks in stores/pages | CONFIRMED (policy not approved) |
| BR-C-08 | Cart and checkout totals are computed in the browser from catalogue prices | `Cart.jsx`, `Checkout.jsx` | CONFIRMED |
| BR-C-09 | Payment options (M-Pesa, card, pay on delivery) are UI only; no payment is processed | `Checkout.jsx` | CONFIRMED |
| BR-C-10 | The order number is random and regenerated on render; no order is persisted and the cart is not cleared | `Checkout.jsx` lines 19, 92–95 | CONFIRMED |
| BR-C-11 | Checkout does not validate contact or delivery fields before advancing | `Checkout.jsx` | CONFIRMED |
| BR-C-12 | Ratings and review counts come from static catalogue values; the reviews tab is a placeholder | `products.js`, `ProductDetail.jsx` | **UNRESOLVED (UD-01)** |
| BR-C-13 | Availability badge: >10 "In Stock", 1–10 "Low Stock", 0 "Out of Stock" | `ProductDetail.jsx` line 65 | CONFIRMED |
| BR-C-14 | "In stock only" filter means `stock > 0` | `useFilterStore.applyFilters` | CONFIRMED |
| BR-C-15 | Filter types combine with AND; multiple zones or tags combine with OR | `useFilterStore.applyFilters` | CONFIRMED |
| BR-C-16 | Search matches product name, botanical name (optional-chained) and description | `useFilterStore.applyFilters` | CONFIRMED |
| BR-C-17 | Default sort `featured` preserves the catalogue array order | `applySorting` default | CONFIRMED |
| BR-C-18 | Best sellers are products tagged `bestseller`, first 6 | `Home.jsx` line 13 | CONFIRMED |
| BR-C-19 | Related products are the first 4 in the same category | `ProductDetail.jsx` line 30 | CONFIRMED |
| BR-C-20 | Wishlist toggles by product ID and is rebuilt from the current catalogue | `useWishlistStore`, `persistence.js` | CONFIRMED |
| BR-C-21 | Cart county dropdown offers only Nairobi, Kiambu and Machakos | `Cart.jsx` | **UNRESOLVED (UD-11)** |
| BR-C-22 | The site claims nationwide delivery, 47 counties and business statistics | Home/About/Footer | **UNVERIFIED (UD-14)** |
| BR-C-23 | Contact details appear to be placeholders: phone `+254 700 000 000`, social links `href="#"` | `Footer.jsx` | **UNVERIFIED** |

## 5. Proposed Business Rules

These are recommendations. None is approved and none is implemented.

### 5.1 Availability and stock

| ID | Rule | Status | Depends on |
|---|---|---|---|
| BR-101 | Available stock = `onHand − reserved` (backorder-aware) | PROPOSED | UD-03, UD-05 |
| BR-102 | Stock is enforced at order placement, not while browsing | PROPOSED | UD-04 |
| BR-103 | Backorders are disabled by default and enabled only per product by an owner decision | PROPOSED | UD-05 |
| BR-104 | A payment attempt reserves stock for a limited window (e.g. 30 minutes); expiry releases it | PROPOSED | Payment flow |
| BR-105 | Overselling is prevented by row-level locking during order placement | PROPOSED | — |
| BR-106 | Every stock change is recorded as an inventory movement with a reason and actor | PROPOSED | — |

### 5.2 Pricing and currency

| ID | Rule | Status | Depends on |
|---|---|---|---|
| BR-107 | The server is the only price authority; client-submitted prices are ignored | PROPOSED | — |
| BR-108 | Order lines snapshot the unit price at placement; later catalogue changes do not alter historical orders | PROPOSED | — |
| BR-109 | Currency is KES only in the first release | PROPOSED | UD-08, ADR-009 |
| BR-110 | Price changes are audited | PROPOSED | — |
| BR-111 | Bulk or tiered pricing is not implemented until a business decision defines it | FUTURE | UD-06 |

### 5.3 Ordering and totals

| ID | Rule | Status | Depends on |
|---|---|---|---|
| BR-112 | `total = subtotal + delivery fee`; discounts do not exist in the first release | PROPOSED | — |
| BR-113 | Minimum order value: **no policy defined** | UNRESOLVED | UD-06 |
| BR-114 | One cart converts into at most one order; the cart is marked converted | PROPOSED | — |
| BR-115 | Order creation is idempotent | PROPOSED | — |
| BR-116 | Order items are immutable snapshots (name, SKU, image, price) | PROPOSED | — |

### 5.4 Delivery

| ID | Rule | Status | Depends on |
|---|---|---|---|
| BR-117 | Delivery is offered only to active delivery zones | PROPOSED | UD-11 |
| BR-118 | Delivery fee and free-delivery threshold come from the delivery-zone configuration, not hardcoded constants | PROPOSED | UD-10 |
| BR-119 | Unserviceable counties are rejected at checkout with a clear message | PROPOSED | UD-11 |
| BR-120 | Delivery estimates are informational, not commitments | PROPOSED | — |

### 5.5 Payment

| ID | Rule | Status | Depends on |
|---|---|---|---|
| BR-121 | An order is `paid` only after a verified provider event, never after a client claim | PROPOSED | UD-12 |
| BR-122 | Payment callbacks are idempotent and reconciled against the provider | PROPOSED | UD-12 |
| BR-123 | Pay-on-delivery is allowed only if the owner explicitly approves it | UNRESOLVED | UD-12 |
| BR-124 | Card data is never stored by Mavuno | PROPOSED | Security |

### 5.6 Order lifecycle

| ID | Rule | Status |
|---|---|---|
| BR-125 | Status transitions follow the documented state machine only (`DOMAIN_MODEL.md` §7) | PROPOSED |
| BR-126 | Every transition records actor, timestamp and reason | PROPOSED |
| BR-127 | Delivered orders are terminal except for refunds | PROPOSED |

### 5.7 Cancellation and refunds

| ID | Rule | Status |
|---|---|---|
| BR-128 | Customers may cancel before dispatch; after payment a refund record is required | PROPOSED |
| BR-129 | Cancellation after dispatch is a return, not a cancellation | PROPOSED |
| BR-130 | Refund policy (timeframe, partial refunds, restocking fee) | **UNRESOLVED — owner decision required** |
| BR-131 | A refund returns stock only when goods are physically returned | PROPOSED |

### 5.8 Reviews and marketing

| ID | Rule | Status |
|---|---|---|
| BR-132 | Ratings must derive from verified reviews once a review system exists | FUTURE (UD-01) |
| BR-133 | Testimonials may be published only with authorization | UNRESOLVED (UD-02) |
| BR-134 | Marketing statistics must be verified before publication | UNRESOLVED (UD-14) |

## 6. Unresolved Decisions Register

The 13 critical questions from the project brief are preserved below as **UD-01 to UD-13**, plus additional decisions discovered during repository inspection (**UD-14 to UD-17**). None is resolved by this documentation set.

| ID | Question | Why it matters | Technical implications | Needs |
|---|---|---|---|---|
| UD-01 | Are existing product ratings and review counts authentic? | Displayed to customers as social proof | If not, remove/label; review table needed if real reviews are required | Owner |
| UD-02 | Are testimonials genuine and authorized for publication? | Legal/ethical exposure on Home | Remove or replace content | Owner |
| UD-03 | Does stock represent ready-to-ship inventory or the owner's ability to supply? | Drives availability, overselling, reservations | Inventory model, enforcement, backorder flag | Owner / nursery |
| UD-04 | Should customers be prevented from ordering above available stock? | Core commerce policy | Order placement checks, error UX, reservation | Owner |
| UD-05 | Are backorders permitted? | Allows sales beyond stock | `backorder_allowed`, negative availability display | Owner |
| UD-06 | Are products sold individually, in bulk, or in tiers? | Price model and order lines | Unit of measure, quantity tiers, variant model, minimum order | Owner |
| UD-07 | Does the inventory owner maintain official SKUs? | Identity and inventory reconciliation | `sku` unique field or generated codes | Owner |
| UD-08 | Are current prices verified (and do they include VAT)? | Revenue and legal accuracy | Pricing authority, tax handling, currency representation | Owner / accountant |
| UD-09 | Are product images accurate representations of the seedlings? | Customer trust, returns | Image replacement pipeline, gallery model | Owner |
| UD-10 | Are delivery fees and free-delivery thresholds approved? | Revenue per order | Delivery-zone table, server quote | Owner |
| UD-11 | What geographical areas can the business actually serve? | Fulfillment promises | Serviceable-county list, checkout rejection | Owner / logistics |
| UD-12 | Which payment methods will be supported? | Checkout architecture | M-Pesa/card/pay-on-delivery integration choices | Owner |
| UD-13 | What administrative roles and permissions are required? | Security and operations | RBAC role set, admin auth, audit | Owner |
| UD-14 | Are the marketing statistics ("50,000+ seedlings", "1,200+ farmers", "47 counties") verified? | Credibility and accuracy | Content changes; delivery coverage claim | Owner |
| UD-15 | Is guest checkout allowed, or are accounts required? | Identity and order ownership | Customer optional FK, session design | Owner |
| UD-16 | Are product variants (rootstock, age, pot size) required at launch? | Product/cart/inventory identity | Variant table, SKU and inventory relocation | Owner |
| UD-17 | Does a prior `PRODUCT_CATALOGUE.md` exist outside the repository? | Documentation integrity | Reconcile or discard before approval | Owner |

### 6.1 Register Format and Status Vocabulary

Each decision record carries the fields required by the Phase 2 documentation brief: decision ID, question, why it matters, affected application modules, architectural implications, available options, recommended option (only where technically justified), decision owner and current status.

| Status | Meaning |
|---|---|
| `AWAITING OWNER INPUT` | The project owner must decide; technical documentation proceeds on labelled assumptions |
| `AWAITING EXTERNAL VERIFICATION` | An agronomist, lawyer, accountant or provider must verify facts |
| `DEFERRED` | Explicitly postponed to a later phase |
| `RESOLVED` | A decision has been recorded and approved by the owner (none yet) |

Classification vocabulary used in §6.2 and §6.3:

| Code | Class |
|---|---|
| `CIF` | Confirmed implementation fact |
| `UED` | Unverified existing data |
| `PTS` | Proposed technical solution |
| `BOD` | Business-owner decision required |
| `EPV` | External professional verification required |
| `EWR` | Engineering work required |

No decision below has been resolved. Recommended options are technical suggestions, not approvals.

### 6.2 Detailed Decision Records (UD-01 – UD-17)

#### UD-01 — Are existing product ratings and review counts authentic?

- **Why it matters:** They are displayed as social proof on every product card and detail page, and they drive the "Highest Rated" sort. If they are not genuine, they are misleading.
- **Affected modules:** `src/data/products.js`, `ProductCard.jsx`, `ProductDetail.jsx`, `useFilterStore.js` (rating sort), future review system.
- **Architectural implications:** If authentic, a Review entity and aggregate pipeline are required and `rating_average`/`rating_count` become derived. If not, the fields must be labelled or removed and become nullable in the API/schema.
- **Options:** A) keep as-is; B) label as illustrative and keep; C) remove until verified; D) build a verified-review system.
- **Recommended option:** B now, D in R3 if reviews are a business goal. Technically justified: no review source exists today, and a full review system is outside the initial release.
- **Decision owner:** Project owner (with marketing input).
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `UED` + `BOD`; `EWR` if option D.

#### UD-02 — Are testimonials genuine and authorized for publication?

- **Why it matters:** Named quotations are published on the Home page; accuracy and consent carry legal and ethical risk.
- **Affected modules:** `Home.jsx` (testimonials array).
- **Architectural implications:** None in code. If retained, an authorization record is needed; otherwise the content is removed or replaced.
- **Options:** A) remove; B) replace with verified, authorized testimonials; C) keep unchanged (not advisable without consent).
- **Recommended option:** A or B before production. No technical recommendation beyond removal/replacement.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `UED` + `EPV` (authorization).

#### UD-03 — Does `stock` represent ready-to-ship inventory or the owner's ability to supply?

- **Why it matters:** It determines whether a placed order can be promised immediately and how stock is decremented.
- **Affected modules:** `products.js`, `ProductDetail.jsx` (stock badge), `StockToggle.jsx`, `useFilterStore.js`, cart/checkout, future Inventory module.
- **Architectural implications:** A physical count requires reservations and a movement ledger. Supply capacity requires lead times and no reservation. Both requires two separate fields.
- **Options:** A) ready-to-ship count; B) supply capacity; C) both (physical stock + supply capacity).
- **Recommended option:** A if the nursery can maintain accurate counts; otherwise B with an explicit lead time. Not selected.
- **Decision owner:** Project owner / nursery manager.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD` + `UED`.

#### UD-04 — Should customers be prevented from ordering above available stock?

- **Why it matters:** Overselling damages trust and creates refund work; enforcement changes checkout behaviour.
- **Affected modules:** Cart, Checkout, future Orders and Inventory modules.
- **Architectural implications:** Hard blocking requires an atomic reservation transaction and an out-of-stock error contract. Warn-only requires UI messaging but no reservation.
- **Options:** A) no enforcement; B) warn only; C) block at checkout; D) reserve at payment initiation and commit on payment.
- **Recommended option:** D combined with C. Technically justified: only reservation under a row lock prevents overselling under concurrency.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`; `EWR` once approved.

#### UD-05 — Are backorders permitted?

- **Why it matters:** Allows sales beyond stock but risks unfulfillable orders and refunds.
- **Affected modules:** Inventory, product availability badge, checkout.
- **Architectural implications:** A per-product `backorder_allowed` flag, explicit availability messaging, and possibly an "awaiting stock" order state.
- **Options:** A) never; B) per product; C) all products.
- **Recommended option:** A as the default; B only if sourcing is reliable.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`.

#### UD-06 — Are products sold individually, in bulk, or through multiple purchasing tiers?

- **Why it matters:** Defines the unit of sale, minimum quantities, price tiers and the shape of cart and order lines.
- **Affected modules:** Product model, cart, pricing, order items, inventory.
- **Architectural implications:** Pack sizes or tiers imply variants or quantity-break pricing; bulk may require a minimum order value.
- **Options:** A) each only; B) each plus bulk quantity discounts; C) multiple pack sizes (variants); D) wholesale account pricing.
- **Recommended option:** A for the initial release; add B/C only after a pricing rule is defined.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`; `EWR` for tiers or variants.

#### UD-07 — Does the inventory owner maintain official SKUs?

- **Why it matters:** SKUs support reconciliation, supplier communication and barcodes.
- **Affected modules:** Product model, admin, inventory, order snapshots.
- **Architectural implications:** A nullable unique `sku` is compatible with every answer; if variants arrive, SKU moves to the variant.
- **Options:** A) no SKU; B) owner-provided SKUs; C) system-generated codes.
- **Recommended option:** B if they exist; otherwise keep `sku` null and defer generation. Not a blocker.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD` (data availability).

#### UD-08 — Are current prices verified, and do they include VAT?

- **Why it matters:** Revenue accuracy, tax handling, invoices and customer trust.
- **Affected modules:** `products.js`, Cart, Checkout, future Orders and invoicing.
- **Architectural implications:** VAT-inclusive versus exclusive pricing changes order totals and receipt content; the currency unit affects the money representation (ADR-009).
- **Options:** A) verified VAT-inclusive; B) VAT-exclusive with a tax line; C) provisional prices.
- **Recommended option:** Owner and accountant confirm before order persistence; the model can support both, but the display rule must be explicit.
- **Decision owner:** Project owner + accountant.
- **Status:** `AWAITING OWNER INPUT` / `AWAITING EXTERNAL VERIFICATION`
- **Classification:** `UED` + `BOD` + `EPV` (tax).

#### UD-09 — Are current product images accurate representations of the actual seedlings?

- **Why it matters:** Images set expectations; five URLs are shared by different species, so at least one product in each pair is misrepresented.
- **Affected modules:** `products.js`, `ProductCard.jsx`, `ProductDetail.jsx`, `Cart.jsx`, future media pipeline.
- **Architectural implications:** Requires a media table, primary-image constraint and object storage; order items should snapshot the image URL.
- **Options:** A) keep labelled placeholders; B) owner-supplied photos; C) commissioned photography.
- **Recommended option:** Replace duplicated/misrepresenting images first; move to object storage when real assets exist (ADR-012).
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `UED` + `BOD`; `EWR` for the media pipeline.

#### UD-10 — Are current delivery fees and free-delivery thresholds approved?

- **Why it matters:** They directly affect order totals and margin; the current KES 300 / KES 2,000 values are hardcoded and unapproved.
- **Affected modules:** `Cart.jsx`, `Checkout.jsx`, future delivery quote and Orders.
- **Architectural implications:** Zone-based fees and thresholds require a delivery-zone table and a server-side quote; the cart must stop computing fees.
- **Options:** A) keep KES 300 / free ≥ 2,000; B) zone-based fees; C) free delivery; D) pickup option.
- **Recommended option:** B using an owner-approved table. No values are invented.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`; `EWR`.

#### UD-11 — What geographical areas can the business actually serve?

- **Why it matters:** Promising delivery to unserved areas creates failed orders; the site claims 47 counties while the cart offers three.
- **Affected modules:** `Cart.jsx` county list, `Checkout.jsx`, Home/About/Footer copy, future delivery zones.
- **Architectural implications:** A serviceable-county table, checkout rejection, and alignment of marketing copy with operations.
- **Options:** A) three counties; B) 47 counties; C) an explicit owner list; D) nationwide courier with exceptions.
- **Recommended option:** C (an explicit list is the only enforceable option). Do not infer coverage from marketing copy.
- **Decision owner:** Project owner / logistics partner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD` + `UED`.

#### UD-12 — Which payment methods will be supported?

- **Why it matters:** Determines checkout architecture, provider fees, security scope and refund flow.
- **Affected modules:** `Checkout.jsx`, future Payments module, security controls, order lifecycle.
- **Architectural implications:** M-Pesa requires STK push, verified callbacks and reconciliation. Card requires a hosted provider. Pay-on-delivery changes order states. An aggregator changes provider adapters.
- **Options:** A) M-Pesa only; B) M-Pesa + card; C) aggregator; D) pay on delivery.
- **Recommended option:** A first (ADR-007 proposed), expand later. Owner decides.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`; `EPV` (provider terms); `EWR`.

#### UD-13 — What administrative roles and permissions are required?

- **Why it matters:** Protects pricing, stock, orders and refunds from accidental or unauthorized changes.
- **Affected modules:** Future admin API/UI, authentication, audit log.
- **Architectural implications:** An RBAC role set, MFA for admins and least privilege. Too few roles lead to shared credentials; too many add complexity.
- **Options:** A) a single admin; B) the proposed role set; C) managed identity with groups.
- **Recommended option:** A minimal set for the first release (admin, order manager, inventory manager, finance), expanded later.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`; `EWR`.

#### UD-14 — Are the published marketing statistics verified?

- **Why it matters:** "50,000+ seedlings delivered", "1,200+ farmers", "50+ varieties" and "47 counties" are public claims that may be inaccurate.
- **Affected modules:** `Home.jsx`, `About.jsx`, `Footer.jsx`.
- **Architectural implications:** Content only; no architectural impact.
- **Options:** A) verify; B) remove; C) rewrite qualitatively.
- **Recommended option:** A or B before production.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `UED` + `BOD` + `EPV` (substantiation).

#### UD-15 — Is guest checkout allowed, or are accounts required?

- **Why it matters:** Affects conversion, identity, order ownership and support.
- **Affected modules:** `Checkout.jsx`, future Customers, Orders and Authentication.
- **Architectural implications:** The order's `customer_id` can be nullable (already modelled for guests). Accounts add sessions, saved addresses and order history.
- **Options:** A) guest only; B) accounts required; C) guest plus optional account.
- **Recommended option:** C for conversion and account benefits, but this is a business decision.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`.

#### UD-16 — Are product variants (rootstock, age, pot size) required at launch?

- **Why it matters:** Variants change product identity, SKU, inventory, cart lines and pricing.
- **Affected modules:** Product model, cart, orders, inventory.
- **Architectural implications:** A variant table, SKU relocation and default-variant mapping for legacy persisted cart IDs.
- **Options:** A) none; B) variants at launch; C) variants later.
- **Recommended option:** C unless the owner knows multiple configurations are sold now. The model is designed to extend.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD`; `EWR` if option B.

#### UD-17 — Does a prior `PRODUCT_CATALOGUE.md` exist outside the repository?

- **Why it matters:** Avoids losing earlier documentation or maintaining conflicting versions.
- **Affected modules:** Documentation only.
- **Architectural implications:** None for application code; reconcile or supersede.
- **Options:** A) none exists; B) provide it for reconciliation; C) declare the current reconstructed version authoritative.
- **Recommended option:** C after the owner confirms A or B. The current file was reconstructed from source.
- **Decision owner:** Project owner.
- **Status:** `AWAITING OWNER INPUT`
- **Classification:** `BOD` (documentation).

### 6.3 Outstanding Information Classification

Every outstanding item from the reconnaissance belongs to one or more classes:

| Class | Items |
|---|---|
| **Confirmed implementation facts** (`CIF`) | 53 products / 10 categories; unique product IDs; localStorage persistence by ID with legacy fallback; no stock enforcement; client-side totals; checkout persists no order; KES 300 / free ≥ 2,000 hardcoded; 5 duplicated image URLs; 14 direct catalogue importers (2 dead); no tests; no backend |
| **Unverified existing data** (`UED`) | Prices, stock, ratings, review counts, botanical names, growing guides, climate-zone semantics, tags, image accuracy, testimonials, marketing statistics, contact details |
| **Proposed technical solutions** (`PTS`) | Canonical product model; compatibility projection; validation rules; migration plan; modular monolith; PostgreSQL; REST; inventory ledger; money in minor units; API specification; database schema; security controls; ADR register; Node built-in test baseline |
| **Business-owner decisions required** (`BOD`) | UD-01 to UD-17 |
| **External professional verification required** (`EPV`) | Horticultural accuracy; Kenyan data-protection, consumer-protection and tax review; payment-provider terms; image and testimonial rights |
| **Engineering work required** (`EWR`) | Commit the existing working tree and docs; fix the ProductCard defect; centralize delivery constants; add the test harness; build the catalogue accessor and migration; implement backend phases P1–P8; remove dead code |

### 6.4 Working Assumptions Used to Complete Technical Documentation

These assumptions make the technical documents complete while decisions are pending. They are **not approved** and must be revisited when the corresponding decision is made.

| ID | Assumption | Used by | Impact if wrong |
|---|---|---|---|
| A-01 | Legacy product IDs remain stable permanently | All catalogue and persistence docs | Cart/wishlist data loss; migration redesign |
| A-02 | KES is the only currency for the first release | Money model, API, schema | Multi-currency columns and conversion required |
| A-03 | One sellable unit per product ("each") | Cart, order lines, inventory | Variants or tier pricing required |
| A-04 | A single inventory pool at one nursery location | Inventory model | Location dimension added to stock tables |
| A-05 | Ratings/review counts are treated as unverified display data | Product model, API | Review aggregate pipeline required |
| A-06 | Images are treated as placeholders | Media model | Owner assets and CDN pipeline required |
| A-07 | No product variants at launch | Product identity, SKU | Variant table and SKU relocation required |
| A-08 | Guest checkout is permitted | Customer/order schema | Account-required flow and auth changes |
| A-09 | Delivery counties are owner-defined; no list is assumed | Delivery zones, API | Coverage logic and copy changes |
| A-10 | M-Pesa is the first payment-provider candidate | Payment design | Provider adapter redesign |
| A-11 | No legal compliance is assumed | Security and privacy docs | Controls may need expansion |

## 7. Rules Blocked by Unresolved Decisions

| Implementation area | Blocked by |
|---|---|
| Stock enforcement | UD-03, UD-04, UD-05 |
| Price display/checkout | UD-08 |
| Delivery pricing and coverage | UD-10, UD-11 |
| Payment integration | UD-12 |
| Admin interface | UD-13 |
| Account/guest checkout | UD-15 |
| Variant model | UD-16 |
| Ratings display | UD-01 |
| Testimonials and statistics | UD-02, UD-14 |

## 8. Rules That Can Proceed Without Owner Decisions

- Centralizing delivery constants (behaviour unchanged).
- Fixing duplicated totals logic.
- Adding catalogue validation (structural only).
- Writing persistence unit tests for existing behaviour.
- Documenting the current state machine.

## 9. Testing Implications

- Every confirmed rule needs a regression test before it is changed.
- Every proposed rule needs an acceptance test tied to its ID.
- Payment, stock and order-total rules need integration tests against a sandbox provider and a real database.
- Unresolved rules must not be encoded as silent assumptions in tests.

## 10. Open Questions

See §6 (UD-01 to UD-17) and the refund/minimum-order policies in §5.

## 11. Related Documents

- `BACKEND_ARCHITECTURE.md`
- `DOMAIN_MODEL.md`
- `API_SPECIFICATION.md`
- `DATABASE_SCHEMA.md`
- `SECURITY_REQUIREMENTS.md`
- `PRODUCT_DATA_QUALITY_REPORT.md`
- `ARCHITECTURE_DECISION_RECORD.md`

## 12. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial rules register with confirmed behaviour, proposals and unresolved decisions. |
| 2026-12-16 | 0.2 | Documentation engineer (AI) | Expanded the UD register with detailed decision records, outstanding-information classification and explicit working assumptions. |
