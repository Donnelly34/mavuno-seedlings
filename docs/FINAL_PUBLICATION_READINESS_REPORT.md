# Final Publication Readiness Report

**Project:** Mavuno Seedlings
**Document:** `FINAL_PUBLICATION_READINESS_REPORT.md`
**Prepared for:** Project owner review
**Branch:** `feat/backend-foundation`
**Repository HEAD at audit:** `9391978148bbd9f9b4e8e385488f81fa84d0dfd8`
**Date:** 19 December 2026
**Status:** CURRENT

> This report assesses the working tree as a release candidate. It records what
> was actually checked, what passed, what is limited and what the owner must
> decide. It does not claim production readiness or a security certification.

---

## 1. Repository identity

| Item | Value |
|---|---|
| Repository | `C:\Users\donne\OneDrive\Desktop\mavuno-seedlings` |
| Git top level | `C:/Users/donne/OneDrive/Desktop/mavuno-seedlings` |
| Branch | `feat/backend-foundation` |
| Remote | `origin` — `https://github.com/Donnelly34/mavuno-seedlings.git` |
| HEAD | `9391978148bbd9f9b4e8e385488f81fa84d0dfd8` |
| Expected HEAD | Matches |
| Working tree | Modified and untracked files pending publication (see the manifest) |
| Staged files | None |

## 2. Branch and HEAD

- The checked-out branch and HEAD match the mandate's expectations exactly.
- `origin/feat/backend-foundation` **does not exist yet**. The branch has never
  been pushed. `origin/main` points at `865b8a3`.
- `origin/main` is an ancestor of HEAD: the branch is **4 commits ahead** and
  fast-forward related, not diverged. Publication creates a new remote branch;
  it cannot overwrite remote work.
- No merge, rebase, reset, branch switch or push was performed.

## 3. Audit scope

Inspected: the complete working tree (tracked, modified and untracked files),
`.gitignore`, ignored-file inventory, the three-batch publication set, backend
and frontend configuration, authentication and authorization code, catalogue
boundaries, client-facing content, project status content, and the developer
handover documentation.

Not performed: browser/device testing in this pass, database-backed
integration testing, penetration testing, OWASP ASVS assessment, or any
production deployment check. Those limitations are repeated in §9 and §11.

## 4. Findings and resolutions

The register below reconciles the mandated audit findings against the actual
repository. A finding is only marked RESOLVED when the implementation or
documentation was inspected, not because an earlier report claimed a fix.

| ID | Finding | Original severity | Current status | Evidence | Remaining action |
|---|---|---|---|---|---|
| AUD-01 | Separate admin and storefront catalogue sources | High | DEFERRED — DOCUMENTED | Storefront reads `src/data/products.js`; admin reads the backend API; `src/domain/catalogueAdapter.js` has no runtime consumer | Catalogue consolidation is Stage 2 of the roadmap |
| AUD-02 | Footer formatting defect | Low | RESOLVED | `src/components/layout/Footer.jsx` return block reformatted to normal JSX indentation | None |
| AUD-03 | Project Status attribution | Medium | RESOLVED | `attribution` in `src/data/projectStatus.js`; rendered as section 07 of `ProjectStatus.jsx` | None |
| AUD-04 | Unverified testimonials, statistics and delivery claims | High | RESOLVED | Removed invented testimonials and the 50,000+/1,200+/47-counties statistics; corrected "Delivered across Kenya" / "Nationwide Delivery"; contact details now render as pending placeholders | Catalogue prices/stock remain unverified and are disclosed |
| AUD-05 | Team-member placeholders | Medium | RESOLVED | "Team Member 1–3 / Co-founder & Expert" cards removed from `About.jsx`; replaced by an honest business-details note | Owner must supply real team information |
| AUD-06 | Missing production-readiness disclosures | High | RESOLVED | `productionReadiness` and `importantNotice` on Project Status; README "Not yet complete" list | Keep updated as work lands |
| AUD-07 | Backend environment documentation | High | RESOLVED | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_TTL_MINUTES`, `ADMIN_COOKIE_SECURE` now documented in `backend/.env.example` and `backend/README.md` | None |
| AUD-08 | Documentation index accuracy | Medium | RESOLVED | `docs/README.md` inventory, current-position note and version-control note corrected | None |
| AUD-09 | Root README accuracy | Medium | RESOLVED | Status, backend foundation, publication documents and remaining work updated in `README.md` | None |
| AUD-10 | Frontend automated testing | High | DEFERRED — DOCUMENTED | No frontend test or lint script in `package.json`; verification is build-only | Add a frontend test strategy in a later approved phase |
| AUD-11 | Process-local login rate limiter | Medium | RESOLVED WITH DISCLOSURE | `backend/src/modules/identity/http/routes.ts` documents the single-process `Map`; handover §6.1 repeats it | Replace with a shared limiter before horizontal scaling |
| AUD-12 | Stale backend documentation and comments | Low | RESOLVED | `backend/README.md` no longer says "none in B0"; migration inventory matches `backend/drizzle/` | None |
| AUD-13 | `src/design.zip` ownership and purpose | Medium | RESOLVED — OWNER-APPROVED REMOVAL | The tracked archive was deleted and assigned to Batch B in `THREE_BATCH_PUBLICATION_MANIFEST.md` | None |
| AUD-14 | Unused frontend component and obsolete comments | Low | RESOLVED | Import check found no unused component; obsolete commented-out About block removed | None |
| AUD-15 | Duplicate delivery constants | Low | DEFERRED — DOCUMENTED | `Cart.jsx` defines 300/2000; `Checkout.jsx` hardcodes the same values with an explanatory TODO | Replace with server-issued delivery quotes when rates are approved |
| AUD-16 | Unused cart county state | Low | RESOLVED | `county` state is bound to the delivery-county select in `Cart.jsx` | Delivery zones still require owner confirmation |
| AUD-17 | Misleading review-loading state | Low | RESOLVED | `ProductDetail.jsx` shows an honest empty state and explains that no review source exists | Reviews feature is future work |
| AUD-18 | Trailing whitespace | Low | RESOLVED | `git diff --check` reports no whitespace errors (only Git's informational CRLF notices) | None |
| AUD-19 | Google Fonts loading | Low | DEFERRED — DOCUMENTED | `index.html` still requests Google Fonts over the network | Self-host fonts as a future privacy/performance task |
| AUD-22 | SEO metadata | Medium | RESOLVED | Title, description, Open Graph tags and theme-color present in `index.html` | Per-route metadata remains future work |
| AUD-23 | Project Status navigation visibility | Medium | RESOLVED | `/project-status` route registered and linked from the footer on every page | Optional navbar entry if the owner wants it |
| AUD-24 | Frontend CI | Medium | DEFERRED — DOCUMENTED | Only `.github/workflows/backend-ci.yml` exists | Add frontend CI with the test strategy |
| AUD-25 | Empty-cart checkout behaviour | Low | RESOLVED WITH DISCLOSURE | The payment step is disabled when the cart is empty (`Checkout.jsx`); the earlier steps are still reachable | Optional full empty-state guard |
| AUD-27 | Logout CSRF token storage | Medium | RESOLVED WITH DISCLOSURE | `src/lib/adminApi.js` stores only the CSRF token in `localStorage`, with an explicit threat rationale; the session stays in an HttpOnly cookie | Accept as documented, or move CSRF to a cookie-only flow |
| AUD-31 | Multiple catalogue sources of truth | High | DEFERRED — DOCUMENTED | Same boundary as AUD-01; handover §5 is the authoritative explanation | Stage 2 catalogue consolidation |

No finding was reclassified as RESOLVED without inspecting the repository.

## 5. Security readiness

### Implemented controls (inspected in code)

- Owner authentication with Node `scrypt` hashing, per-hash random salt and
  constant-time verification (`backend/src/platform/auth/password.ts`).
- Opaque 32-byte session tokens; only the SHA-256 hash is stored server-side.
- Session cookie is `HttpOnly` and `SameSite=Strict`; `Secure` in production or
  when `ADMIN_COOKIE_SECURE=true`.
- CSRF double-submit token enforced on every state-changing admin route.
- Server-side actor resolution from the session cookie; no header trust.
- Fail-closed authorization and business-policy boundaries.
- Helmet headers, explicit CORS allowlist, RFC 9457 error responses without
  internal messages, request IDs and log redaction.
- Validated environment contract; `TRUST_PROXY` defaults to 0.
- Login limiter: 5 failures per 15 minutes per IP + email.

### Verified controls

Verified by unit tests and code inspection: password/money/validation helpers,
error mapping, log redaction, authorization defaults, policy failures, config
validation and transaction retry semantics. The backend CI workflow runs these
plus integration tests against an ephemeral PostgreSQL service.

### Partially verified / known limitations

- The login limiter is **process-local** (single-instance only).
- No MFA, no role model beyond the single owner (BD-17 unresolved).
- The CSRF token is readable by same-origin scripts; XSS would defeat CSRF.
- No production secret manager, key rotation or incident procedure exists.
- **No penetration test or OWASP ASVS assessment has been performed.** This
  report does not claim one.

### Secret exposure review

A pattern scan of every publication candidate (API keys, private keys, GitHub
and Slack tokens) found no matches. `backend/.env` is ignored and untracked. No
database, log, certificate or key file is present outside ignored directories.
`backend/.env.example` contains only safe placeholders.

## 6. Frontend verification

| Check | Result |
|---|---|
| `npm run build` (Vite 5.4.21) | **PASS** — 2503 modules transformed, production bundle written to ignored `dist/` |
| Automated tests | Not available (none exist) |
| Lint | Not available (no lint script) |
| Browser/device verification | Not re-run in this pass |

The build was re-run after the frontend corrections in this pass. Route
structure, stores, admin pages and Project Status wiring were inspected; the
build confirms they compile and bundle.

## 7. Backend verification

| Check | Result |
|---|---|
| `npm run typecheck` | **PASS** |
| `npm run build` | **PASS** |
| `npm run test` | **53 passed, 0 failed, 7 skipped** (60 total) |

The 7 skipped tests are the database-backed integration tests. They skip
because `TEST_DATABASE_URL` is not set in this environment; no database was
created, migrated or modified. Database-backed integration testing therefore
remains outstanding for this pass, but it is covered by the backend CI workflow
against an ephemeral PostgreSQL service.

## 8. Test results

Skipped tests and reasons:

| Skipped test | Reason |
|---|---|
| owner authentication protects catalogue administration | `TEST_DATABASE_URL` is not set |
| catalogue migration, import, repository, publication and API | `TEST_DATABASE_URL` is not set |
| connects to a real PostgreSQL database | `TEST_DATABASE_URL` is not set |
| the migration runner applies a migration exactly once | `TEST_DATABASE_URL` is not set |
| pool survives idle errors and applies the timeout policy | `TEST_DATABASE_URL` is not set |
| each retry is a distinct transaction and failed attempts roll back | `TEST_DATABASE_URL` is not set |
| a non-retryable database error is not retried | `TEST_DATABASE_URL` is not set |

A skip is not a pass. These paths are not verified against a live database in
this environment.

## 9. Browser verification evidence and limitations

Previous work packages reported browser-tested public routes. This pass did not
re-run a browser session, so it makes no new browser claim. The following are
build-verified only in this pass: all storefront pages, the Project Status
page, and the admin interface. Authenticated admin screens cannot be exercised
safely without an owner-configured admin account and were inspected statically
only.

## 10. Project Status reconciliation

`src/data/projectStatus.js` and `src/pages/ProjectStatus.jsx` now use six honest
states: Complete, Final Checks Outstanding, Partly Complete, Awaiting Mavuno
Information, Not Started, and Planned for a Later Stage. They no longer use an
"in progress" label for work that has not started.

The page states: catalogue data is partially verified; checkout is simulated;
the staff catalogue is not connected to the shop; orders, M-Pesa, delivery and
production preparation have not started; delivery and business details await
Mavuno. The next-steps section uses the same five-stage roadmap recorded in
this report and the handover guide:

1. Publish and review this release; confirm business inputs.
2. Connect the catalogues.
3. Build commercial operations (orders, M-Pesa, delivery, notifications).
4. Prepare for production (security, testing, hosting, backups, legal).
5. Launch with owner approval.

The public page contains no credentials, environment values, database details or
private security diagnostics. Technical detail remains in `docs/`.

Remaining owner inputs (also listed on the page): verified prices, stock,
photographs, approved descriptions, horticultural facts, delivery zones and
rates, payment arrangements, refund policy, support channels, official business
and social links, and final approval of customer-facing content.

## 11. Known limitations

1. The public storefront and the backend admin catalogue are separate data
   sources; admin edits do not appear in the shop.
2. Checkout is simulated: no order is persisted and no payment is taken.
3. M-Pesa/Daraja, order management, delivery pricing, fulfilment and
   notifications are not implemented.
4. No customer accounts, server-side basket or inventory/pricing modules.
5. Product prices, stock, ratings, photographs and horticultural claims are
   unverified legacy data.
6. Delivery areas, charges, payment and refund policies require owner
   decisions.
7. The frontend has no automated tests or linting; there is no frontend CI.
8. Login rate limiting is process-local.
9. Google Fonts are loaded from a third-party network.
10. Delivery constants are duplicated between Cart and Checkout.
11. No production hosting, domain, HTTPS, monitoring, alerting or backups.
12. No production security assessment, penetration test or legal/privacy
    review has been completed.

## 12. Deferred engineering work

Catalogue consolidation; real orders and payments (including M-Pesa);
delivery and fulfilment; notifications and customer communication; customer
accounts; inventory and pricing modules; frontend tests and CI; shared rate
limiting; font self-hosting; delivery-pricing single source of truth; production
deployment, monitoring, backups and security assessment. These are Stage 2–4
items, not publication blockers for the current demonstration.

## 13. Publication blockers

**None remaining.** The two genuine blockers found in this pass were corrected:
missing `ADMIN_*` documentation in `backend/.env.example`, and unverified
testimonials/statistics/team placeholders presented as fact on client-facing
pages.

Owner decisions that do not block publishing this working tree: the business content listed in §10.

## 14. Final readiness verdict

**READY FOR OWNER REVIEW AND PUBLICATION — WITH ALL LIMITATIONS DISCLOSED.**

All publication-critical issues identified in this audit are resolved, every
file is classified in `THREE_BATCH_PUBLICATION_MANIFEST.md`, the frontend and
backend builds pass, backend unit tests pass with seven documented database-test
skips, and the three publication command sequences are prepared. This is not a
statement of production readiness.
