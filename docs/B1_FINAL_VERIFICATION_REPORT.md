# B1 Final Verification Report

**Project:** Mavuno Seedlings
**Date:** 17 December 2026
**Branch:** `feat/backend-foundation`
**HEAD:** `9391978148bbd9f9b4e8e385488f81fa84d0dfd8`
**Environment:** Windows, Node.js v24.13.0, npm 11.7.0, PostgreSQL 18.1 (temporary local cluster), no Docker.

## 1. Verification summary

| Check | Executed | Passed | Failed | Skipped | Evidence |
|---|---:|---:|---:|---:|---|
| Backend typecheck | 1 | 1 | 0 | 0 | `npm run typecheck` |
| Backend production build | 1 | 1 | 0 | 0 | `npm run build` |
| Unit suite | 37 | 37 | 0 | 0 | `node --import tsx --test "tests/unit/*.test.ts"` |
| Integration suite | 23 | 23 | 0 | 0 | Guarded PostgreSQL 18.1 |
| **Full backend suite** | **60** | **60** | **0** | **0** | Final guarded run |
| Frontend build | 1 | 1 | 0 | 0 | Vite production build |
| Runtime dependency audit | 1 | 1 | 0 | 0 | `npm audit --omit=dev` = 0 |
| Dev dependency audit | 1 | 0 | 0 | 1 | 4 moderate advisories (`drizzle-kit` chain) |
| GitHub Actions | 0 | 0 | 0 | 0 | **Not executed** |
| Daraja sandbox | 0 | 0 | 0 | 0 | **Not executed (no credentials)** |
| Browser E2E | 0 | 0 | 0 | 0 | Not implemented |

No test is reported as passed without execution.

## 2. Test composition

| Family | Count | Notes |
|---|---:|---|
| Unit | 37 | Config, errors, policies, redaction, retry, guard, catalogue validation, adapter |
| Integration | 23 | Health, HTTP, DB, migrations, pool, transaction, catalogue (including 8 publication subtests) |
| **Total** | **60** | 0 failed, 0 skipped in the final guarded run |

The count grew from 52 to 60 by converting the publication assertions into eight named subtests. No assertion was removed.

## 3. Migrations verified

| Migration | Purpose | Result |
|---|---|---|
| `0000_secret_donald_blake.sql` | Catalogue tables | Applied |
| `0001_steady_madrox.sql` | Legacy record hash; published⇒verified CHECK | Applied |
| `0002_publication_image_integrity.sql` | Deferred trigger model | Applied, then **superseded** |
| `0003_regular_cammi.sql` | Structural primary-image FK/CHECK; drops the trigger model | Applied |

## 4. Publication scenarios (individually named subtests)

1. Unverified product cannot be published.
2. Verified product without a primary image cannot be published.
3. Verified product with a valid primary image can be published.
4. Primary image cannot be removed from a published product.
5. A rejected publication transaction leaves state unchanged.
6. Primary image can be replaced transactionally.
7. Direct SQL cannot bypass the invariants.
8. Concurrent publication and image deletion cannot both commit.

All executed and passed in the final run.

## 5. Failed attempts and corrections (disclosed)

| Attempt | Failure | Root cause | Correction |
|---|---|---|---|
| Trigger-based concurrency test | Deleter's commit succeeded | Deferred trigger used a stale READ COMMITTED snapshot | Structural FK model (0003) |
| Direct-SQL publication test | UPDATE matched zero rows | `av-004` does not exist | Used `ap-004` |
| Unverified publication test | Same | `av-003` does not exist | Used `ct-001` |

## 6. Not executed / limitations

- GitHub Actions workflow (cannot execute without pushing).
- Daraja sandbox (no credentials; no live payment).
- Browser E2E/component tests (frontend has no test framework).
- Production deployment, backup restore drill, load testing.
- Full penetration test or ASVS assessment.

## 7. Git state

Branch `feat/backend-foundation`, HEAD unchanged at `9391978…`. No staged changes, no commits, no pushes. Working tree contains the authorized B0/B1 implementation and documentation updates; all unrelated changes were preserved.
