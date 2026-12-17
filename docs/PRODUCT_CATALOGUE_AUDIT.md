# Product Catalogue Audit

**Project:** Mavuno Seedlings  
**Phase:** Phase 2 — Canonical Catalogue Implementation  
**Stage:** S2.1 — Product Catalogue Audit  
**Status:** In Progress  
**Date:** 13 December 2026

---

## 1. Audit Objectives

The purpose of this audit is to understand the existing product catalogue, its data structures, its consumers, and its dependencies before introducing a canonical product representation.

The audit must establish:

- The structure of the existing catalogue.
- The fields currently used by products and categories.
- The components and modules consuming catalogue data.
- Existing persistence and filtering dependencies.
- Potential data-quality issues.
- Compatibility requirements for future migration.

No application code should be modified as part of this audit.

## 2. Existing Catalogue Overview

The current catalogue is maintained in:

`src/data/products.js`

Initial inspection identified:

| Property | Finding |
|---|---|
| Product records | 53 |
| Categories | 10 |
| Product identifier | `id` |
| Category identifier | `id` |
| Price representation | Numeric |
| Stock representation | Numeric |
| Product images | URL strings |
| Climate information | Arrays |
| Product tags | Arrays |

Existing product and category IDs must be preserved unless an approved architectural decision establishes otherwise.

## 3. Existing Product Fields

The current product structure contains:

- `id`
- `name`
- `category`
- `price`
- `botanicalName`
- `description`
- `growingGuide`
- `heightAtDelivery`
- `climateZones`
- `stock`
- `rating`
- `reviewCount`
- `tags`
- `image`

These fields represent the observed legacy structure. Their commercial and agricultural accuracy has not yet been independently verified.

## 4. Initial Architectural Observations

- Product consumers depend on the existing catalogue.
- Cart and wishlist persistence use product identifiers.
- Product filtering depends on category, price, climate zones, tags and stock.
- Product detail and presentation components consume several descriptive fields.
- The existing catalogue does not contain an explicit SKU field.
- Image metadata and gallery relationships are not represented separately.

## 5. Preliminary Data-Quality Findings

The initial inspection identified:

- Multiple products sharing image URLs.
- Potentially questionable category assignments.
- Product naming and botanical-name combinations requiring review.
- Commercial and agricultural claims requiring verification.

These findings are preliminary and must not be treated as confirmed business or horticultural errors.

## 6. Compatibility Requirements

Any future canonical catalogue must preserve compatibility with:

- Product cards.
- Product grids.
- Product detail pages.
- Category filtering.
- Climate-zone filtering.
- Tag filtering.
- Price filtering and sorting.
- Cart persistence.
- Wishlist persistence.
- Checkout calculations.

Existing product identifiers must remain stable.

## 7. Outstanding Audit Activities

- Complete catalogue-consumer inventory.
- Verify product imports and dependencies.
- Inspect filtering responsibilities.
- Document all consumer field dependencies.
- Assess migration risks.
- Finalise canonical schema recommendations.

## 8. Audit Approval

**Current status:** In Progress.

No canonical catalogue implementation is authorised until the audit findings and proposed architecture have been reviewed and approved.


## 9. Preliminary Catalogue Consumer Inventory

The following consumer relationships have been identified through the initial source inspection.

This inventory is preliminary. Exact import paths, complete field dependencies and indirect dependencies must be verified before the audit is approved.

### 9.1 Product presentation

| Consumer | Observed responsibilities |
|---|---|
| `ProductGrid.jsx` | Displays collections of products |
| `ProductCard.jsx` | Presents individual product information |
| `Home.jsx` | Displays featured products and category collections |
| `ProductDetail.jsx` | Retrieves and displays an individual product |

### 9.2 Catalogue discovery and filtering

| Consumer | Observed responsibilities |
|---|---|
| `Shop.jsx` | Displays filtered product collections |
| `useFilterStore.js` | Applies category, price, climate-zone, tag and stock filters |
| `useFilterCounts.js` | Calculates category, climate-zone, tag and stock counts |
| `TagFilter.jsx` | Derives available product tags |
| `filterConstants.js` | Derives filtering constants from catalogue data |
| `filterHelpers.js` | Handles filter operations and URL serialization |

### 9.3 Shopping and persistence

| Consumer | Observed responsibilities |
|---|---|
| `useCartStore.js` | Manages cart state |
| `useWishlistStore.js` | Manages wishlist state |
| `persistence.js` | Reconstructs product objects using persisted product IDs |
| `Cart.jsx` | Displays cart items and calculates subtotals |
| `Checkout.jsx` | Uses product prices and quantities in checkout calculations |

### 9.4 Observed Data Dependencies

The inspected consumers use or depend on the following product properties:

| Product property | Known usage |
|---|---|
| `id` | Product identification and persistence |
| `name` | Product presentation |
| `category` | Category filtering and classification |
| `price` | Product display, filtering and calculations |
| `botanicalName` | Product detail presentation |
| `description` | Product information |
| `growingGuide` | Growing information |
| `heightAtDelivery` | Product detail presentation |
| `climateZones` | Climate filtering and presentation |
| `stock` | Availability and stock filtering |
| `rating` | Product presentation |
| `reviewCount` | Product presentation |
| `tags` | Product classification and filtering |
| `image` | Product imagery |

### 9.5 Persistence Compatibility

The existing cart and wishlist migration stores product identifiers rather than relying on complete product objects being permanently stored.

The persistence layer reconstructs product information from the current catalogue.

Consequently:

- Product IDs must remain stable.
- Product lookup by ID must remain reliable.
- Removed or unknown product IDs must be handled safely.
- Catalogue changes must not silently invalidate persisted shopping data.

### 9.6 Outstanding Verification

The following activities remain necessary:

1. Verify the exact import paths for each consumer.
2. Inspect complete consumer implementations where field usage is uncertain.
3. Identify indirect catalogue dependencies.
4. Confirm whether filtering responsibilities are duplicated.
5. Verify that the corrected `useFilterCounts.js` import resolves successfully.
6. Record any consumer-specific compatibility requirements.

**Evidence status:** Preliminary source inspection completed. Full repository-wide dependency verification pending.

---

# Part II — Verified Audit Findings

**Date:** 15 December 2026
**Status of this part:** DRAFT (completed source verification; awaiting owner review)
**Document status:** DRAFT. The "In Progress" status in Part I is a historical snapshot from 13 December 2026, not the current status.

Part I above is preserved as the original 13 December 2026 snapshot. It remains accurate where it describes the catalogue's shape and preliminary findings, but its "preliminary" consumer inventory and outstanding-verification list are now superseded by the verified findings below. Where Part I and Part II differ, Part II is authoritative because it is backed by exact source inspection.

## 10. Repository State at Audit Time

| Item | Observation | Evidence |
|---|---|---|
| Git branch | `feat/phase-2-catalogue-migration` | `git branch --show-current` |
| Uncommitted source changes | `src/hooks/useFilterCounts.js` (import path corrected to `../data/products`), `src/pages/Checkout.jsx` (removal of a large commented-out duplicate implementation) | `git diff --stat` |
| Docs tracking | Entire `docs/` directory is **untracked** (`?? docs/`) | `git status --short` |
| Backend code | None in `src/`; no server, ORM, HTTP client or API layer | repository inspection |
| Tests | None; no test runner configured and no `*.test.*` / `*.spec.*` files | glob + `package.json` |
| Environment files | None present; `.env*` is git-ignored | glob + `.gitignore` |
| Build output | `dist/` present (ignored by git) | directory listing |

The uncommitted changes and the untracked documentation must be committed in a deliberate, reviewed way before a catalogue migration begins, otherwise rollback cannot distinguish migration changes from pre-existing work.

## 11. Verified Catalogue Consumer Inventory

### 11.1 Direct importers of `src/data/products.js` (exhaustive)

| # | Consumer | Exact import | What it uses | Reachable in app? |
|---|---|---|---|---|
| 1 | `src/store/persistence.js` | `import { PRODUCTS } from '../data/products.js'` | Builds `productById` map for cart/wishlist rehydration | Yes |
| 2 | `src/pages/Shop.jsx` | `import { PRODUCTS } from '../data/products'` | Passes all products to `filteredProducts` | Yes |
| 3 | `src/pages/ProductDetail.jsx` | `import { PRODUCTS, CATEGORIES } from '../data/products'` | Product lookup by route `id`; related products; category label/emoji | Yes |
| 4 | `src/pages/Home.jsx` | `import { CATEGORIES, PRODUCTS } from '../data/products'` | Hero categories (first 4); category showcase counts; bestseller products | Yes |
| 5 | `src/components/ui/Badge.jsx` | `import { CATEGORIES } from '../../data/products'` | Category colour lookup | Yes |
| 6 | `src/components/layout/Footer.jsx` | `import { CATEGORIES } from '../../data/products'` | First 6 categories with emoji, label, `?category=` links | Yes |
| 7 | `src/components/product/ProductCard.jsx` | `import { CATEGORIES } from '../../data/products'` | Category emoji/label badge | Yes |
| 8 | `src/components/filters/ActiveFilterChips.jsx` | `import { CATEGORIES } from "../../data/products"` | Category chip emoji/label | Yes |
| 9 | `src/components/filters/sidebar/CategoryFilter.jsx` | `import { PRODUCTS, CATEGORIES } from "../../../data/products"` | Counts per category; category buttons | Yes |
| 10 | `src/components/filters/sidebar/ClimateZoneFilter.jsx` | `import { PRODUCTS } from "../../../data/products"` | Derives distinct zones at module load | Yes |
| 11 | `src/components/filters/sidebar/PriceFilter.jsx` | `import { PRODUCTS } from "../../../data/products"` | Derives maximum price at module load | Yes |
| 12 | `src/components/filters/sidebar/TagFilter.jsx` | `import { PRODUCTS } from "../../../data/products"` | Derives distinct tags at module load | Yes |
| 13 | `src/hooks/useFilterCounts.js` | `import { PRODUCTS } from "../data/products"` | Counts per category/zone/tag; price range | **No — unused** |
| 14 | `src/components/filters/utils/filterConstants.js` | `import { PRODUCTS } from '../../../data/products'` | `ALL_ZONES`, `ALL_TAGS`, min/max price, category counts | **No — unused** |

**Summary:** 14 modules import the catalogue directly; 12 are reachable from the running application, 2 are dead code (`useFilterCounts.js`, `filterConstants.js`).

### 11.2 Indirect consumers (receive product objects or arrays)

| Consumer | Source of product data | Fields used |
|---|---|---|
| `ProductGrid.jsx` | `Shop.jsx` results | `id` (React key), whole product passed to `ProductCard` |
| `Wishlist.jsx` | `useWishlistStore().items` | Whole product passed to `ProductCard`; `id` key |
| `Cart.jsx` | `useCartStore().items` | `item.product.id`, `.name`, `.image`, `.price`; `quantity` |
| `Checkout.jsx` | `useCartStore().items` | `item.product.price`; `quantity` |
| `Navbar.jsx` | Cart and wishlist stores | `item.quantity` sum; `items.length` |
| `ProductDetail.jsx` related list | `PRODUCTS` | `category`, `id`, `image`, `name`, `price` |
| `useURLSync.js` | Filter store only | No product fields directly |

## 12. Verified Property-Dependency Matrix

| Product property | Consumers / behaviour that break if the shape changes |
|---|---|
| `id` | Cart/wishlist persistence; `productById` lookup; React keys; route `/shop/:id`; wishlist membership |
| `name` | ProductCard, ProductDetail, Cart; search; name sort |
| `category` (string) | `applyFilters` equality check; Home counts; ProductCard badge; ProductDetail related products and category badge; Badge colour; ActiveFilterChips label; CategoryFilter |
| `price` (number) | ProductCard/Detail/Cart/Checkout arithmetic; min/max price filter; price sorting; PriceFilter maximum |
| `botanicalName` | ProductCard, ProductDetail; search (optional chained) |
| `description` | ProductDetail; search (not optional-chained) |
| `growingGuide` | ProductDetail tab visibility and content |
| `heightAtDelivery` | ProductDetail delivery tab |
| `climateZones` (array) | ProductDetail chips; zone filter `.some`; ClimateZoneFilter `.flatMap` |
| `stock` (number) | ProductDetail badge threshold; in-stock filter; StockToggle |
| `rating` (number) | ProductCard/ProductDetail stars; rating sort |
| `reviewCount` (number) | ProductCard count; ProductDetail reviews tab condition and label |
| `tags` (array) | ProductCard `.slice(0,2)`; tag filter `.some`; TagFilter `.flatMap`; Home bestseller selection |
| `image` (string) | ProductCard `<img src>`; ProductDetail main image and 4 thumbnails; Cart thumbnail; related products |

`CATEGORIES` members (`id`, `label`, `emoji`, `color`) are consumed directly by six modules; changing a category from a plain object to an entity reference would break all of them.

## 13. Persistence Contract (verified)

| Aspect | Cart | Wishlist |
|---|---|---|
| Storage key | `mavuno-cart-v2` | `mavuno-wishlist-v2` |
| Legacy fallback key | `mavuno-cart` | `mavuno-wishlist` |
| Persisted state version | `2` | `2` |
| Persisted entry shape | `{ productId: string, quantity: number }[]` | `string[]` (product IDs) |
| Runtime shape | `{ product: Product, quantity: number }[]` | `Product[]` |
| Rehydration | `normalizeCartItems` merges duplicate IDs, clamps quantity to a positive integer, **silently discards unknown IDs** | `normalizeWishlistItems` de-duplicates and **silently discards unknown IDs** |
| Legacy tolerance | `resolveProductId` accepts a string, `{productId}`, `{product:{id}}` or `{id}` | Same |
| Envelope validation | New key is used only if it parses to `{version:int, state:{items:[]}}`; otherwise legacy key is read | Same |

**Behavioural consequences (CONFIRMED from code, not runtime-tested):**

1. Removing a product from the catalogue silently removes it from every customer's cart and wishlist on next load. There is no user notification.
2. Changing a product ID has the same effect (it is treated as a removal plus an unknown addition).
3. Cart totals always reflect the *current* catalogue price, not the price at the time of adding, because `normalizeCartItems` rebuilds entries from `productById`.
4. Quantity is capped only by `Number.MAX_SAFE_INTEGER`; stock is never consulted.
5. The persisted envelope is validated structurally but not against a JSON schema; corrupted-but-parseable legacy values are normalized defensively.

## 14. Data Coupling

- **Shape coupling:** 12 live modules depend on the flat legacy object. There is no accessor layer.
- **Derived-constant duplication:** distinct zones, tags, max price and category counts are each recomputed independently in 4 sidebar components, in `useFilterCounts` (unused) and in `filterConstants` (unused).
- **CATEGORIES coupling:** category metadata is treated as UI configuration (emoji, colour) and as domain reference data at the same time.
- **Implicit invariants:** consumers assume `tags` and `climateZones` are arrays, `price`/`stock`/`rating` are numbers, `image` is a string and `id` is unique. None is enforced at runtime.
- **Persistence coupling:** localStorage entries are keyed to IDs from this exact file; the catalogue is effectively part of the persistence schema.

## 15. Compatibility Risks

| ID | Risk | Severity | Evidence |
|---|---|---|---|
| CR-1 | Renaming `category` to `categoryId` breaks string comparisons in filters, badges, chips and related-products logic | High | `useFilterStore.applyFilters`, `ProductCard`, `ProductDetail`, `Badge`, `ActiveFilterChips` |
| CR-2 | Converting `price` to `{amount, currency}` breaks arithmetic and sorting (yields `NaN`) | High | `ProductCard`, `Cart`, `Checkout`, `applySorting`, `PriceFilter` |
| CR-3 | Converting `image` to an array/object breaks `<img src>` and thumbnails | High | `ProductCard`, `ProductDetail`, `Cart` |
| CR-4 | Changing or dropping `id` silently empties persisted carts/wishlists | High | `persistence.js` |
| CR-5 | Dropping `rating`/`reviewCount` breaks stars, sort and the reviews tab | Medium | `ProductCard`, `ProductDetail`, `applySorting` |
| CR-6 | Dropping `tags`/`climateZones` arrays breaks `.slice`, `.some`, `.flatMap` with runtime exceptions | Medium | `ProductCard`, filters, sidebar |
| CR-7 | `description` is not optional-chained in search; a missing description throws | Medium | `useFilterStore.js` line 80 |
| CR-8 | `growingGuide` falsy hides the tab; `reviewCount === 0` hides reviews tab (intentional behaviour, must be preserved) | Low | `ProductDetail.jsx` lines 89–93 |
| CR-9 | `CATEGORIES` shape change breaks six modules | Medium | see §11.1 |

## 16. Migration Risks

| ID | Risk | Mitigation direction (proposed) |
|---|---|---|
| MR-1 | **Mixed product shapes** in circulation during an incremental migration: some components receive canonical objects, others legacy objects, causing `NaN` prices, `[object Object]` image sources or `.some is not a function` | One conversion boundary; never let both shapes flow through the same prop; runtime guard in development |
| MR-2 | Silent cart/wishlist loss when IDs or product availability change | Preserve IDs; add a migration test fixture for every legacy entry shape; consider user-visible handling of dropped items |
| MR-3 | Divergent duplicates of derived filter constants | Consolidate into one selector module before adding new consumers |
| MR-4 | Consumers import `PRODUCTS` directly, bypassing any new catalogue layer | Migrate imports exhaustively; add a lint rule or code-review checklist |
| MR-5 | Commercial fields (price/stock/rating) have no verified source; migrating them "as-is" legitimizes unverified data | Keep them explicitly marked unverified; do not add business validation that pretends they are approved |
| MR-6 | Uncommitted working-tree changes mixed with migration changes | Commit or stash existing work first |
| MR-7 | No tests exist to detect regressions | Add catalogue and persistence tests before migration |

## 17. Existing Defects and Technical Debt

| ID | Finding | Location | Evidence |
|---|---|---|---|
| TD-1 | Invalid `z={-40}` prop on `Heart` and malformed CSS variable `var (--color-accent-secondary)` (space before parenthesis) | `ProductCard.jsx` line 118 | CONFIRMED |
| TD-2 | Delivery fee (300) and free-delivery threshold (2000) duplicated as magic numbers | `Cart.jsx` lines 11–12, `Checkout.jsx` line 18 | CONFIRMED |
| TD-3 | Random, render-scoped order number; no order is created or persisted; payment is UI-only | `Checkout.jsx` lines 19, 92–95 | CONFIRMED |
| TD-4 | No stock enforcement anywhere in cart or checkout | stores/pages | CONFIRMED |
| TD-5 | Dead modules `useFilterCounts.js`, `filterConstants.js`; duplicated derivations in 4 sidebar components | see §11.1 | CONFIRMED |
| TD-6 | 175-line commented-out duplicate implementation appended to the store | `useFilterStore.js` lines 141–315 | CONFIRMED |
| TD-7 | Dead `ProductCardFeatured` function and stale TODO comments | `Home.jsx` lines 173–181 | CONFIRMED |
| TD-8 | Commented-out duplicate About page | `About.jsx` lines 69–156 | CONFIRMED |
| TD-9 | ProductDetail renders the same image four times as thumbnails; reviews tab is a placeholder ("Loading reviews...") | `ProductDetail.jsx` lines 47–51, 109 | CONFIRMED |
| TD-10 | Navbar search is a local no-op; no results are shown | `Navbar.jsx` lines 89–96 | CONFIRMED (acknowledged in comment) |
| TD-11 | Delivery county options inconsistent: Cart offers only Nairobi, Kiambu, Machakos; Checkout accepts free text; site claims nationwide delivery | `Cart.jsx`, `Checkout.jsx`, Home/About | CONFIRMED |
| TD-12 | Five duplicate image URLs across products | catalogue | CONFIRMED |
| TD-13 | No SKU, currency, product status, gallery, slug or timestamps in the model | catalogue | CONFIRMED |
| TD-14 | Ratings and review counts are static catalogue values with no review entity | catalogue | CONFIRMED |
| TD-15 | No test, lint or type-check scripts | `package.json` | CONFIRMED |
| TD-16 | Numerous design-system modules are zero-byte files; `src/design.zip` is committed inside `src/` | `src/design/**`, `src/design.zip` | CONFIRMED (file sizes) |
| TD-17 | Docs folder is untracked; two source files have uncommitted changes | git status | CONFIRMED |

## 18. Architectural Recommendations (PROPOSED)

These are recommendations only. None is approved. Each requires an owner decision before implementation.

| ID | Recommendation | Rationale |
|---|---|---|
| RA-1 | Introduce a single catalogue access module (e.g. `src/domain/catalogue.js`) exporting `getProductById`, `getCategoryById`, `getAllProducts`, `getAllCategories` and derived selectors | Ends 14 direct imports and prevents mixed-shape access |
| RA-2 | Keep the legacy product shape as a **compatibility projection** produced by one adapter | All existing consumers keep working during migration |
| RA-3 | Add canonical fields alongside legacy ones; never rename legacy fields in place | Avoids CR-1 to CR-9 |
| RA-4 | Add a Node-based catalogue validation script and run it in CI | Enforces uniqueness, required fields, referential integrity |
| RA-5 | Add unit tests for `normalizeCartItems` / `normalizeWishlistItems` covering legacy shapes, duplicates and unknown IDs | Protects persistence |
| RA-6 | Remove dead code and commented-out duplicates in a separate cleanup commit | Keeps the migration diff reviewable |
| RA-7 | Centralize delivery fee constants and order-total calculation | Eliminates TD-2 and divergent totals |
| RA-8 | Fix the `ProductCard` prop bug | TD-1 |
| RA-9 | Commit the existing working-tree changes and the documentation before starting migration | Enables clean rollback |
| RA-10 | Preserve all product IDs permanently; treat them as opaque strings | Persistence contract |

## 19. Open Questions

- Whether the 53-product catalogue is complete (are there seasonal or unlisted products?).
- Whether product IDs encode category prefixes by convention or by accident (they currently do: 10 prefixes for 10 categories).
- Whether the catalogue will remain a local module or move to a backend in the first production release.
- Whether the two dead modules should be deleted or completed.

## 20. Related Documents

- `PRODUCT_CATALOGUE.md`
- `PRODUCT_DATA_QUALITY_REPORT.md`
- `PRODUCT_DOMAIN_MODEL.md`
- `PRODUCT_VALIDATION_RULES.md`
- `PRODUCT_MIGRATION_PLAN.md`
- `BACKEND_ARCHITECTURE.md`

## 21. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-13 | 0.1 | Project documentation | Initial audit (Part I), preserved verbatim. |
| 2026-12-15 | 0.2 | Documentation engineer (AI) | Added verified consumer inventory, dependency matrix, persistence contract, compatibility and migration risks, defects, recommendations (Part II). |
