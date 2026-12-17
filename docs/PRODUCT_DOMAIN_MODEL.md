# Product Domain Model

**Project:** Mavuno Seedlings
**Document:** `PRODUCT_DOMAIN_MODEL.md`
**Phase:** Phase 2 — Data Modelling & Architectural Preparation
**Status:** DRAFT (PROPOSED model; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To propose a canonical product domain model that:

- Preserves every capability the current frontend depends on.
- Supports a future e-commerce backend without redesigning the catalogue again.
- Keeps existing product identifiers stable.
- Introduces only the complexity justified by known requirements.

This is a **proposal**, not an accepted schema. ADR-004 (identity/SKU) and ADR-005 (migration strategy) remain open.

## 2. Scope

Covers the product aggregate: identity, naming, category, botanical data, descriptions, growing information, climate compatibility, tags, media, pricing, inventory reference, status, ratings and future variants. Customer, cart, order and payment entities are covered in `DOMAIN_MODEL.md`.

## 3. Current State (evidence)

`src/data/products.js` exports two flat arrays:

```
CATEGORIES: [{ id, label, emoji, color }]
PRODUCTS:   [{ id, name, category, price, botanicalName, description,
               growingGuide, heightAtDelivery, climateZones, stock,
               rating, reviewCount, tags, image }]
```

All 53 products have all 14 fields. There is no SKU, currency, status, slug, gallery, timestamp or variant data (see `PRODUCT_DATA_QUALITY_REPORT.md` §5.2).

## 4. Design Principles

1. **ID stability first.** `product.id` is a permanent opaque key. It is embedded in customers' localStorage carts and wishlists.
2. **Compatibility projection.** The canonical model must be able to produce the exact legacy shape during migration.
3. **Separate concerns.** Catalogue data, pricing, inventory and reviews are distinct concepts even if the first release stores them together.
4. **No speculative complexity.** No variants table, warehouse entity or multi-currency logic until a business decision requires it.
5. **Explicit uncertainty.** Fields whose truth is unknown are marked `UNRESOLVED` rather than given plausible values.

## 5. Canonical Product Aggregate

### 5.1 Product

| Field | Type | Requirement | Source / mapping | Notes |
|---|---|---|---|---|
| `id` | string | **Mandatory** | Existing `id` | Immutable. Format `<prefix>-<seq>` by convention only; treat as opaque. |
| `sku` | string \| null | **Optional / UNRESOLVED** | New | Unique when present. Owner may not maintain SKUs (UD-07). |
| `slug` | string | **Derived** | From `name` + `id` | Unique. Keeps URLs readable without changing IDs. |
| `name` | string | **Mandatory** | Existing `name` | 1–120 characters. |
| `categoryId` | string | **Mandatory** | Existing `category` | FK to `Category.id`. The legacy projection exposes it as `category`. |
| `botanicalName` | string | **Mandatory** | Existing `botanicalName` | Free text until a horticulturist normalizes it. |
| `description` | string | **Mandatory** | Existing `description` | Marketing/botanical prose. |
| `growingGuide` | string | **Mandatory now / structured later** | Existing `growingGuide` | A future structured object (altitude, sun, water, years-to-fruit) is deferred. |
| `heightAtDelivery` | object | **Derived from legacy** | Parse existing string | `{ minCm, maxCm, note }`. Legacy projection re-renders the original string. |
| `climateZones` | string[] | **Mandatory** | Existing `climateZones` | Array of `ClimateZone.code` values. |
| `tags` | string[] | **Mandatory** | Existing `tags` | Array of tag identifiers from the controlled vocabulary. |
| `images` | ProductImage[] | **Mandatory** (≥1) | Existing `image` becomes the primary image | Exactly one primary image. |
| `price` | Money | **Mandatory** | Existing `price` | See §5.4. |
| `inventory` | InventoryReference | **Mandatory** | Existing `stock` | In the first release this may be an embedded `stockOnHand`; later a separate aggregate. |
| `status` | enum | **Mandatory, defaulting** | New | `draft` \| `active` \| `archived`. Existing products migrate as `active` pending owner confirmation. |
| `rating` | number \| null | **Optional / UNVERIFIED** | Existing `rating` | Cached aggregate, not a source of truth (UD-01). |
| `reviewCount` | integer | **Optional / UNVERIFIED** | Existing `reviewCount` | Cached aggregate (UD-01). |
| `createdAt` / `updatedAt` | timestamp | **Mandatory in backend** | New | Audit and cache invalidation. |
| `variants` | ProductVariant[] | **Future** | New | See §8. |

### 5.2 Category

| Field | Type | Requirement | Notes |
|---|---|---|---|
| `id` | string | Mandatory | Existing value, e.g. `avocados`. Immutable. |
| `label` | string | Mandatory | Existing. |
| `emoji` | string | Optional | Existing; presentation metadata. |
| `color` | string (hex) | Optional | Existing; used by `Badge.jsx`. |
| `sortOrder` | integer | Optional | Proposed for deterministic navigation. |
| `description` | string | Optional | Proposed for category pages/SEO. |

### 5.3 ClimateZone

| Field | Type | Requirement | Notes |
|---|---|---|---|
| `code` | string | Mandatory | One of the 6 observed labels. |
| `label` | string | Mandatory | Human-readable. |
| `altitudeHint` | object \| null | **UNRESOLVED** | No numeric definition exists today. Must not be invented. |

The six observed codes are `Coast`, `Highland`, `Lowland`, `Mid-Altitude`, `Semi-Arid`, `Sub-Highland`.

### 5.4 Money

```
Money = { amountMinor: integer >= 0, currency: "KES" }
```

- Current `price` values are whole Kenyan shillings (e.g. `150`).
- Whether the backend stores minor units (cents) or whole shillings is **ADR-009 (open)**.
- The compatibility projection must reproduce the exact legacy number so that `price * quantity` arithmetic is unchanged.
- Multi-currency is out of scope for the first release.

### 5.5 ProductImage

| Field | Type | Requirement |
|---|---|---|
| `id` | string (UUID) | Mandatory in backend |
| `productId` | string | Mandatory |
| `url` | string (URL) | Mandatory |
| `altText` | string | Mandatory (accessibility) |
| `sortOrder` | integer | Mandatory |
| `isPrimary` | boolean | Mandatory; exactly one per product |
| `width` / `height` | integer | Optional |

Legacy projection: `image = images.find(isPrimary).url`.

### 5.6 Tag

Free-form controlled vocabulary. Existing tags are lowercase kebab-case strings (79 distinct values). A `tag` reference table is proposed for administration, but the product aggregate may continue to expose plain strings in the compatibility projection.

### 5.7 Inventory reference

First release option (simple): `stockOnHand: integer >= 0` on the product.
Target option (see `DOMAIN_MODEL.md`): a separate `InventoryItem` with `onHand`, `reserved`, `reorderLevel`, `backorderAllowed`, and an append-only `InventoryMovement` ledger.

The legacy projection exposes `stock = onHand`.

### 5.8 Representation Across Layers

Field names differ deliberately between layers. This table is the reference for cross-document consistency.

| Concept | Domain aggregate (`PRODUCT_DOMAIN_MODEL`) | API resource (`API_SPECIFICATION`) | Database (`DATABASE_SCHEMA`) |
|---|---|---|---|
| Product identity | `id` | `id` | `products.id` |
| Category | `categoryId` | `category: { id, label }` | `products.category_id` |
| Climate zones | `climateZones` | `climateZones` | `product_climate_zones.zone_code` |
| Tags | `tags` | `tags` | `product_tags.tag_id` |
| Media | `images` | `images` | `product_images` |
| Price | `price: Money` | `price: Money` | `products.price_minor`, `products.currency` |
| Inventory | `inventory` | `stock: { onHand, reserved, available }` | `inventory_items` |
| Height | `heightAtDelivery: { minCm, maxCm, note, display }` | Same object | `products.height_min_cm`, `height_max_cm`, `height_note`, `height_display` |
| Rating | `rating` | `rating` | `products.rating_average` |
| Review count | `reviewCount` | `reviewCount` | `products.rating_count` |
| Lifecycle | `status` | `status` | `products.status` |

The compatibility projection (`toLegacyProduct`) collapses these back to the flat legacy names (`category`, `price`, `stock`, `image`, ...).

## 6. Requirement Classification

| Class | Fields |
|---|---|
| **Mandatory** | `id`, `name`, `categoryId`, `botanicalName`, `description`, `image` (primary), `price`, `status` (defaulted), `climateZones` (may be empty but must be an array), `tags` (may be empty) |
| **Optional** | `sku`, `rating`, `reviewCount`, `heightAtDelivery.note`, category `emoji`/`color`, image dimensions |
| **Derived** | `slug`, `heightAtDelivery.minCm/maxCm`, legacy `image` from primary image, legacy `price` from Money, legacy `stock` from inventory |
| **Unresolved** | `sku` existence, currency storage unit, stock semantics, rating authenticity, variants, selling unit, zone definitions |

## 7. Compatibility Projection (critical)

One adapter (proposed `toLegacyProduct(product)`) must return exactly:

```
{
  id, name,
  category: categoryId,
  price: <number in KES>,
  botanicalName, description, growingGuide,
  heightAtDelivery: <original display string>,
  climateZones: [...],
  stock: <onHand>,
  rating, reviewCount,
  tags: [...],
  image: <primary image URL>
}
```

Rules:

- No consumer may receive a canonical object directly until it has been migrated and tested.
- Both shapes must never flow through the same prop in the same render tree.
- The projection is the only place that knows legacy field names.

## 8. Future Product Variants (deferred)

A variant would represent a sellable configuration (rootstock, age, pot size, height). If adopted:

```
Product 1 ── * ProductVariant
ProductVariant: { id, productId, sku, name, price, inventory, attributes }
```

Implications:

- SKU and inventory move from Product to ProductVariant.
- Cart items must reference a variant ID (or product ID while a single default variant exists).
- Persisted carts containing legacy product IDs must map to the default variant.
- Existing product IDs stay valid as product-level IDs.

This is **not** justified by current evidence of multiple sellable configurations (UD-16). It is recorded so the model does not block it.

## 9. Invariants

1. `product.id` is unique and never reused.
2. Every `product.categoryId` references an existing category.
3. Every climate zone and tag reference resolves.
4. Exactly one primary image per product.
5. `price.amountMinor >= 0`; `stock >= 0` (unless a backorder decision allows negative available stock, which would be represented as reservations, not negative on-hand).
6. `rating` is null or between 0 and 5; `reviewCount >= 0`.
7. Ratings/review counts are aggregates and must never be writable by catalogue administrators once a review system exists.

## 10. Rejected Complexity (for now)

| Concept | Why deferred |
|---|---|
| Separate SKU entity | SKU is an attribute until variants exist |
| Warehouse / location entity | One nursery location is assumed; unverified |
| Multi-currency price lists | KES only until an international decision |
| Product bundles | No business requirement documented |
| Supplier entity | No procurement model documented |
| Rich attribute system (EAV/JSONB) | The known fields are fixed and few |

## 11. Open Questions

- **UD-06** Selling unit and bulk/tier pricing?
- **UD-07** Official SKUs?
- **UD-08** Price verification and whether VAT is included?
- **UD-09** Image accuracy?
- **UD-16** Are variants needed at launch?
- How should archived products appear in cart/wishlist (removed silently or shown as unavailable)?

## 12. Related Documents

- `PRODUCT_CATALOGUE.md`
- `PRODUCT_CATALOGUE_AUDIT.md`
- `PRODUCT_DATA_QUALITY_REPORT.md`
- `PRODUCT_VALIDATION_RULES.md`
- `PRODUCT_MIGRATION_PLAN.md`
- `DOMAIN_MODEL.md`
- `DATABASE_SCHEMA.md`
- `ARCHITECTURE_DECISION_RECORD.md` (ADR-004, ADR-005, ADR-009)

## 13. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed canonical product model. |
