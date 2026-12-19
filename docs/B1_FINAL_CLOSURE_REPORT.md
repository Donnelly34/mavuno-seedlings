# B1 Final Closure Report

**Project:** Mavuno Seedlings
**Milestone:** B1 — Catalogue
**Status:** DRAFT FOR OWNER REVIEW
**Date:** 17 December 2026
**Branch:** `feat/backend-foundation`
**HEAD:** `9391978148bbd9f9b4e8e385488f81fa84d0dfd8`
**Technical verdict:** **APPROVED WITH CONDITIONS**

> This is a technical recommendation. It is not owner acceptance. No commit, push, merge or branch change was made.

## 1. Work completed

- Re-verified the B0 corrective foundation and the B1 Catalogue vertical slice.
- Corrected the publication-integrity model after an adversarial concurrency test exposed a write-skew limitation in the deferred-trigger design.
- Replaced the trigger with a structural model: `products.primary_image_id`, a deferred composite foreign key to `product_images(product_id,id)`, and a CHECK that published products have a primary image.
- Converted the eight publication scenarios into individually named subtests.
- Reconciled the earlier test-count error (B1 added 10 tests, not 14).
- Consolidated the nine core architecture documents with in-document current-status sections.
- Classified owner decisions by actual milestone dependency.
- Documented frontend legacy-data exposure without forcing a cutover.

## 2. Findings

| ID | Finding | Severity | Resolution |
|---|---|---|---|
| B1F-01 | At-most-one primary image was enforced but at-least-one was not | High | Structural FK + CHECK (migration 0003) |
| B1F-02 | Deferred trigger could not prevent concurrent direct-SQL write skew | High | Trigger superseded by the FK model |
| B1F-03 | Two tests referenced non-existent product IDs (`av-003`, `av-004`) | Medium | Corrected to real records (`ct-001`, `ap-004`) |
| B1F-04 | Test-count history was arithmetically inconsistent | Medium | 42 + 10 = 52 documented; later 8 named subtests → 60 |
| B1F-05 | Core docs relied on a separate correction notice | Medium | Current-status sections added to all nine |
| B1F-06 | Frontend adapter is implemented and tested but not consumed | Medium | Documented; no forced cutover |
| B1F-07 | CI workflow has never run | Medium | Documented limitation |

## 3. Corrections

- Migration `0003_regular_cammi.sql`: primary-image reference, composite deferred FK, CHECK, removal of the 0002 trigger model and `is_primary`.
- Repository: insert images → set primary reference → delete replaced images.
- Legacy import: sets the primary reference for each imported image.
- Tests: eight named publication subtests; corrected fixtures.
- Documentation: nine core documents now carry their own governing-status sections; B1 changelog and traceability updated.

## 4. Evidence

- Full guarded suite: **60/60 passed** (37 unit, 23 integration) on PostgreSQL 18.1.
- Typecheck and backend build passed.
- Frontend build passed.
- Runtime dependency audit: 0 vulnerabilities.
- Migrations 0000–0003 applied successfully in the disposable test database.

## 5. Remaining limitations

- GitHub Actions workflow is prepared but not executed.
- Daraja sandbox integration has not been executed.
- No browser E2E or React component tests.
- The frontend still consumes unverified legacy prices, stock, ratings, images and horticultural claims.
- Verification authority and publication workflow remain owner decisions.
- Architecture documents carry status sections; a full rewrite is still desirable.
- The admin boundary is deny-all until B2.

## 6. Owner decisions

Commercial authority, verified prices/VAT, selling units/SKU, opening stocktake/backorders, images/ratings/testimonials, delivery zones/rates/coverage/surcharges, payment methods/Daraja, admin roles, guest retrieval, cart merge, cancellation/refunds, payment acceptance policy, hosting budget, privacy counsel. See `DECISION_TO_CODE_TRACEABILITY.md` and the B1-R1C decision register.

## 7. Technical acceptance recommendation

**APPROVED WITH CONDITIONS.** The Catalogue foundation is technically sound and publication integrity is now structural. It is suitable for final independent owner review, subject to:

1. Owner acceptance of B1-DEC-01…05 and the deny-all admin boundary pending B2.
2. CI workflow execution.
3. Daraja sandbox verification before payment work.
4. Commercial verification before public selling.
5. Owner decisions on the pending policies.
6. Commit authorization.
7. Separate authorization for B2 and for D1.

## 8. Explicit outstanding authorization requirements

- **Owner acceptance of B1** has not been granted.
- **Commit/push** is not authorized.
- **B2** is not authorized.
- **D1 implementation** is not authorized and has not begun.

**Nothing in this report authorizes the next milestone.**
