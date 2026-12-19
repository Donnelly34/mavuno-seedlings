# Three-Batch Publication Manifest

**Project:** Mavuno Seedlings
**Document:** `THREE_BATCH_PUBLICATION_MANIFEST.md`
**Branch:** `feat/backend-foundation`
**Base HEAD:** `9391978148bbd9f9b4e8e385488f81fa84d0dfd8`
**Date:** 19 December 2026
**Status:** CURRENT

> This manifest classifies every modified and untracked file in the working
> tree into three sequential publication batches. It is the exact source for
> the owner's staging commands. No commit or push has been performed.
>
> **Never use `git add .` or `git add -A`.** The explicit lists below exist so
> that ignored local files (`.env`, `dist/`, `node_modules/`) and owner-review
> items cannot slip into a commit.

---

## 1. Summary

| Batch | Commit message | Files |
|---|---|---:|
| A — Backend foundation | `feat(backend): catalogue, owner authentication and commerce foundation` | 86 |
| B — Frontend experience | `feat(frontend): storefront polish, admin surface and project status` | 51 |
| C — Documentation and governance | `docs: architecture, decisions, audits and presentation readiness` | 39 |
| **Total** | | **176** |

Counts match the working tree exactly: 49 modified tracked files, 1 deleted
tracked file (`src/design.zip`) and 126 untracked files (including this manifest
and the readiness report) = 176 entries. A coverage check confirmed every
working-tree entry is listed once and no file is assigned to two batches.

## 2. Batch order and dependencies

Publish in the order **A → B → C**.

1. **Batch A (backend foundation)** is independent. It also publishes the
   final `.gitignore`, so `backend/.env` is protected from the first commit.
2. **Batch B (frontend experience)** builds against the repository root and
   contains the admin UI that calls the Batch A API at runtime. It does not
   need Batch A to compile, but the admin surface is only meaningful with the
   backend published.
3. **Batch C (documentation and governance)** describes Batches A and B, so it
   must come last. It includes the root README, the documentation index, the
   handover guide, this manifest and the readiness report.

No file appears in more than one batch.

## 3. Exclusions

These files exist locally but are deliberately **not** published. They are
excluded by `.gitignore` and are not in any staging list.

| File / directory | Reason | Decision |
|---|---|---|
| `backend/.env` | Local secrets and environment values | EXCLUDE |
| `backend/dist/` | Generated backend build output | EXCLUDE |
| `backend/node_modules/` | Installed dependencies | EXCLUDE |
| `dist/` | Generated frontend build output | EXCLUDE |
| `node_modules/` | Installed dependencies | EXCLUDE |
| `*.log`, `.DS_Store`, `.vscode/`, `.idea/` | Ignored local/tool artefacts (none currently present) | EXCLUDE |

No local database, certificate, key or log file was found outside these ignored
directories.

## 4. Owner-review items

| Item | Classification | Explanation |
|---|---|---|
| Business content (prices, stock, photographs, delivery rates, payment and refund policy, support contacts, social links) | OWNER REVIEW REQUIRED | Unverified demonstration values remain in the catalogue. The Project Status page lists them as owner inputs. |
| `docs/M1_*` design documents | OWNER REVIEW RECOMMENDED | Payment design research only; nothing is implemented. They are clearly marked DRAFT and are safe to publish. |

All 176 entries in the three batches are classified **INCLUDE**. No file in the
pending publication set is excluded or unclassified.

---

## 5. Batch A — Backend foundation

**Commit message:**

```text
feat(backend): catalogue, owner authentication and commerce foundation
```

### 5.1 Inventory

| File path | Change type | Batch | Purpose | Publication decision |
|---|---|---|---|---|
| `.github/workflows/backend-ci.yml` | New | A | Backend CI workflow | INCLUDE |
| `.gitignore` | Modified | A | Ignore local env, build and dependency artefacts | INCLUDE |
| `backend/.env.example` | New | A | Backend environment template (admin auth documented) | INCLUDE |
| `backend/drizzle.config.ts` | New | A | Drizzle Kit config | INCLUDE |
| `backend/drizzle/0000_secret_donald_blake.sql` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/0001_steady_madrox.sql` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/0002_publication_image_integrity.sql` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/0003_regular_cammi.sql` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/0004_neat_molecule_man.sql` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/meta/_journal.json` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/meta/0000_snapshot.json` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/meta/0001_snapshot.json` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/meta/0002_snapshot.json` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/meta/0003_snapshot.json` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/meta/0004_snapshot.json` | New | A | Database migration or Drizzle metadata | INCLUDE |
| `backend/drizzle/README.md` | New | A | Drizzle migration notes | INCLUDE |
| `backend/package-lock.json` | New | A | Backend package manifest / lockfile | INCLUDE |
| `backend/package.json` | New | A | Backend package manifest / lockfile | INCLUDE |
| `backend/README.md` | New | A | Backend setup, environment and operations guide | INCLUDE |
| `backend/src/cli/admin-password.ts` | New | A | Administrator password CLI | INCLUDE |
| `backend/src/config/env.ts` | New | A | Validated environment contract | INCLUDE |
| `backend/src/db/schema.ts` | New | A | Drizzle schema re-export | INCLUDE |
| `backend/src/main.ts` | New | A | Backend API entrypoint | INCLUDE |
| `backend/src/modules/catalogue/application/catalogue-service.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/application/public-dto.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/application/validation.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/domain/product.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/domain/repository.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/http/routes.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/index.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/infrastructure/catalogue-repository.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/infrastructure/legacy-import.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/catalogue/infrastructure/schema.ts` | New | A | Catalogue module source | INCLUDE |
| `backend/src/modules/identity/application/admin-auth-service.ts` | New | A | Identity / admin-auth module source | INCLUDE |
| `backend/src/modules/identity/http/routes.ts` | New | A | Identity / admin-auth module source | INCLUDE |
| `backend/src/modules/identity/index.ts` | New | A | Identity / admin-auth module source | INCLUDE |
| `backend/src/modules/identity/infrastructure/admin-session-repository.ts` | New | A | Identity / admin-auth module source | INCLUDE |
| `backend/src/modules/identity/infrastructure/schema.ts` | New | A | Identity / admin-auth module source | INCLUDE |
| `backend/src/modules/README.md` | New | A | Backend module conventions | INCLUDE |
| `backend/src/platform/auth/cookies.ts` | New | A | Auth primitives (cookies, CSRF, password, sessions) | INCLUDE |
| `backend/src/platform/auth/csrf.ts` | New | A | Auth primitives (cookies, CSRF, password, sessions) | INCLUDE |
| `backend/src/platform/auth/password.ts` | New | A | Auth primitives (cookies, CSRF, password, sessions) | INCLUDE |
| `backend/src/platform/auth/session-token.ts` | New | A | Auth primitives (cookies, CSRF, password, sessions) | INCLUDE |
| `backend/src/platform/db/client.ts` | New | A | Database platform (pool, migrations, transactions) | INCLUDE |
| `backend/src/platform/db/health.ts` | New | A | Database platform (pool, migrations, transactions) | INCLUDE |
| `backend/src/platform/db/migrate.ts` | New | A | Database platform (pool, migrations, transactions) | INCLUDE |
| `backend/src/platform/db/pool.ts` | New | A | Database platform (pool, migrations, transactions) | INCLUDE |
| `backend/src/platform/db/transaction.ts` | New | A | Database platform (pool, migrations, transactions) | INCLUDE |
| `backend/src/platform/http/error-handler.ts` | New | A | HTTP server, errors and health routes | INCLUDE |
| `backend/src/platform/http/errors.ts` | New | A | HTTP server, errors and health routes | INCLUDE |
| `backend/src/platform/http/routes/health.ts` | New | A | HTTP server, errors and health routes | INCLUDE |
| `backend/src/platform/http/server.ts` | New | A | HTTP server, errors and health routes | INCLUDE |
| `backend/src/platform/logging/logger.ts` | New | A | Logging and redaction | INCLUDE |
| `backend/src/platform/logging/sanitize.ts` | New | A | Logging and redaction | INCLUDE |
| `backend/src/shared/money.ts` | New | A | Money value object | INCLUDE |
| `backend/src/shared/policies/authorization.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/cart-reconciliation.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/delivery-pricing.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/index.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/inventory-policy.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/payment-acceptance.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/policy-error.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/src/shared/policies/refund-policy.ts` | New | A | Fail-closed business policy boundary | INCLUDE |
| `backend/tests/fixtures/migrations/0000_migration_probe.sql` | New | A | Backend test fixture | INCLUDE |
| `backend/tests/fixtures/migrations/meta/_journal.json` | New | A | Backend test fixture | INCLUDE |
| `backend/tests/helpers/env.ts` | New | A | Backend test helper | INCLUDE |
| `backend/tests/helpers/test-database.ts` | New | A | Backend test helper | INCLUDE |
| `backend/tests/integration/admin-auth.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/catalogue.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/db.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/health.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/http.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/migrate.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/pool.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/integration/transaction.test.ts` | New | A | Backend integration test (needs TEST_DATABASE_URL) | INCLUDE |
| `backend/tests/unit/catalogue-validation.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/config.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/errors.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/frontend-catalogue-adapter.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/logger-redaction.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/money.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/policies.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/test-database-guard.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tests/unit/transaction.test.ts` | New | A | Backend unit test | INCLUDE |
| `backend/tsconfig.build.json` | New | A | Backend TypeScript config | INCLUDE |
| `backend/tsconfig.json` | New | A | Backend TypeScript config | INCLUDE |

### 5.2 Staging commands

Run from the repository root.

```bash
git add -- ".github/workflows/backend-ci.yml" ".gitignore" "backend/.env.example" "backend/drizzle.config.ts"
git add -- "backend/drizzle/0000_secret_donald_blake.sql" "backend/drizzle/0001_steady_madrox.sql" "backend/drizzle/0002_publication_image_integrity.sql" "backend/drizzle/0003_regular_cammi.sql"
git add -- "backend/drizzle/0004_neat_molecule_man.sql" "backend/drizzle/meta/_journal.json" "backend/drizzle/meta/0000_snapshot.json" "backend/drizzle/meta/0001_snapshot.json"
git add -- "backend/drizzle/meta/0002_snapshot.json" "backend/drizzle/meta/0003_snapshot.json" "backend/drizzle/meta/0004_snapshot.json" "backend/drizzle/README.md"
git add -- "backend/package-lock.json" "backend/package.json" "backend/README.md" "backend/src/cli/admin-password.ts"
git add -- "backend/src/config/env.ts" "backend/src/db/schema.ts" "backend/src/main.ts" "backend/src/modules/catalogue/application/catalogue-service.ts"
git add -- "backend/src/modules/catalogue/application/public-dto.ts" "backend/src/modules/catalogue/application/validation.ts" "backend/src/modules/catalogue/domain/product.ts" "backend/src/modules/catalogue/domain/repository.ts"
git add -- "backend/src/modules/catalogue/http/routes.ts" "backend/src/modules/catalogue/index.ts" "backend/src/modules/catalogue/infrastructure/catalogue-repository.ts" "backend/src/modules/catalogue/infrastructure/legacy-import.ts"
git add -- "backend/src/modules/catalogue/infrastructure/schema.ts" "backend/src/modules/identity/application/admin-auth-service.ts" "backend/src/modules/identity/http/routes.ts" "backend/src/modules/identity/index.ts"
git add -- "backend/src/modules/identity/infrastructure/admin-session-repository.ts" "backend/src/modules/identity/infrastructure/schema.ts" "backend/src/modules/README.md" "backend/src/platform/auth/cookies.ts"
git add -- "backend/src/platform/auth/csrf.ts" "backend/src/platform/auth/password.ts" "backend/src/platform/auth/session-token.ts" "backend/src/platform/db/client.ts"
git add -- "backend/src/platform/db/health.ts" "backend/src/platform/db/migrate.ts" "backend/src/platform/db/pool.ts" "backend/src/platform/db/transaction.ts"
git add -- "backend/src/platform/http/error-handler.ts" "backend/src/platform/http/errors.ts" "backend/src/platform/http/routes/health.ts" "backend/src/platform/http/server.ts"
git add -- "backend/src/platform/logging/logger.ts" "backend/src/platform/logging/sanitize.ts" "backend/src/shared/money.ts" "backend/src/shared/policies/authorization.ts"
git add -- "backend/src/shared/policies/cart-reconciliation.ts" "backend/src/shared/policies/delivery-pricing.ts" "backend/src/shared/policies/index.ts" "backend/src/shared/policies/inventory-policy.ts"
git add -- "backend/src/shared/policies/payment-acceptance.ts" "backend/src/shared/policies/policy-error.ts" "backend/src/shared/policies/refund-policy.ts" "backend/tests/fixtures/migrations/0000_migration_probe.sql"
git add -- "backend/tests/fixtures/migrations/meta/_journal.json" "backend/tests/helpers/env.ts" "backend/tests/helpers/test-database.ts" "backend/tests/integration/admin-auth.test.ts"
git add -- "backend/tests/integration/catalogue.test.ts" "backend/tests/integration/db.test.ts" "backend/tests/integration/health.test.ts" "backend/tests/integration/http.test.ts"
git add -- "backend/tests/integration/migrate.test.ts" "backend/tests/integration/pool.test.ts" "backend/tests/integration/transaction.test.ts" "backend/tests/unit/catalogue-validation.test.ts"
git add -- "backend/tests/unit/config.test.ts" "backend/tests/unit/errors.test.ts" "backend/tests/unit/frontend-catalogue-adapter.test.ts" "backend/tests/unit/logger-redaction.test.ts"
git add -- "backend/tests/unit/money.test.ts" "backend/tests/unit/policies.test.ts" "backend/tests/unit/test-database-guard.test.ts" "backend/tests/unit/transaction.test.ts"
git add -- "backend/tsconfig.build.json" "backend/tsconfig.json"
```

### 5.3 Inspect, commit and push

```bash
git status --short
git diff --cached --stat
git diff --cached --check
git diff --cached          # read the staged diff, then press q
git commit -m "feat(backend): catalogue, owner authentication and commerce foundation"
git log -1 --stat --oneline
```

Before the **first push**, verify the current remote state. Do this fresh: an
earlier remote-state audit is not proof of the current remote.

```bash
git fetch origin
git ls-remote --heads origin feat/backend-foundation main
```

If `origin/feat/backend-foundation` already exists unexpectedly, **stop** and
inspect its history before attempting publication. **Never force-push.**

```bash
git push -u origin feat/backend-foundation
```

Post-push verification:

```bash
git fetch origin
git status -sb
git rev-parse HEAD
git rev-parse origin/feat/backend-foundation
```

`HEAD` and `origin/feat/backend-foundation` must be identical and the status
must show no divergence. **Stop if they differ.**

---

## 6. Batch B — Frontend experience

**Commit message:**

```text
feat(frontend): storefront polish, admin surface and project status
```

### 6.1 Inventory

| File path | Change type | Batch | Purpose | Publication decision |
|---|---|---|---|---|
| `index.html` | Modified | B | Frontend entry document (SEO metadata, fonts) | INCLUDE |
| `src/App.jsx` | Modified | B | Route table and app shell | INCLUDE |
| `src/components/admin/CatalogueSeparationNotice.jsx` | New | B | Admin catalogue notice component | INCLUDE |
| `src/components/filters/ActiveFilterChips.jsx` | Modified | B | Catalogue filter component | INCLUDE |
| `src/components/filters/FilterSidebar.jsx` | Modified | B | Catalogue filter component | INCLUDE |
| `src/components/filters/sidebar/CategoryFilter.jsx` | Modified | B | Catalogue filter component | INCLUDE |
| `src/components/filters/sidebar/ClimateZoneFilter.jsx` | Modified | B | Catalogue filter component | INCLUDE |
| `src/components/filters/sidebar/PriceFilter.jsx` | Modified | B | Catalogue filter component | INCLUDE |
| `src/components/filters/sidebar/TagFilter.jsx` | Modified | B | Catalogue filter component | INCLUDE |
| `src/components/home/FeaturedSeedlingsCarousel.jsx` | New | B | Homepage carousel component | INCLUDE |
| `src/components/layout/Footer.jsx` | Modified | B | Layout component (navbar, footer, shell) | INCLUDE |
| `src/components/layout/Layout.jsx` | Modified | B | Layout component (navbar, footer, shell) | INCLUDE |
| `src/components/layout/Navbar.jsx` | Modified | B | Layout component (navbar, footer, shell) | INCLUDE |
| `src/components/product/ProductCard.jsx` | Modified | B | Product presentation component | INCLUDE |
| `src/components/ui/Button.jsx` | Modified | B | Design-system UI primitive | INCLUDE |
| `src/components/ui/ButtonLink.jsx` | New | B | Design-system UI primitive | INCLUDE |
| `src/data/projectStatus.js` | New | B | Project Status content (status, roadmap, owner inputs) | INCLUDE |
| `src/data/siteConfig.js` | New | B | Site configuration (social links, contact placeholders) | INCLUDE |
| `src/design.zip` | Deleted | B | Retired design-system scaffold archive (owner-approved removal) | INCLUDE |
| `src/design/accessibility/contrast.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/accessibility/focus.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/accessibility/index.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/accessibility/interaction.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/accessibility/motion.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/behavior/index.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/behavior/motion.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/behavior/scroll.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/behavior/variants.js` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/design/tokens/foundation.css` | Modified | B | Design tokens, accessibility and behaviour | INCLUDE |
| `src/domain/catalogueAdapter.js` | New | B | Transitional catalogue adapter (no runtime consumer) | INCLUDE |
| `src/hooks/useCarousel.js` | New | B | Shared React hook | INCLUDE |
| `src/hooks/useReducedMotion.js` | Modified | B | Shared React hook | INCLUDE |
| `src/index.css` | Modified | B | Global styles and utility layers | INCLUDE |
| `src/lib/adminApi.js` | New | B | Admin API client | INCLUDE |
| `src/pages/About.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/admin/AdminCatalogue.jsx` | New | B | Admin interface page | INCLUDE |
| `src/pages/admin/AdminLayout.jsx` | New | B | Admin interface page | INCLUDE |
| `src/pages/admin/AdminLogin.jsx` | New | B | Admin interface page | INCLUDE |
| `src/pages/admin/AdminProductEdit.jsx` | New | B | Admin interface page | INCLUDE |
| `src/pages/Cart.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/Checkout.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/Home.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/NotFound.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/ProductDetail.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/ProjectStatus.jsx` | New | B | Client-facing Project Status page | INCLUDE |
| `src/pages/Shop.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/pages/Wishlist.jsx` | Modified | B | Storefront page | INCLUDE |
| `src/store/persistence.js` | Modified | B | Client state store / persistence | INCLUDE |
| `src/store/useCartStore.js` | Modified | B | Client state store / persistence | INCLUDE |
| `src/store/useWishlistStore.js` | Modified | B | Client state store / persistence | INCLUDE |
| `tailwind.config.js` | Modified | B | Tailwind theme configuration | INCLUDE |

### 6.2 Staging commands

```bash
git add -- "index.html" "src/App.jsx" "src/components/admin/CatalogueSeparationNotice.jsx" "src/components/filters/ActiveFilterChips.jsx"
git add -- "src/components/filters/FilterSidebar.jsx" "src/components/filters/sidebar/CategoryFilter.jsx" "src/components/filters/sidebar/ClimateZoneFilter.jsx" "src/components/filters/sidebar/PriceFilter.jsx"
git add -- "src/components/filters/sidebar/TagFilter.jsx" "src/components/home/FeaturedSeedlingsCarousel.jsx" "src/components/layout/Footer.jsx" "src/components/layout/Layout.jsx"
git add -- "src/components/layout/Navbar.jsx" "src/components/product/ProductCard.jsx" "src/components/ui/Button.jsx" "src/components/ui/ButtonLink.jsx"
git add -- "src/data/projectStatus.js" "src/data/siteConfig.js" "src/design.zip" "src/design/accessibility/contrast.js" "src/design/accessibility/focus.js"
git add -- "src/design/accessibility/index.js" "src/design/accessibility/interaction.js" "src/design/accessibility/motion.js" "src/design/behavior/index.js"
git add -- "src/design/behavior/motion.js" "src/design/behavior/scroll.js" "src/design/behavior/variants.js" "src/design/tokens/foundation.css"
git add -- "src/domain/catalogueAdapter.js" "src/hooks/useCarousel.js" "src/hooks/useReducedMotion.js" "src/index.css"
git add -- "src/lib/adminApi.js" "src/pages/About.jsx" "src/pages/admin/AdminCatalogue.jsx" "src/pages/admin/AdminLayout.jsx"
git add -- "src/pages/admin/AdminLogin.jsx" "src/pages/admin/AdminProductEdit.jsx" "src/pages/Cart.jsx" "src/pages/Checkout.jsx"
git add -- "src/pages/Home.jsx" "src/pages/NotFound.jsx" "src/pages/ProductDetail.jsx" "src/pages/ProjectStatus.jsx"
git add -- "src/pages/Shop.jsx" "src/pages/Wishlist.jsx" "src/store/persistence.js" "src/store/useCartStore.js"
git add -- "src/store/useWishlistStore.js" "tailwind.config.js"
```

### 6.3 Inspect, commit and push

```bash
git status --short
git diff --cached --stat
git diff --cached --check
git diff --cached          # read the staged diff, then press q
git commit -m "feat(frontend): storefront polish, admin surface and project status"
git log -1 --stat --oneline
git push origin feat/backend-foundation
```

Post-push verification:

```bash
git fetch origin
git status -sb
git rev-parse HEAD
git rev-parse origin/feat/backend-foundation
```

**Stop if the hashes differ or the status shows divergence.**

---

## 7. Batch C — Documentation and governance

**Commit message:**

```text
docs: architecture, decisions, audits and presentation readiness
```

### 7.1 Inventory

| File path | Change type | Batch | Purpose | Publication decision |
|---|---|---|---|---|
| `docs/AB_FOUNDATION_IMPLEMENTATION_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/AB_FOUNDATION_R1_CORRECTIVE_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/ACCESSIBILITY_REMEDIATION_REGISTER.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/ACCESSIBILITY_STANDARDS.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/API_SPECIFICATION.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/ARCHITECTURE_DECISION_RECORD.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/B0_IMPLEMENTATION_CHANGELOG.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/B1_FINAL_CLOSURE_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/B1_FINAL_VERIFICATION_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/B1_IMPLEMENTATION_CHANGELOG.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/BACKEND_AGENT_HANDOFF.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/BACKEND_ARCHITECTURE.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/BACKEND_CORRECTION_NOTICE.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/BACKEND_IMPLEMENTATION_PLAN.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/BEHAVIOUR_REMEDIATION_REGISTER.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/BEHAVIOUR_STANDARDS.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/BUSINESS_RULES.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/D1_DISCOVERY_AND_IMPLEMENTATION_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/DATABASE_SCHEMA.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/DECISION_TO_CODE_TRACEABILITY.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/DEVELOPER_HANDOVER_GUIDE.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/DOMAIN_MODEL.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/FINAL_PUBLICATION_READINESS_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_CHANGELOG.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_COMMERCE_DEPENDENCY_CONTRACTS.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_CORRECTION_PLAN.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_CORRECTION_TRACEABILITY.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_CORRECTIVE_AUDIT_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_CORRECTIVE_RECONCILIATION_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_DARAJA_TECHNICAL_RESEARCH.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_OPEN_DECISIONS_AND_RECOMMENDATIONS.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_PAYMENT_ARCHITECTURE.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_PAYMENT_STATE_MACHINE.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/M1_SECURITY_AND_TRUST_MODEL.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/PRE_D1_PROJECT_READINESS_REPORT.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `docs/README.md` | Modified | C | Documentation index and conventions | INCLUDE |
| `docs/SECURITY_REQUIREMENTS.md` | Modified | C | Engineering documentation and governance record | INCLUDE |
| `docs/THREE_BATCH_PUBLICATION_MANIFEST.md` | New | C | Engineering documentation and governance record | INCLUDE |
| `README.md` | Modified | C | Root project overview, status and attribution | INCLUDE |

### 7.2 Staging commands

```bash
git add -- "docs/AB_FOUNDATION_IMPLEMENTATION_REPORT.md" "docs/AB_FOUNDATION_R1_CORRECTIVE_REPORT.md" "docs/ACCESSIBILITY_REMEDIATION_REGISTER.md" "docs/ACCESSIBILITY_STANDARDS.md"
git add -- "docs/API_SPECIFICATION.md" "docs/ARCHITECTURE_DECISION_RECORD.md" "docs/B0_IMPLEMENTATION_CHANGELOG.md" "docs/B1_FINAL_CLOSURE_REPORT.md"
git add -- "docs/B1_FINAL_VERIFICATION_REPORT.md" "docs/B1_IMPLEMENTATION_CHANGELOG.md" "docs/BACKEND_AGENT_HANDOFF.md" "docs/BACKEND_ARCHITECTURE.md"
git add -- "docs/BACKEND_CORRECTION_NOTICE.md" "docs/BACKEND_IMPLEMENTATION_PLAN.md" "docs/BEHAVIOUR_REMEDIATION_REGISTER.md" "docs/BEHAVIOUR_STANDARDS.md"
git add -- "docs/BUSINESS_RULES.md" "docs/D1_DISCOVERY_AND_IMPLEMENTATION_REPORT.md" "docs/DATABASE_SCHEMA.md" "docs/DECISION_TO_CODE_TRACEABILITY.md"
git add -- "docs/DEVELOPER_HANDOVER_GUIDE.md" "docs/DOMAIN_MODEL.md" "docs/FINAL_PUBLICATION_READINESS_REPORT.md" "docs/M1_CHANGELOG.md"
git add -- "docs/M1_COMMERCE_DEPENDENCY_CONTRACTS.md" "docs/M1_CORRECTION_PLAN.md" "docs/M1_CORRECTION_TRACEABILITY.md" "docs/M1_CORRECTIVE_AUDIT_REPORT.md"
git add -- "docs/M1_CORRECTIVE_RECONCILIATION_REPORT.md" "docs/M1_DARAJA_TECHNICAL_RESEARCH.md" "docs/M1_OPEN_DECISIONS_AND_RECOMMENDATIONS.md" "docs/M1_PAYMENT_ARCHITECTURE.md"
git add -- "docs/M1_PAYMENT_STATE_MACHINE.md" "docs/M1_SECURITY_AND_TRUST_MODEL.md" "docs/PRE_D1_PROJECT_READINESS_REPORT.md" "docs/README.md"
git add -- "docs/SECURITY_REQUIREMENTS.md" "docs/THREE_BATCH_PUBLICATION_MANIFEST.md" "README.md"
```

### 7.3 Inspect, commit and push

```bash
git status --short
git diff --cached --stat
git diff --cached --check
git diff --cached          # read the staged diff, then press q
git commit -m "docs: architecture, decisions, audits and presentation readiness"
git log -1 --stat --oneline
git push origin feat/backend-foundation
```

Post-push verification:

```bash
git fetch origin
git status -sb
git rev-parse HEAD
git rev-parse origin/feat/backend-foundation
```

**Stop if the hashes differ or the status shows divergence.**

---

## 8. Pre-flight checklist

Run before Batch A:

```bash
pwd                                   # repository root
git branch --show-current             # feat/backend-foundation
git rev-parse HEAD                    # 9391978148bbd9f9b4e8e385488f81fa84d0dfd8
git remote -v                         # origin = Donnelly34/mavuno-seedlings
git status --short                    # same modified/deleted/untracked set as this manifest
git diff --cached --stat              # must be empty
```

Do not proceed if the branch, HEAD or remote differs, or if anything is
already staged.

## 9. Post-publication state

After all three pushes, `git status` should be clean (apart from ignored files)
and `origin/feat/backend-foundation` should equal the local HEAD. The owner can
then open the pull request for `feat/backend-foundation` → `main` if desired.
No pull request, merge or force-push is part of this manifest.
