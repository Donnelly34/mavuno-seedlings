# Product Data Quality Report

**Project:** Mavuno Seedlings
**Document:** `PRODUCT_DATA_QUALITY_REPORT.md`
**Phase:** Phase 2 — Data Modelling & Architectural Preparation
**Status:** DRAFT
**Date:** 15 December 2026
**Owner:** Project owner (approval required); horticultural content requires a qualified agricultural professional

---

## 1. Purpose

This report evaluates the quality of the 53 existing product records in `src/data/products.js`. It separates:

1. **Structural problems** that can be proven from the repository (types, uniqueness, missing values, duplicated media).
2. **Factual accuracy concerns** that cannot be proven from the repository and require the inventory owner, a horticultural professional, or commercial verification.
3. **Commercial verification gaps** (price, stock, ratings, review counts).

No horticultural correction is invented in this report. Every item that needs expert confirmation is flagged and left unchanged.

## 2. Scope

All 53 products and 10 categories in `src/data/products.js`, as of 15 December 2026. The report does not modify any data.

## 3. Method and Evidence

| Check | Method | Result |
|---|---|---|
| Required fields present | Programmatic check of all 14 fields for every product | 53/53 pass |
| Field types | Programmatic `typeof` / `Array.isArray` check | 53/53 pass |
| Duplicate product IDs | Frequency count | 0 duplicates |
| Duplicate product names | Frequency count | 0 duplicates |
| Duplicate botanical-name strings | Frequency count | 0 duplicates |
| Duplicate image URLs | Frequency count | **5 URLs used twice** |
| Category referential integrity | Every `product.category` exists in `CATEGORIES` | 10/10 categories valid; 0 orphans; 0 empty categories |
| Price/stock/rating ranges | Numeric scan | See §4 |
| Climate zone and tag vocabulary | Set extraction | 6 zones, 79 tags |
| Botanical/market accuracy | Manual review of every record | **Requires expert confirmation** (§6) |
| Commercial accuracy | Manual review | **Unverified** (§7) |

The checks were run with a one-off Node script against the real module; the script was not committed to the repository (documentation-only assignment).

## 4. Summary Metrics

| Metric | Value | Interpretation |
|---|---|---|
| Products | 53 | Matches the stated catalogue size |
| Categories | 10 | Matches the stated category count |
| Price range | KES 100 – 2,500 | 14 distinct values; all integers |
| Stock range | 4 – 200 | No product is out of stock |
| Products with stock ≤ 10 | 6 | `ap-004` (8), `br-002` (6), `pv-007` (8), `st-002` (10), `st-003` (4), `tr-008` (9) |
| Rating range | 4.3 – 4.9 | All ratings unusually high |
| Review count range | 7 – 312 | No product has zero reviews |
| Climate zones | 6 | Coast, Highland, Lowland, Mid-Altitude, Semi-Arid, Sub-Highland |
| Distinct tags | 79 | Large, uncontrolled vocabulary |
| Image hosts | `images.unsplash.com` (53/53) | All imagery is generic stock photography |

## 5. Structural Problems (objective, confirmed)

### 5.1 Missing values

None. All 14 legacy fields are present and non-empty on all 53 products.

### 5.2 Missing *model* fields

The records are complete relative to the legacy shape, but the shape itself lacks fields a commerce backend needs:

| Missing concept | Consequence | Related decision |
|---|---|---|
| SKU | No stable commercial identifier independent of the internal ID | UD-07 |
| Currency | `price: 150` implies KES only by convention | UD-08 |
| Product status (`draft`/`active`/`archived`) | No way to retire a product without deleting it (and losing cart entries) | Proposed |
| Slug | URLs use raw IDs (`/shop/av-001`) | Proposed |
| Image gallery / metadata | One URL per product; thumbnails repeat the same image | Proposed |
| Timestamps | No `createdAt`/`updatedAt` | Proposed |
| Unit of measure / selling unit | "each", "tray", "bulk" is undefined | UD-06 |
| Variant dimensions | Rootstock, age, pot size are not represented | Proposed (future) |
| Structured height | Free-text string instead of a numeric range | Proposed |
| Review entity | Ratings are static numbers with no underlying reviews | UD-01 |

### 5.3 Invalid field types

None strictly invalid. The following are **weakly typed** and will need normalization:

- `heightAtDelivery` is free text (`"30–50cm"`, `"10–20cm (runners)"`, `"40–70cm (sucker)"`, `"30–50cm (cutting)"`) mixing a range with a planting-material note.
- `botanicalName` is free text and sometimes contains multiple taxa or hybrid notation (§6).
- `climateZones` and `tags` are arrays of uncontrolled strings.
- `image` is a single URL string rather than a media entity.
- `rating` and `reviewCount` are plain numbers with no provenance.

### 5.4 Duplicate identifiers

None. All 53 IDs are unique, and each ID prefix maps to exactly one category (`av`, `mg`, `ap`, `ct`, `br`, `bn`, `pv`, `nt`, `st`, `tr`).

### 5.5 Duplicate image URLs

Ten products share five URLs:

| Image URL | Products |
|---|---|
| `photo-1557800636-894a64c1696f` | `ct-004` Sandara / Tangerine, `tr-010` Loquat |
| `photo-1600271886742-f049cd451bba` | `ct-005` Pixie, `tr-006` Custard Apple |
| `photo-1597714026720-8f74c62310ba` | `br-006` Mulberry, `st-003` Nectarine |
| `photo-1565557623262-b51c2513a641` | `pv-005` Sweet Granadilla, `tr-008` White Sapote |
| `photo-1595475207225-428b62bda831` | `st-001` Plum, `tr-003` Cherry Guava |

This is an objective presentation defect: the same image cannot accurately represent two different species, so at least one product in each pair is misrepresented. Which one is wrong is unknown (UD-09).

### 5.6 Inconsistent categories

All category references are valid, but the following assignments are semantically questionable (owner review required):

- `ap-005` **Zambarau (Java Plum)** is filed under `apples` ("Apples & Pome Fruits") although it is *Syzygium cumini*, a myrtaceous tree.
- `pv-006` **Grapes**, `pv-007` **Kiwi**, `pv-008` **Dragon Fruit** are filed under `passion` ("Passion, Vine & Climbing"). They are vines or climbing plants, but none is a passion fruit; the category mixes a botanical family with a growth habit.
- `br-005` **Gooseberry** is *Physalis peruviana* (cape gooseberry), not a *Ribes* gooseberry. The category `berries` is defensible for the fruit but the common name is ambiguous.

### 5.7 Undefined climate-zone semantics

There is **no definition anywhere in the repository** of what `Highland`, `Sub-Highland`, `Mid-Altitude`, `Lowland`, `Coast` or `Semi-Arid` mean numerically (altitude, rainfall, temperature). Products assign them inconsistently relative to their own growing-guide altitudes (for example `av-001` says "1,200–2,400m" but lists only Highland/Sub-Highland, while `tr-008` says "500 to 2,500m" and lists Lowland, Mid-Altitude and Highland). The filter works mechanically but its meaning is undefined. **This affects all 53 rows.**

## 6. Factual Accuracy Concerns (require horticultural review)

These are **questions, not corrections**. Each record is a plausible commercial plant name, but the following need a qualified agricultural professional.

| ID | Product | Observation | Why it matters |
|---|---|---|---|
| `ap-003` | Loquat-Apple (Grafted) | Botanical name is `Eriobotrya japonica × Malus` — an intergeneric loquat × apple hybrid claim | Intergeneric hybrid names require horticultural confirmation; customers may buy expecting a specific fruit |
| `tr-010` | Loquat | Same species (`Eriobotrya japonica`) as `ap-003`, but sold under a different category and price | Two products may be the same thing |
| `br-005` | Gooseberry | `Physalis peruviana` is cape gooseberry, not the European gooseberry (*Ribes uva-crispa*) | Buyer confusion |
| `br-006` | Mulberry | Botanical name contains two species: `Morus alba / Morus nigra` | One product cannot be two species; the actual cultivar is unknown |
| `ct-002` | Grape Orange | Common name says orange; botanical name `Citrus × paradisi` is grapefruit | Name/species mismatch |
| `ct-005` | Pixie | `Citrus reticulata 'Pixie'`; `ct-004` is also `Citrus reticulata` | Two mandarins with unclear cultivar distinction |
| `bn-003` | William Banana | Name "William" vs cultivar `'Williams'` | Naming inconsistency |
| `bn-004` | Sweet Banana | Botanical name `Musa acuminata (dessert)` is informal and not a valid cultivar name | Scientific accuracy |
| `pv-003` | Giant Yellow Passion | `Passiflora edulis 'Giant Yellow'` is not a standard cultivar name | May be a marketing name |
| `tr-001` | Pawpaw | `Carica papaya` is papaya; "pawpaw" also refers to *Asimina triloba* in other markets | Regional naming ambiguity |

Also flagged for **claim review** (not necessarily wrong, but unverified marketing/medicinal statements):

| ID | Claim in `description` or tags |
|---|---|
| `br-001` | "Kenya is East Africa's leading strawberry exporter." |
| `br-002` | "Premium superfruit now grown successfully in Kenya's highlands... commanding exceptionally high market prices." |
| `nt-001` | "Kenya is the world's largest macadamia exporter." |
| `tr-002` | "High in vitamin C (4× more than oranges)." |
| `tr-005` | "Celebrated for medicinal properties..." |
| `ap-005` | Tag `medicinal` |

Medical or nutritional claims may require evidence or removal depending on applicable advertising rules; this report makes no legal determination.

## 7. Commercial Data Verification Gaps

| Field | Values present | Status | Who can confirm |
|---|---|---|---|
| `price` | 14 distinct values, KES 100–2,500 | **UNVERIFIED** | Inventory owner |
| `stock` | 4–200, all > 0 | **UNVERIFIED**; semantics unknown (ready-to-ship or supply capacity?) | Inventory owner (UD-03) |
| `rating` | 4.3–4.9 | **UNVERIFIED**; not derived from any review system | Owner (UD-01) |
| `reviewCount` | 7–312 | **UNVERIFIED** | Owner (UD-01) |
| `image` | 53 Unsplash URLs | **UNVERIFIED** as depictions of actual stock | Owner (UD-09) |
| `heightAtDelivery` | Free text | **UNVERIFIED** | Nursery manager |
| `climateZones` | 6 labels | **UNVERIFIED** and undefined | Agronomist |
| `growingGuide` | Free text | **UNVERIFIED** | Agronomist |
| `botanicalName` | Free text | **UNVERIFIED** | Horticulturist |

## 8. Product-Level Validation Summary

Legend:

- **BOT** — botanical or common-name accuracy needs horticultural review.
- **CAT** — category assignment needs owner review.
- **CLAIM** — unverified marketing/medicinal/nutritional claim.
- **DUAL** — the same species appears as another product.
- **IMG-DUP** — image URL shared with another product.

Every row additionally carries the global caveats: price, stock, rating, review count and image accuracy are **unverified**, and climate-zone semantics are **undefined**.

| ID | Name | Category | Structure | Content review flags |
|---|---|---|---|---|
| `av-001` | Hass Avocado | `avocados` | OK | — |
| `av-002` | Fuerte Avocado | `avocados` | OK | — |
| `mg-001` | Apple Mango | `mangoes` | OK | — |
| `mg-002` | Tommy Mango | `mangoes` | OK | — |
| `mg-003` | Kent Mango | `mangoes` | OK | — |
| `ap-001` | Anna Apple | `apples` | OK | — |
| `ap-002` | Wambugu Apple | `apples` | OK | — |
| `ap-003` | Loquat-Apple (Grafted) | `apples` | OK | BOT, DUAL |
| `ap-004` | Pear | `apples` | OK | — |
| `ap-005` | Zambarau (Java Plum) | `apples` | OK | CAT |
| `ct-001` | Orange | `citrus` | OK | — |
| `ct-002` | Grape Orange | `citrus` | OK | BOT |
| `ct-003` | Blood Orange | `citrus` | OK | — |
| `ct-004` | Sandara / Tangerine | `citrus` | OK | IMG-DUP |
| `ct-005` | Pixie | `citrus` | OK | BOT |
| `ct-006` | Lemon | `citrus` | OK | — |
| `ct-007` | Meyer Lemon | `citrus` | OK | — |
| `ct-008` | Lime | `citrus` | OK | — |
| `br-001` | Strawberry | `berries` | OK | CLAIM |
| `br-002` | Blueberry | `berries` | OK | CLAIM |
| `br-003` | Raspberry | `berries` | OK | — |
| `br-004` | Blackberry | `berries` | OK | — |
| `br-005` | Gooseberry | `berries` | OK | BOT |
| `br-006` | Mulberry | `berries` | OK | BOT, IMG-DUP |
| `bn-001` | Giant Cavendish | `bananas` | OK | — |
| `bn-002` | Grand Nain | `bananas` | OK | — |
| `bn-003` | William Banana | `bananas` | OK | BOT |
| `bn-004` | Sweet Banana | `bananas` | OK | BOT |
| `bn-005` | Plantain | `bananas` | OK | — |
| `pv-001` | Grafted Purple Passion | `passion` | OK | — |
| `pv-002` | Yellow Passion | `passion` | OK | — |
| `pv-003` | Giant Yellow Passion | `passion` | OK | BOT |
| `pv-004` | Giant Granadilla | `passion` | OK | — |
| `pv-005` | Sweet Granadilla | `passion` | OK | IMG-DUP |
| `pv-006` | Grapes (Table / Wine) | `passion` | OK | CAT |
| `pv-007` | Kiwi | `passion` | OK | CAT |
| `pv-008` | Dragon Fruit | `passion` | OK | CAT |
| `nt-001` | Macadamia | `nuts` | OK | CLAIM |
| `nt-002` | Cashew Nut | `nuts` | OK | — |
| `st-001` | Plum | `stone` | OK | IMG-DUP |
| `st-002` | Peach | `stone` | OK | — |
| `st-003` | Nectarine | `stone` | OK | IMG-DUP |
| `tr-001` | Pawpaw | `tropical` | OK | BOT |
| `tr-002` | Guava | `tropical` | OK | CLAIM |
| `tr-003` | Cherry Guava | `tropical` | OK | IMG-DUP |
| `tr-004` | Brazilian Cherry | `tropical` | OK | — |
| `tr-005` | Soursop | `tropical` | OK | CLAIM |
| `tr-006` | Custard Apple | `tropical` | OK | IMG-DUP |
| `tr-007` | Jackfruit | `tropical` | OK | — |
| `tr-008` | White Sapote | `tropical` | OK | IMG-DUP |
| `tr-009` | Fig | `tropical` | OK | — |
| `tr-010` | Loquat | `tropical` | OK | BOT, DUAL, IMG-DUP |
| `tr-011` | Pomegranate | `tropical` | OK | — |

**Structural pass rate:** 53/53 rows are structurally valid. **Content review rate:** 26/53 rows carry at least one review flag; the remaining 27 have no flag beyond the global unverified-commercial caveats.

## 9. Structural vs Factual Separation

| Class | Examples | Can the repository prove it? | Action |
|---|---|---|---|
| Structural | duplicate image URLs, weak types, missing model fields | Yes | Fix during canonical migration (with owner approval) |
| Semantic | category assignments, undefined climate zones | Partly | Owner/agronomist decision |
| Factual | botanical names, claims, altitudes | No | Qualified professional review |
| Commercial | price, stock, ratings, reviews | No | Inventory owner verification |

## 10. Recommendations (PROPOSED)

1. Do not "clean" botanical names automatically. Route them through a horticultural reviewer and record the decision.
2. Resolve the `ap-003` / `tr-010` loquat duplication before pricing or stock data is migrated.
3. Replace duplicated images with distinct, owner-supplied images (UD-09).
4. Define numeric meanings for climate zones before using them for filtering or recommendations.
5. Treat `rating` and `reviewCount` as illustrative until reviews exist; label them accordingly in any admin interface.
6. Add a validation script (see `PRODUCT_VALIDATION_RULES.md`) that fails on duplicate IDs, unknown categories and missing required fields.
7. Keep all commercial values unverified until the owner signs off; do not let migration imply verification.

## 11. Open Questions

- **UD-01** Are ratings and review counts authentic?
- **UD-03** What does `stock` represent?
- **UD-06** Are products sold individually, in bulk, or in tiers?
- **UD-08** Are prices verified?
- **UD-09** Are images accurate?
- Which authority will validate botanical and growing information (in-house agronomist, KEPHIS, university extension service)?

## 12. Related Documents

- `PRODUCT_CATALOGUE.md`
- `PRODUCT_CATALOGUE_AUDIT.md`
- `PRODUCT_DOMAIN_MODEL.md`
- `PRODUCT_VALIDATION_RULES.md`
- `PRODUCT_MIGRATION_PLAN.md`
- `BUSINESS_RULES.md`

## 13. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial evidence-based data-quality report. |
