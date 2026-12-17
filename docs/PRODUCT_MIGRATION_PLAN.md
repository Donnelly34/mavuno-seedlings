# Product Migration Plan

**Project:** Mavuno Seedlings
**Document:** `PRODUCT_MIGRATION_PLAN.md`
**Phase:** Phase 2 — Data Modelling & Architectural Preparation
**Status:** DRAFT (PROPOSED plan; no strategy selected)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To describe a controlled migration from the flat legacy catalogue in `src/data/products.js` to the canonical product model, without breaking the storefront, filters, cart or wishlist.

**No migration strategy is selected by this document.** Alternatives are evaluated in §15 and require an owner decision (ADR-005).

## 2. Scope

Frontend catalogue migration only. Backend database migration is out of scope here (see `DATABASE_SCHEMA.md` and `BACKEND_IMPLEMENTATION_PLAN.md`).

## 3. Current-State Assessment

| Aspect | Evidence |
|---|---|
| Catalogue | 53 products, 10 categories, 14 fields each, all present and correctly typed |
| Direct importers | 14 modules (12 live, 2 dead) — see `PRODUCT_CATALOGUE_AUDIT.md` §11.1 |
| Persistence | Cart/wishlist stored in localStorage by product ID (`mavuno-cart-v2`, `mavuno-wishlist-v2`; legacy fallbacks) |
| Persistence risk | Unknown or removed IDs are **silently discarded** |
| Filtering | Category, price range, climate zones, tags, in-stock, text search, 5 sort modes |
| Derived constants | Duplicated in 4 sidebar components; two unused modules |
| Tests | **None** |
| Working tree | Branch `feat/phase-2-catalogue-migration`; uncommitted changes in `useFilterCounts.js` and `Checkout.jsx`; `docs/` untracked |
| Backend | None |

## 4. Migration Prerequisites

| ID | Prerequisite | Reason |
|---|---|---|
| MP-0.1 | Commit or stash the existing working-tree changes | Clean rollback point |
| MP-0.2 | Commit the documentation set for review | Decisions must be traceable |
| MP-0.3 | Approve the canonical model and the migration strategy (ADR-004, ADR-005) | No implementation without approval |
| MP-0.4 | Resolve or explicitly defer UD-01..UD-17 that affect the model | Avoid encoding guesses |
| MP-0.5 | Establish a baseline build (`npm run build`) and browser checklist | Detect regressions |
| MP-0.6 | Capture representative localStorage fixtures from the current app | Prove persistence compatibility |

## 5. Step 1–2: Canonical Model Approval

Deliverables:

- Reviewed `PRODUCT_DOMAIN_MODEL.md`.
- Reviewed ADR-004 (identity/SKU) and ADR-005 (migration).
- Owner sign-off recorded in the ADR register.

**Exit criteria:** status changes from DRAFT/PROPOSED to APPROVED by the owner. No code changes before this.

## 6. Step 3: Canonical Catalogue Implementation

Proposed shape (not approved):

```
src/domain/
  catalogue/
    canonical.js        // canonical records (initially derived from products.js)
    categories.js
    climateZones.js
    tags.js
    index.js            // accessors: getProductById, getAllProducts, ...
    projection.js       // toLegacyProduct / toLegacyCategory
```

Rules:

- The legacy module stays in place and remains the data source until cutover.
- The canonical module is generated from it during the first iteration (no manual retyping of 53 records).
- The projection adapter is the only code that knows legacy field names.
- No consumer imports canonical objects until its migration wave.

## 7. Step 4: Legacy-to-Canonical Mapping

| Legacy field | Canonical field | Transformation | Compatibility requirement |
|---|---|---|---|
| `id` | `id` | Identity | Must be byte-identical |
| `name` | `name` | Trim only | Same display string |
| `category` | `categoryId` | FK to category | Projection returns the same string |
| `price` | `price.amountMinor` + `currency` | Depends on ADR-009 | Projection must return the exact original number |
| `botanicalName` | `botanicalName` | None | Identical string |
| `description` | `description` | None | Identical |
| `growingGuide` | `growingGuide` | None | Identical |
| `heightAtDelivery` | `heightAtDelivery {minCm,maxCm,note,display}` | Parse; preserve original as `display` | Projection returns `display` verbatim |
| `climateZones` | `climateZones` | Validate against zone table | Same members; projection must preserve original order if UI depends on it |
| `stock` | `inventory.onHand` | Integer | Projection returns the same number |
| `rating` | `rating` | None (cached, unverified) | Identical |
| `reviewCount` | `reviewCount` | None (cached, unverified) | Identical |
| `tags` | `tags` | Validate against vocabulary | Same members; ProductCard uses first two → **order matters** |
| `image` | `images[0].url` (`isPrimary`) | Wrap in a media entity | Projection returns the same URL |
| — | `sku` | New, null | Not exposed in projection |
| — | `slug` | Derived | Not exposed in projection |
| — | `status` | `active` by default | Not exposed in projection |
| — | `createdAt`/`updatedAt` | Migration timestamp | Not exposed |

**Critical:** array order of `PRODUCTS` is meaningful. The default `featured` sort returns the array in its original order, and `ProductCard` displays `tags.slice(0, 2)`. The canonical implementation must preserve product order and tag order, or introduce an explicit `featuredRank`/tag order with owner approval.

## 8. Step 5: Validate All 53 Products

Apply `PRODUCT_VALIDATION_RULES.md`.

| Check | Expected result |
|---|---|
| Required fields | 53/53 |
| Unique IDs | 53/53 |
| Valid category references | 53/53 |
| Valid climate zones | 53/53 (6 codes) |
| Tag format | Review: 79 tags, all lowercase kebab-case as observed |
| Images | 53 products, 48 distinct URLs, 5 duplicate pairs flagged as WARNING |
| Price/stock ranges | Within proposed bounds |
| Botanical/claim flags | 26 rows flagged for human review (see `PRODUCT_DATA_QUALITY_REPORT.md` §8) |

**Blocking policy (proposed):** structural errors block; factual REVIEW flags do not block migration but must remain visible and unresolved until an expert verifies them.

## 9. Step 6: Data Parity Verification

Parity means: for every product, `toLegacyProduct(canonical)` deep-equals the original legacy object for the 14 legacy fields.

Additional parity checks:

- Product count = 53 and order preserved.
- Category count = 10 and order preserved.
- Category product counts per category.
- Distinct climate-zone set and tag set identical.
- Min/max price and total stock identical.
- Best-seller selection (Home) identical: same 6 products in the same order.
- All filter combinations produce identical result sets for a representative matrix (category × in-stock × one zone × one tag × price bracket × each sort).

The parity harness should be a committed Node/Vitest script, not a one-off.

## 10. Step 7–8: Cart and Wishlist Compatibility

Fixtures that must pass:

| Fixture | Input | Expected |
|---|---|---|
| Cart v2 | `[{productId:'av-001',quantity:2}]` | `[{product: av-001 current, quantity:2}]` |
| Cart legacy object | `[{product:{id:'av-001'},quantity:1}]` | Same |
| Cart legacy id | `[{id:'av-001',quantity:3}]` | Same |
| Cart string entry | `['av-001']` | Quantity 1 |
| Duplicate IDs | Two entries for `av-001` | Merged quantity |
| Invalid quantity | `0`, `-2`, `1.7`, `'2'`, `NaN` | `1` for invalid; floor for 1.7 → 1 |
| Unknown ID | `ghost-999` | Discarded |
| Wishlist v2 | `['av-001','av-001','ghost-999']` | `[av-001]` |
| Wishlist legacy object | `[{product:{id:'av-001'}}]` | `[av-001]` |
| Corrupt new envelope | `{"version":"x"}` under v2 key | Falls back to legacy key |
| Prices changed | Catalogue price differs | Cart reflects current price (documented behaviour) |

## 11. Step 9: ProductCard Compatibility

ProductCard depends on `product.id`, `name`, `image`, `botanicalName`, `price` (number, `.toLocaleString()`), `rating`, `reviewCount`, `tags` (array, `.slice`), `category` (string used with `CATEGORIES.find`). The projection must satisfy every one.

Known defect to fix separately (TD-1): malformed `z` prop and CSS variable in the wishlist heart. Fix only with owner approval, in a dedicated commit.

## 12. Step 10: Filtering Compatibility

- `useFilterStore.applyFilters` compares `product.category` to a string, uses `product.price` numerically, `product.climateZones.some`, `product.tags.some`, `product.stock > 0`, and searches `name`, `botanicalName`, `description`.
- `applySorting` requires numeric `price`/`rating` and string `name`.
- Sidebar components derive options from `PRODUCTS` at module load; after migration they must derive from the catalogue accessor without changing the option sets.

Acceptance: identical filtered/sorted result sequences for the parity matrix.

## 13. Step 11: Persistence Compatibility

Rules:

- Never change the meaning of `mavuno-cart-v2` / `mavuno-wishlist-v2` in place. If the persisted format changes, bump the Zustand `version` and extend `migrate`.
- Never delete legacy keys automatically.
- Unknown IDs must remain handled defensively. A future improvement (owner decision) may show "unavailable" items instead of silently dropping them.
- Persistence is migrated **last**, after all presentation and filtering waves.

## 14. Step 12: Consumer Migration Order (proposed waves)

| Wave | Consumers | Risk | Gate |
|---|---|---|---|
| 0 | Adapter + parity harness + persistence tests | Low | Parity suite green |
| 1 | Presentational: `Badge`, `Footer`, `ActiveFilterChips` | Low | Visual check |
| 2 | `ProductCard`, `ProductDetail`, `Home` | Medium | Visual + interaction check |
| 3 | Filtering: `Shop`, `useFilterStore`, sidebar components, `useURLSync` | Medium-High | Parity matrix |
| 4 | Persistence: `persistence.js`, cart/wishlist stores, `Cart`, `Checkout`, `Navbar` | High | Fixture suite + browser verification |
| 5 | Delete legacy module or keep as generated source (owner decision) | High | Full regression |

Each wave must be independently revertible.

## 15. Step 13: Browser Verification

No automated browser tests exist. Proposed minimum checklist (manual until Playwright is approved and installed):

- [ ] Home: categories, counts, best sellers, featured cards.
- [ ] Shop: 53 results; every filter alone and combined; each sort; search by name and botanical name; URL round-trip (share URL, reload, back/forward).
- [ ] Product detail: every product opens; tabs; related products; wishlist toggle; add to cart with quantity.
- [ ] Cart: add, update quantity (including down to 1), remove, clear, totals and delivery threshold (below/at/above KES 2,000).
- [ ] Checkout: steps, totals equal cart totals, place order, confirmation.
- [ ] Wishlist: add, remove, persisted across reload; ProductCard renders.
- [ ] Reload with pre-seeded legacy localStorage (v1 and v2 formats).
- [ ] Unknown product ID in storage.
- [ ] Empty catalogue/edge states.
- [ ] Console has no errors.
- [ ] Responsive widths and reduced-motion mode.

Browsers: Chrome, Firefox, Edge on Windows; mobile Safari/Chrome if available.

## 16. Step 14: Rollback Considerations

| Mechanism | Detail |
|---|---|
| Git | Migration on a dedicated branch, small commits per wave; the pre-migration commit is the rollback point |
| Legacy source retained | `products.js` is not deleted until the final approved wave |
| Adapter switch | If consumers use the projection, reverting the adapter restores legacy behaviour without touching persisted data |
| Persistence | IDs never change, so reverting code does not orphan saved carts/wishlists; avoid format changes in the same release as shape changes |
| Feature flag | Optional runtime flag to choose legacy vs canonical path (adds complexity; evaluate in ADR-005) |
| Data loss | No destructive localStorage operations; never clear user storage as part of migration |
| Verification | After rollback, re-run the parity suite and the localStorage fixtures |

## 17. Alternative Migration Strategies (evaluated, not selected)

### Strategy A — Big-bang replacement

Replace `products.js` with the canonical module and rewrite all consumers in one change.

- **Advantages:** short transition, no dual shapes, clean end state.
- **Disadvantages:** very large diff, all risk at once, difficult review, no incremental rollback, highest chance of mixed-shape bugs slipping through.
- **Risks:** high. Requires strong tests that do not exist yet.
- **Best when:** the consumer count is small and a comprehensive test suite exists.

### Strategy B — Incremental with compatibility projection (Recommended for consideration)

Keep the legacy module as source; add canonical records + one adapter; migrate consumers wave by wave behind parity tests.

- **Advantages:** small reviewable changes, per-wave rollback, mixed shapes confined to one boundary, tests grow with the migration.
- **Disadvantages:** temporary duplication, adapter maintenance, longer calendar time, discipline required to avoid two sources of truth.
- **Risks:** medium. Main risk is consumers bypassing the adapter (mitigated by exhaustive import migration and review).
- **Best when:** there are no tests yet and the app must keep working throughout.

### Strategy C — Dual catalogue behind a feature flag

Both legacy and canonical catalogues exist simultaneously and a runtime flag chooses.

- **Advantages:** instant rollback in production, A/B verification.
- **Disadvantages:** double maintenance, inconsistent state if cart entries cross the boundary, flag debt.
- **Risks:** medium-high for persisted cart data.
- **Best when:** deployed to real customers during migration.

### Strategy D — Backend-first canonical

Do not migrate the frontend; implement the backend catalogue and let the frontend switch to API data later.

- **Advantages:** avoids two frontend migrations, aligns with the backend roadmap.
- **Disadvantages:** Phase 2 data-modelling goal is delayed; frontend defects remain; the backend would be built on an unvalidated model.
- **Risks:** medium; depends on backend readiness.
- **Best when:** the backend is the immediate next milestone and the frontend is frozen.

**Recommendation status:** Strategy B is presented as the lowest-risk option *for consideration*, but the choice belongs to the project owner. ADR-005 records the decision as `Proposed`, not `Accepted`.

## 18. Acceptance Criteria for the Whole Migration

1. All 53 products pass structural validation.
2. Parity harness proves identical legacy projections and filter results.
3. Cart/wishlist fixtures pass, including legacy shapes and unknown IDs.
4. Browser checklist passes with no console errors.
5. No product ID has changed.
6. No mixed-shape prop flow exists (verified by code review).
7. Rollback is demonstrated once in a dry run.
8. Documentation statuses are updated with owner approval.

### 18.1 Proposed Baseline Test Suite (Node.js Built-in Runner)

No test harness exists in the frontend. Before adding any dependency, note that the installed Node.js runtime (v24.13.0 observed on 2026-12-16) already provides `node:test`, `node:assert/strict` and the `node --test` runner. The proposal is to use them for all non-JSX catalogue and persistence logic.

**Why evaluate the built-in runner first**

- Zero new dependencies (no Vitest, Jest or jsdom installation).
- Native ESM, matching `"type": "module"` in `package.json`.
- Directly imports `src/data/products.js` and `src/store/persistence.js` (no JSX or CSS transform needed).
- Provides subtests, mocks and TAP output.
- Coverage and snapshot features depend on the Node version; confirm with `node --help` before relying on them.

**Limitations**

- No JSX transform: React components cannot be rendered.
- No DOM: browser interactions cannot be simulated.
- No Vite aliases or CSS imports.

Component and interaction tests therefore remain in the manual browser checklist (§15) until a component-test framework is approved.

**Proposed layout** (not created in this documentation-only assignment):

```
tests/
  catalogue/schema.test.mjs
  catalogue/integrity.test.mjs
  catalogue/mapping.test.mjs
  catalogue/parity.test.mjs
  persistence/cart.test.mjs
  persistence/wishlist.test.mjs
  persistence/storage.test.mjs
  migration/regression.test.mjs
  fixtures/
```

A future script (not added now, because `package.json` must not change): `"test": "node --test tests/"`.

**Coverage matrix**

| Test area | Assertions | Subject under test | Acceptance |
|---|---|---|---|
| Product schema validation | All 14 legacy fields present with expected types; arrays are arrays; strings non-empty; `price ≥ 0`, `stock ≥ 0`, `0 ≤ rating ≤ 5`, integer `reviewCount ≥ 0` | `products.js` | 53/53 pass |
| Product data integrity | Unique IDs, names and botanical strings; category references valid; exactly one primary image (canonical); duplicate image URLs reported as warnings; category counts stable | `products.js` | Zero errors; the 5 known image warnings |
| Legacy-to-canonical mapping | Every field maps per §7; Money conversion round-trips; height parsing preserves `display`; tag and image order preserved | Future canonical adapter | 53/53 projections deep-equal |
| Catalogue parity | `toLegacyProduct(canonical)` deep-equals legacy; array order; zone/tag sets; bestseller selection; filter matrix (category × stock × zone × tag × price bracket × sort) | Future canonical module | Identical results |
| Cart compatibility | Fixtures from §10: v2 entries, legacy object, legacy `id`, string entry, duplicate merge, invalid quantity, unknown ID | `persistence.js` | Expected normalized output |
| Wishlist compatibility | v2 ID list, legacy object, duplicates, unknown IDs | `persistence.js` | Expected output |
| Persistence compatibility | Envelope validation; legacy fallback; corrupt JSON; unknown version; no-storage guard | `persistence.js` | Safe fallback, never throws |
| Migration regression | Golden snapshot of the 53 IDs and a canonical hash; fail if any ID changes or disappears; storage keys and versions unchanged; no silent drop of known IDs | `tests/fixtures` | Fails on any drift |

**localStorage shim for persistence tests**

```js
function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    clear: () => map.clear(),
  };
}

globalThis.localStorage = createMemoryStorage();
```

Assign the shim before importing modules that read storage. `createVersionedStorage` guards `typeof localStorage === 'undefined'`, so the no-storage branch can be tested by deleting the global.

**Explicitly out of scope for the zero-dependency suite:** React component rendering, Framer Motion behaviour, the URL-sync hook, visual regression and end-to-end checkout. These stay on the manual checklist.

**Adoption path:** add the suite in migration Wave 0. If component tests later become necessary, evaluate Vitest + jsdom + Testing Library in a separate ADR with owner approval.

## 19. Open Questions

- Strategy selection (ADR-005).
- Whether the canonical module replaces `products.js` or wraps it.
- Whether to add a test framework (Vitest) and browser automation (Playwright).
- Whether unavailable cart items should be shown rather than silently dropped.
- Whether the catalogue eventually moves to the backend, making the frontend migration transitional.

## 20. Related Documents

- `PRODUCT_CATALOGUE_AUDIT.md`
- `PRODUCT_DOMAIN_MODEL.md`
- `PRODUCT_VALIDATION_RULES.md`
- `PRODUCT_DATA_QUALITY_REPORT.md`
- `ARCHITECTURE_DECISION_RECORD.md`
- `BACKEND_AGENT_HANDOFF.md`

## 21. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed migration plan with strategy evaluation. |
| 2026-12-16 | 0.2 | Documentation engineer (AI) | Added the proposed zero-dependency Node.js test strategy and coverage matrix. |
