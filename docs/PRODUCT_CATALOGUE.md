# Product Catalogue

**Project:** Mavuno Seedlings
**Document:** `PRODUCT_CATALOGUE.md`
**Phase:** Phase 2 — Data Modelling & Architectural Preparation
**Status:** DRAFT
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

This document is the human-readable reference for the product catalogue currently shipped in `src/data/products.js`: its categories, products, identifiers, commercial attributes and media.

It exists so that engineers and AI agents can understand the catalogue without reverse-engineering a 450-line source file, and so that product identifiers are treated as a stable contract.

## 2. Scope

In scope:

- The 53 product records and 10 categories defined in `src/data/products.js`.
- Identifier stability and field inventory.
- Category membership.
- A note on media URLs.

Out of scope:

- Data-quality judgements (see `PRODUCT_DATA_QUALITY_REPORT.md`).
- Consumer dependencies (see `PRODUCT_CATALOGUE_AUDIT.md`).
- The proposed canonical model (see `PRODUCT_DOMAIN_MODEL.md`).
- Validation rules (see `PRODUCT_VALIDATION_RULES.md`).

## 3. Current Status and Provenance

> **Provenance note (IMPORTANT):** The Phase 2 assignment expected an existing `PRODUCT_CATALOGUE.md`. Repository inspection on 15 December 2026 found **no such file anywhere in the repository** (verified with a recursive glob for `**/PRODUCT_CATALOGUE*.md`; only `docs/PRODUCT_CATALOGUE_AUDIT.md` exists). This document was therefore **reconstructed from `src/data/products.js`** rather than preserved from an earlier version.
>
> If an earlier `PRODUCT_CATALOGUE.md` exists outside the repository (for example in a previous conversation, a design archive, or `src/design.zip`), it must be reconciled with this document before either is approved. See unresolved decision **UD-17**.

All values below are **CONFIRMED** from source at the date above. They are a snapshot: if `products.js` changes, this document is stale until regenerated.

## 4. Source of Truth

| Item | Location | Evidence |
|---|---|---|
| Category records | `CATEGORIES` in `src/data/products.js` (lines 3–14) | CONFIRMED |
| Product records | `PRODUCTS` in `src/data/products.js` (lines 16–450) | CONFIRMED |
| Media | `image` URL string per product | CONFIRMED |

No database, CMS or admin interface currently owns this data. The JavaScript file is the sole source of truth.

## 5. Identity Contract

- Product identifiers are strings of the form `<category-prefix>-<3-digit sequence>`, e.g. `av-001`, `mg-003`, `tr-011`.
- Category identifiers are lowercase words, e.g. `avocados`, `passion`, `tropical`.
- Across 53 products there are **no duplicate product IDs, names or botanical names** (verified programmatically).
- Product IDs are referenced by cart and wishlist persistence. **They must remain stable.** Changing or removing an ID silently drops the corresponding saved cart/wishlist entry on rehydration (see `PRODUCT_MIGRATION_PLAN.md` §9–§11).
- No SKU field exists in the catalogue. Whether the owner maintains official SKUs is unresolved (**UD-07**).

## 6. Categories

There are 10 categories. Every category currently contains at least one product; every product references a valid category.

| Category ID | Label | Emoji | Colour | Products |
|---|---|---|---|---:|
| `avocados` | Avocados | 🥑 | `#4A7C59` | 2 |
| `mangoes` | Mango Varieties | 🥭 | `#C05C2A` | 3 |
| `apples` | Apples & Pome Fruits | 🍏 | `#6BAF6B` | 5 |
| `citrus` | Citrus Fruits | 🍊 | `#E07B2A` | 8 |
| `berries` | Berries & Small Fruits | 🍇 | `#7B5EA7` | 6 |
| `bananas` | Bananas & Plantains | 🍌 | `#D4A853` | 5 |
| `passion` | Passion, Vine & Climbing | 🍈 | `#A05CA0` | 8 |
| `nuts` | Nut & Commercial Trees | 🌰 | `#8B5E3C` | 2 |
| `stone` | Stone Fruits | 🍑 | `#D4856A` | 3 |
| `tropical` | Tropical & Exotic Fruits | 🌴 | `#2E8B57` | 11 |
| **Total** | | | | **53** |

Category `color` is consumed by `Badge.jsx` for category badges; `emoji` and `label` are consumed by `ProductCard`, `ProductDetail`, `Footer`, `Home`, `CategoryFilter` and `ActiveFilterChips`.

## 7. Product Fields

Every product record currently has exactly these 14 fields, all present and correctly typed:

| Field | Type | Example | Notes |
|---|---|---|---|
| `id` | string | `av-001` | Stable identity; used by persistence |
| `name` | string | `Hass Avocado` | Display name |
| `category` | string | `avocados` | Category ID reference |
| `price` | number | `150` | Whole Kenyan shillings; no currency field |
| `botanicalName` | string | `Persea americana 'Hass'` | Free text; sometimes compound |
| `description` | string | — | Marketing/botanical prose |
| `growingGuide` | string | — | Free text with altitude and care advice |
| `heightAtDelivery` | string | `30–50cm` | Free text; sometimes annotated `(sucker)`, `(runners)`, `(cutting)` |
| `climateZones` | string[] | `["Highland","Sub-Highland"]` | Free-text zone names |
| `stock` | number | `48` | Integer; semantics unresolved (**UD-03**) |
| `rating` | number | `4.8` | Static value, not review-derived |
| `reviewCount` | number | `124` | Static value, not review-derived |
| `tags` | string[] | `["bestseller","grafted"]` | 79 distinct tags in use |
| `image` | string | `https://images.unsplash.com/...` | Single URL, no gallery metadata |

## 8. Catalogue Table

Generated directly from `src/data/products.js` on 15 December 2026.

| ID | Name | Category | Botanical name | Price (KES) | Stock | Rating | Reviews | Climate zones | Tags |
|---|---|---|---|---:|---:|---:|---:|---|---|
| `av-001` | Hass Avocado | Avocados (`avocados`) | *Persea americana 'Hass'* | 150 | 48 | 4.8 | 124 | Highland, Sub-Highland | bestseller, grafted, high-yield |
| `av-002` | Fuerte Avocado | Avocados (`avocados`) | *Persea americana 'Fuerte'* | 150 | 35 | 4.6 | 87 | Highland | grafted, pollinator |
| `mg-001` | Apple Mango | Mango Varieties (`mangoes`) | *Mangifera indica 'Apple'* | 150 | 72 | 4.9 | 201 | Lowland, Mid-Altitude | bestseller, grafted, market-favorite |
| `mg-002` | Tommy Mango | Mango Varieties (`mangoes`) | *Mangifera indica 'Tommy Atkins'* | 150 | 55 | 4.4 | 63 | Lowland | export-grade, commercial, grafted |
| `mg-003` | Kent Mango | Mango Varieties (`mangoes`) | *Mangifera indica 'Kent'* | 150 | 41 | 4.7 | 79 | Lowland, Coast | grafted, juicing, large-fruit |
| `ap-001` | Anna Apple | Apples & Pome Fruits (`apples`) | *Malus domestica 'Anna'* | 600 | 20 | 4.5 | 44 | Highland | grafted, rare, highland-specialist |
| `ap-002` | Wambugu Apple | Apples & Pome Fruits (`apples`) | *Malus domestica 'Wambugu'* | 600 | 15 | 4.7 | 38 | Highland, Sub-Highland | kenyan-variety, grafted, low-chill |
| `ap-003` | Loquat-Apple (Grafted) | Apples & Pome Fruits (`apples`) | *Eriobotrya japonica × Malus* | 400 | 12 | 4.3 | 21 | Highland, Sub-Highland | grafted, hybrid, rare |
| `ap-004` | Pear | Apples & Pome Fruits (`apples`) | *Pyrus communis* | 650 | 8 | 4.6 | 17 | Highland | grafted, premium, highland-specialist |
| `ap-005` | Zambarau (Java Plum) | Apples & Pome Fruits (`apples`) | *Syzygium cumini* | 300 | 30 | 4.4 | 52 | Lowland, Mid-Altitude, Highland | indigenous, shade-tree, medicinal |
| `ct-001` | Orange | Citrus Fruits (`citrus`) | *Citrus sinensis* | 200 | 90 | 4.6 | 183 | Lowland, Mid-Altitude | grafted, bestseller, juicing |
| `ct-002` | Grape Orange | Citrus Fruits (`citrus`) | *Citrus × paradisi* | 500 | 18 | 4.8 | 29 | Lowland, Coast | grafted, rare, premium |
| `ct-003` | Blood Orange | Citrus Fruits (`citrus`) | *Citrus sinensis 'Moro'* | 500 | 14 | 4.9 | 41 | Sub-Highland, Highland | grafted, rare, premium, antioxidant-rich |
| `ct-004` | Sandara / Tangerine | Citrus Fruits (`citrus`) | *Citrus reticulata* | 200 | 65 | 4.5 | 98 | Lowland, Mid-Altitude | grafted, easy-peel, family-friendly |
| `ct-005` | Pixie | Citrus Fruits (`citrus`) | *Citrus reticulata 'Pixie'* | 200 | 28 | 4.7 | 34 | Mid-Altitude | grafted, seedless, premium-market |
| `ct-006` | Lemon | Citrus Fruits (`citrus`) | *Citrus limon* | 100 | 120 | 4.4 | 215 | Lowland, Mid-Altitude, Highland | grafted, bestseller, year-round |
| `ct-007` | Meyer Lemon | Citrus Fruits (`citrus`) | *Citrus × meyeri* | 250 | 42 | 4.8 | 67 | Lowland, Mid-Altitude, Highland | grafted, chef-favorite, container-friendly |
| `ct-008` | Lime | Citrus Fruits (`citrus`) | *Citrus aurantiifolia* | 250 | 55 | 4.6 | 89 | Lowland, Coast | grafted, culinary-essential, coastal |
| `br-001` | Strawberry | Berries & Small Fruits (`berries`) | *Fragaria × ananassa* | 100 | 200 | 4.7 | 312 | Highland | bestseller, container-friendly, continuous-harvest |
| `br-002` | Blueberry | Berries & Small Fruits (`berries`) | *Vaccinium corymbosum* | 2200 | 6 | 4.9 | 15 | Highland | premium, superfruit, investment-crop, rare |
| `br-003` | Raspberry | Berries & Small Fruits (`berries`) | *Rubus idaeus* | 500 | 22 | 4.6 | 28 | Highland | premium, export-grade, hotel-market |
| `br-004` | Blackberry | Berries & Small Fruits (`berries`) | *Rubus fruticosus* | 500 | 17 | 4.5 | 22 | Highland, Sub-Highland | premium, smoothie-market, trellis |
| `br-005` | Gooseberry | Berries & Small Fruits (`berries`) | *Physalis peruviana* | 200 | 80 | 4.7 | 156 | Highland | bestseller, export-grade, beginner-friendly |
| `br-006` | Mulberry | Berries & Small Fruits (`berries`) | *Morus alba / Morus nigra* | 150 | 45 | 4.4 | 61 | Lowland, Mid-Altitude, Highland | multi-purpose, fast-growing, shade-tree |
| `bn-001` | Giant Cavendish | Bananas & Plantains (`bananas`) | *Musa acuminata 'Giant Cavendish'* | 250 | 100 | 4.6 | 142 | Lowland, Mid-Altitude | commercial, bestseller, high-yield |
| `bn-002` | Grand Nain | Bananas & Plantains (`bananas`) | *Musa acuminata 'Grand Nain'* | 250 | 85 | 4.7 | 103 | Lowland, Mid-Altitude | commercial, export-grade, tissue-culture |
| `bn-003` | William Banana | Bananas & Plantains (`bananas`) | *Musa acuminata 'Williams'* | 250 | 60 | 4.5 | 78 | Lowland, Mid-Altitude | commercial, transport-resistant, trader-favorite |
| `bn-004` | Sweet Banana | Bananas & Plantains (`bananas`) | *Musa acuminata (dessert)* | 250 | 75 | 4.8 | 189 | Lowland, Mid-Altitude, Highland | home-garden, local-market, bestseller |
| `bn-005` | Plantain | Bananas & Plantains (`bananas`) | *Musa × paradisiaca* | 500 | 40 | 4.5 | 67 | Lowland, Mid-Altitude | cooking-banana, food-security, matoke |
| `pv-001` | Grafted Purple Passion | Passion, Vine & Climbing (`passion`) | *Passiflora edulis f. edulis* | 100 | 150 | 4.8 | 278 | Sub-Highland, Highland | bestseller, grafted, juice-market, export |
| `pv-002` | Yellow Passion | Passion, Vine & Climbing (`passion`) | *Passiflora edulis f. flavicarpa* | 100 | 95 | 4.6 | 112 | Lowland, Mid-Altitude | lowland, fresh-eating, juice-market |
| `pv-003` | Giant Yellow Passion | Passion, Vine & Climbing (`passion`) | *Passiflora edulis 'Giant Yellow'* | 150 | 30 | 4.8 | 44 | Lowland, Mid-Altitude | large-fruit, premium-retail, rare |
| `pv-004` | Giant Granadilla | Passion, Vine & Climbing (`passion`) | *Passiflora quadrangularis* | 150 | 12 | 4.5 | 19 | Lowland, Mid-Altitude | ornamental, giant-fruit, rare |
| `pv-005` | Sweet Granadilla | Passion, Vine & Climbing (`passion`) | *Passiflora ligularis* | 100 | 22 | 4.9 | 36 | Sub-Highland, Highland | sweet, children-favorite, highland |
| `pv-006` | Grapes (Table / Wine) | Passion, Vine & Climbing (`passion`) | *Vitis vinifera* | 300 | 25 | 4.4 | 31 | Lowland, Semi-Arid | wine, fresh-eating, trellis |
| `pv-007` | Kiwi | Passion, Vine & Climbing (`passion`) | *Actinidia deliciosa* | 400 | 8 | 4.7 | 13 | Highland | rare, premium, highland-specialist, vitamin-c |
| `pv-008` | Dragon Fruit | Passion, Vine & Climbing (`passion`) | *Selenicereus undatus* | 500 | 18 | 4.8 | 37 | Lowland, Semi-Arid | exotic, premium-retail, low-water, photogenic |
| `nt-001` | Macadamia | Nut & Commercial Trees (`nuts`) | *Macadamia integrifolia* | 400 | 33 | 4.9 | 87 | Mid-Altitude, Highland | commercial, export, long-term-investment, grafted |
| `nt-002` | Cashew Nut | Nut & Commercial Trees (`nuts`) | *Anacardium occidentale* | 700 | 20 | 4.7 | 42 | Lowland, Coast, Semi-Arid | commercial, coastal, drought-tolerant, cash-crop |
| `st-001` | Plum | Stone Fruits (`stone`) | *Prunus salicina* | 450 | 16 | 4.5 | 24 | Highland | grafted, premium-retail, highland |
| `st-002` | Peach | Stone Fruits (`stone`) | *Prunus persica* | 800 | 10 | 4.7 | 18 | Highland | grafted, premium, luxury-market, highland-specialist |
| `st-003` | Nectarine | Stone Fruits (`stone`) | *Prunus persica var. nucipersica* | 2500 | 4 | 4.9 | 7 | Highland | ultra-rare, luxury, hotel-market, collector |
| `tr-001` | Pawpaw | Tropical & Exotic Fruits (`tropical`) | *Carica papaya* | 100 | 150 | 4.6 | 267 | Lowland, Mid-Altitude | bestseller, fast-fruiting, year-round, beginner-friendly |
| `tr-002` | Guava | Tropical & Exotic Fruits (`tropical`) | *Psidium guajava* | 100 | 95 | 4.7 | 198 | Lowland, Mid-Altitude, Highland | bestseller, nutrient-rich, low-maintenance |
| `tr-003` | Cherry Guava | Tropical & Exotic Fruits (`tropical`) | *Psidium cattleyanum* | 500 | 14 | 4.6 | 22 | Lowland, Mid-Altitude | ornamental, compact, intense-flavor |
| `tr-004` | Brazilian Cherry | Tropical & Exotic Fruits (`tropical`) | *Eugenia uniflora* | 500 | 11 | 4.5 | 16 | Lowland, Mid-Altitude | ornamental, jam-making, container-friendly |
| `tr-005` | Soursop | Tropical & Exotic Fruits (`tropical`) | *Annona muricata* | 300 | 20 | 4.7 | 54 | Lowland, Coast | medicinal, health-market, tropical |
| `tr-006` | Custard Apple | Tropical & Exotic Fruits (`tropical`) | *Annona squamosa* | 300 | 15 | 4.5 | 28 | Lowland | exotic, tropical, premium-retail |
| `tr-007` | Jackfruit | Tropical & Exotic Fruits (`tropical`) | *Artocarpus heterophyllus* | 300 | 28 | 4.6 | 47 | Lowland, Coast | shade-tree, large-fruit, fast-growing, food-security |
| `tr-008` | White Sapote | Tropical & Exotic Fruits (`tropical`) | *Casimiroa edulis* | 300 | 9 | 4.7 | 12 | Lowland, Mid-Altitude, Highland | rare, adaptable, market-opportunity, grafted |
| `tr-009` | Fig | Tropical & Exotic Fruits (`tropical`) | *Ficus carica* | 800 | 12 | 4.8 | 33 | Mid-Altitude, Highland, Semi-Arid | premium, drought-tolerant, twice-yearly, health-market |
| `tr-010` | Loquat | Tropical & Exotic Fruits (`tropical`) | *Eriobotrya japonica* | 100 | 35 | 4.5 | 49 | Mid-Altitude, Highland | ornamental, early-season, home-garden |
| `tr-011` | Pomegranate | Tropical & Exotic Fruits (`tropical`) | *Punica granatum* | 300 | 22 | 4.7 | 58 | Lowland, Semi-Arid | drought-tolerant, antioxidant-rich, health-market |

## 8. Media

- All 53 products use a single `image` URL hosted on `images.unsplash.com` (verified: 53/53).
- There are 48 distinct URLs; **5 URLs are shared by two products each**:
  - `photo-1557800636-894a64c1696f` → `ct-004` (Sandara / Tangerine), `tr-010` (Loquat)
  - `photo-1600271886742-f049cd451bba` → `ct-005` (Pixie), `tr-006` (Custard Apple)
  - `photo-1597714026720-8f74c62310ba` → `br-006` (Mulberry), `st-003` (Nectarine)
  - `photo-1565557623262-b51c2513a641` → `pv-005` (Sweet Granadilla), `tr-008` (White Sapote)
  - `photo-1595475207225-428b62bda831` → `st-001` (Plum), `tr-003` (Cherry Guava)
- Whether these images depict the actual seedlings offered is unverified (**UD-09**).

## 9. Aggregate Facts (verified)

| Metric | Value |
|---|---|
| Products | 53 |
| Categories | 10 |
| Distinct product IDs | 53 |
| Distinct names | 53 |
| Distinct botanical-name strings | 53 |
| Price range | KES 100 – KES 2,500 |
| Distinct prices | 14 |
| Stock range | 4 – 200 |
| Products out of stock | 0 |
| Products with stock ≤ 10 | 6 (`ap-004`, `br-002`, `pv-007`, `st-002`, `st-003`, `tr-008`) |
| Rating range | 4.3 – 4.9 |
| Review-count range | 7 – 312 |
| Climate zones in use | Coast, Highland, Lowland, Mid-Altitude, Semi-Arid, Sub-Highland |
| Distinct tags | 79 |

Every product field is present and correctly typed, but none of the commercial or botanical values has been independently verified.

## 10. Open Questions

- **UD-01** Are ratings and review counts authentic?
- **UD-07** Does the owner maintain official SKUs?
- **UD-08** Are current prices verified?
- **UD-09** Do the images represent the actual seedlings?
- **UD-17** Does a prior `PRODUCT_CATALOGUE.md` exist outside the repository?

## 11. Related Documents

- `PRODUCT_CATALOGUE_AUDIT.md` — implementation and consumer audit
- `PRODUCT_DATA_QUALITY_REPORT.md` — field and content quality
- `PRODUCT_DOMAIN_MODEL.md` — proposed canonical model
- `PRODUCT_VALIDATION_RULES.md` — field validation
- `PRODUCT_MIGRATION_PLAN.md` — migration strategy
- `README.md` — documentation index

## 12. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Reconstructed from `src/data/products.js`; no prior version existed in the repository. |
