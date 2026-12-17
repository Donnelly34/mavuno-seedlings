# Product Validation Rules

**Project:** Mavuno Seedlings
**Document:** `PRODUCT_VALIDATION_RULES.md`
**Phase:** Phase 2 — Data Modelling & Architectural Preparation
**Status:** DRAFT (PROPOSED rules; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To define how product data is validated during migration, administration and API use, and to separate:

- **Structural validation** — machine-checkable type, format, uniqueness and referential integrity.
- **Business validation** — policy rules that depend on owner decisions.
- **Factual verification** — horticultural or commercial truth that a machine cannot decide.

## 2. Scope

Applies to the canonical Product aggregate proposed in `PRODUCT_DOMAIN_MODEL.md`. It does not define customer, cart, order or payment validation (see `API_SPECIFICATION.md` and `DOMAIN_MODEL.md`).

## 3. Validation Layers

| Layer | Responsibility | Failure behaviour |
|---|---|---|
| Browser (React) | Immediate feedback for admin/catalog forms | Inline messages; never the authority |
| API (server) | Authoritative schema + business validation | `422 VALIDATION_ERROR` with field details; nothing is written |
| Database | Hard invariants (types, FKs, uniques, checks) | Transaction aborts; API returns a safe error |
| Human review | Factual/agricultural verification | Stored as a review status, never auto-approved |

The server is always authoritative. Client validation can be bypassed.

## 4. Severity Model

| Severity | Meaning | Effect |
|---|---|---|
| `ERROR` | Structurally invalid or violates a hard invariant | Reject the write |
| `WARNING` | Suspicious but possibly intentional | Allow the write; surface to the administrator |
| `REVIEW` | Cannot be verified automatically | Allow only with an explicit review status and reviewer |

## 5. Error Envelope

Field errors use the API error shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      { "field": "price.amountMinor", "code": "PRICE_NEGATIVE", "message": "Price cannot be negative." }
    ],
    "requestId": "req_01HX..."
  }
}
```

## 6. Field-Level Rules

Legend: **Req** = required (M mandatory, O optional, D derived, R read-only). All string lengths are counted in Unicode characters after trimming.

### 6.1 Identity

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-001 | `id` | string | M | Opaque; 2–64 chars; `[a-z0-9-]`; no leading/trailing dash | Immutable after creation; unique | `PRODUCT_ID_INVALID`, `PRODUCT_ID_DUPLICATE`, `PRODUCT_ID_IMMUTABLE` | Changing an ID silently removes cart/wishlist entries |
| VR-002 | `sku` | string \| null | O | 1–64 chars; `[A-Za-z0-9._-]`; case-insensitive unique among non-archived products | Trim; uppercase for comparison | `SKU_DUPLICATE`, `SKU_INVALID` | Duplicate SKUs make inventory ambiguous |
| VR-003 | `slug` | string | D | 1–160 chars; `^[a-z0-9]+(?:-[a-z0-9]+)*$`; unique | Generated from name + ID suffix; regenerated only on explicit request | `SLUG_DUPLICATE`, `SLUG_INVALID` | Broken URLs if changed casually |

### 6.2 Naming and classification

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-004 | `name` | string | M | 1–120 chars; no control characters | Trim; duplicate names produce a WARNING | `NAME_REQUIRED`, `NAME_TOO_LONG` | Empty/duplicate names confuse search and orders |
| VR-005 | `categoryId` | string | M | Must exist in `category` | Referential check | `CATEGORY_REQUIRED`, `CATEGORY_NOT_FOUND` | Unknown category hides the product from filters and badges |
| VR-006 | `status` | enum | M | `draft`, `active`, `archived` | See transitions §7.3 | `STATUS_INVALID`, `STATUS_TRANSITION_INVALID` | Archiving affects carts and storefront visibility |

### 6.3 Botanical and descriptive content

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-007 | `botanicalName` | string | M | 1–200 chars; plain text | WARNING if it contains `/` or `×` (multi-taxon or hybrid notation) → REVIEW required | `BOTANICAL_NAME_REQUIRED`; warning `BOTANICAL_AMBIGUOUS` | Wrong names mislead customers and may breach accuracy expectations |
| VR-008 | `description` | string | M | 1–5,000 chars; plain text | WARNING if HTML tags are detected; REVIEW if medicinal/nutritional claim terms appear | `DESCRIPTION_REQUIRED`, `DESCRIPTION_TOO_LONG`; warnings `DESCRIPTION_HTML`, `CLAIM_REVIEW_REQUIRED` | Unsupported claims carry commercial/regulatory risk |
| VR-009 | `growingGuide` | string | O | 0–5,000 chars; plain text | Empty allowed; the frontend hides the tab when empty | `GROWING_GUIDE_TOO_LONG` | Missing guide reduces customer confidence but does not break the UI |
| VR-010 | `heightAtDelivery` | object | O | `{ minCm:int>=0, maxCm:int>=minCm, note<=100, display:string }` | Parse legacy text; if ambiguous, preserve `display` and mark REVIEW | `HEIGHT_RANGE_INVALID`, `HEIGHT_NEGATIVE` | Wrong height expectations lead to returns/complaints |

### 6.4 Compatibility attributes

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-011 | `climateZones` | string[] | M | Unique; each must exist; max 6 | Unknown zone = ERROR in canonical; during migration reported as WARNING | `CLIMATE_ZONE_UNKNOWN`, `CLIMATE_ZONE_DUPLICATE` | Unknown zones silently exclude products from filters |
| VR-012 | `tags` | string[] | M | Unique; 1–40 chars; `^[a-z0-9]+(?:-[a-z0-9]+)*$`; max 20 | New tags allowed only from the approved vocabulary in admin; migration reports new ones | `TAG_INVALID`, `TAG_DUPLICATE`, `TAG_LIMIT` | Free-text tags fragment filtering and analytics |

### 6.5 Media

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-013 | `images` | ProductImage[] | M | 1–10 items; URL must be https; exactly one primary; URLs unique within the product | WARNING if a URL is used by another product | `IMAGE_REQUIRED`, `IMAGE_URL_INVALID`, `IMAGE_PRIMARY_COUNT`, `IMAGE_DUPLICATE_IN_PRODUCT`; warning `IMAGE_DUPLICATE_ACROSS_PRODUCTS` | Duplicate/wrong images misrepresent stock |
| VR-014 | `images[].altText` | string | M | 1–200 chars | Trim | `IMAGE_ALT_REQUIRED` | Accessibility and SEO |
| VR-015 | Uploaded image file | binary | O | JPEG/PNG/WebP; ≤5 MB; max 4,000 px per side | Re-encode server-side; strip EXIF | `IMAGE_TYPE_INVALID`, `IMAGE_TOO_LARGE` | Malicious files are an abuse vector |

### 6.6 Pricing

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-016 | `price.amountMinor` | integer | M | ≥ 0; ≤ 9,999,999,999; no floats | Reject negative; WARNING on 0 | `PRICE_REQUIRED`, `PRICE_NEGATIVE`, `PRICE_NOT_INTEGER`; warning `PRICE_ZERO` | Negative prices corrupt order totals |
| VR-017 | `price.currency` | string | M | `KES` in v1 | Enum | `CURRENCY_INVALID` | Mixed currencies without conversion corrupt totals |
| VR-018 | `price` (compatibility) | number | D | Whole KES; must equal `amountMinor / 100` when amount is in minor units | Exact equality test in migration | `PRICE_PROJECTION_MISMATCH` | Checkout arithmetic must not change |

### 6.7 Inventory

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-019 | `stock` / `onHand` | integer | M | 0–1,000,000 | Reject negative; WARNING if 0 or ≤ reorder level | `STOCK_NEGATIVE`, `STOCK_NOT_INTEGER`; warnings `STOCK_ZERO`, `STOCK_LOW` | Overselling if the number is wrong |
| VR-020 | `reserved` | integer | M (backend) | 0 ≤ reserved ≤ onHand (unless backorders allowed) | Reject invalid | `RESERVED_INVALID` | Prevents double-selling |
| VR-021 | `backorderAllowed` | boolean | M (backend) | Default `false` | Business decision | — | Overselling policy (UD-05) |

### 6.8 Ratings and reviews

| ID | Field | Type | Req | Accepted values / constraints | Validation behaviour | Error conditions | Business implication |
|---|---|---|---|---|---|---|---|
| VR-022 | `rating` | number \| null | R | 0–5, max 2 decimals; null when no reviews | Read-only aggregate | `RATING_RANGE` | Unverified ratings undermine trust |
| VR-023 | `reviewCount` | integer | R | ≥ 0 | Read-only aggregate | `REVIEW_COUNT_INVALID` | Must equal the review source once reviews exist |

## 7. Cross-Field and Business Rules

### 7.1 Publishability

| ID | Rule | Severity | Status |
|---|---|---|---|
| VR-101 | A product may be `active` only if it has a name, a valid category, a primary image and a price > 0 | ERROR | PROPOSED |
| VR-102 | `rating` null implies `reviewCount = 0` | ERROR | PROPOSED |
| VR-103 | Archived products cannot be added to new carts | ERROR | PROPOSED |
| VR-104 | At least one climate zone is recommended for active products | WARNING | PROPOSED |

### 7.2 Commercial

| ID | Rule | Severity | Status |
|---|---|---|---|
| VR-105 | Stock must be authoritative at order placement; an order may not consume more available stock than exists unless backorders are enabled | ERROR | PROPOSED (depends UD-04/UD-05) |
| VR-106 | Prices in orders are server-derived; client-submitted prices are ignored | ERROR | PROPOSED |
| VR-107 | Price changes must be audited (who/when/old/new) | ERROR | PROPOSED |

### 7.3 Status transitions

```
draft ──► active ──► archived
  ▲          │           │
  └──────────┘           │
             ◄───────────┘  (reactivation requires review)
```

| ID | Rule | Severity |
|---|---|---|
| VR-108 | `archived → active` requires an explicit review and cannot silently restore images/prices | ERROR |
| VR-109 | A product referenced by an open order cannot be hard-deleted (archive only) | ERROR |
| VR-110 | A product referenced by persisted client carts should be archived, not deleted, so it can be shown as unavailable | WARNING (PROPOSED) |

### 7.4 Referential

| ID | Rule | Severity |
|---|---|---|
| VR-111 | A category with products cannot be deleted (FK `RESTRICT`) | ERROR |
| VR-112 | A tag or climate zone in use cannot be deleted without reassignment | ERROR |

## 8. Factual Verification (human workflow)

These are not machine rules. Each is a review record:

| Field group | Reviewer | States | Required evidence |
|---|---|---|---|
| Botanical names, growing guides, climate zones | Qualified agricultural professional | `UNVERIFIED → IN_REVIEW → VERIFIED / REJECTED` | Reviewer name, date, note |
| Price, stock, selling unit | Inventory owner | Same | Source document/date |
| Images | Inventory owner | Same | Real photo reference |
| Ratings/review counts | Owner, or replaced by a review system | Same | Source or removal decision |
| Marketing/medicinal claims | Owner + compliance review | Same | Substantiation or removal |

No product may be marked "verified" by an AI agent.

## 9. Responsibility Matrix

| Rule class | Frontend | API | Database | Human |
|---|---|---|---|---|
| Type/format | Display | Enforce | Enforce | — |
| Uniqueness | Soft hint | Enforce | Enforce (unique) | — |
| Referential integrity | Soft hint | Enforce | Enforce (FK) | — |
| Business policy | Display | Enforce | Enforce where expressible | Owner decides policy |
| Factual accuracy | Display status | Store status | Store status | Expert verifies |

## 10. Open Questions

- Which price unit will the backend use (minor or major)? **ADR-009**
- Is a zero price ever valid (free sample)?
- Are duplicate product names acceptable when cultivars differ?
- Should tags be a closed vocabulary?
- Who is the approved horticultural reviewer?
- Should archived products appear in cart with an "unavailable" message? (Related to MR-2.)

## 11. Related Documents

- `PRODUCT_DOMAIN_MODEL.md`
- `PRODUCT_DATA_QUALITY_REPORT.md`
- `PRODUCT_MIGRATION_PLAN.md`
- `API_SPECIFICATION.md`
- `DATABASE_SCHEMA.md`
- `BUSINESS_RULES.md`

## 12. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed validation rules. |
