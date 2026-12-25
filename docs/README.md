# Mavuno Seedlings Documentation

**Project:** Mavuno Seedlings
**Document:** `docs/README.md` (documentation index)
**Phase:** Phase 4+ — backend foundation and developer handover
**Status:** DRAFT
**Date:** 15 December 2026 (updated 19 December 2026)
**Owner:** Project owner (approval required)

> **Current repository position (19 December 2026):** branch
> `feat/backend-foundation`, HEAD `9391978…`. The frontend storefront, owner
> admin authentication and the backend Catalogue module are implemented in the
> working tree. Orders, Pricing, Inventory, Payments and Daraja do not exist,
> checkout is simulated, and the storefront still reads the legacy local
> catalogue. Preparation for publication in three batches is recorded in
> `THREE_BATCH_PUBLICATION_MANIFEST.md`; the release candidate assessment is in
> `FINAL_PUBLICATION_READINESS_REPORT.md`. Re-inspect the repository before
> relying on any status statement.

---

## 1. Purpose

This directory is the engineering knowledge base for Mavuno Seedlings. It records what the application currently is, what is proposed, what remains undecided, and what a future backend implementation must respect.

This README is the central navigation point. The repository's root `README.md` is the project overview; this file is the documentation index.

## 2. Documentation Principles

1. **The repository is the source of truth.** Documentation that contradicts `src/` or `package.json` is wrong until corrected.
2. **Evidence over assumption.** Every significant technical statement is labelled with its evidence class (§6).
3. **Proposals are not decisions.** Nothing is described as implemented or approved unless it is.
4. **Preserve history.** Existing documents are extended, not silently overwritten.
5. **No duplicate documents.** New content goes into the existing document that owns the topic.
6. **Owner approval is explicit.** Only the project owner can move a document to APPROVED.

## 3. Document Inventory

All 16 assigned documents are accounted for. **None is APPROVED.**

| # | Document | Purpose | Status | Phase |
|---|---|---|---|---|
| 1 | `README.md` | Documentation index and conventions | DRAFT | All |
| 2 | `PRODUCT_CATALOGUE.md` | Reference snapshot of the 53-product catalogue, categories and identity contract | DRAFT | 2 |
| 3 | `PRODUCT_CATALOGUE_AUDIT.md` | Consumer inventory, field dependencies, compatibility and migration risks | DRAFT | 2 |
| 4 | `PRODUCT_DATA_QUALITY_REPORT.md` | Structural, factual and commercial quality of the existing products | DRAFT | 2 |
| 5 | `PRODUCT_DOMAIN_MODEL.md` | Canonical product aggregate proposal | DRAFT | 2 |
| 6 | `PRODUCT_VALIDATION_RULES.md` | Field-level structural, business and factual validation | DRAFT | 2 |
| 7 | `PRODUCT_MIGRATION_PLAN.md` | Controlled legacy → canonical migration with strategy evaluation | DRAFT | 2 |
| 8 | `BACKEND_ARCHITECTURE.md` | Proposed modular-monolith architecture, modules and operations | DRAFT | 4 |
| 9 | `DOMAIN_MODEL.md` | Business entities: customers, carts, orders, payments, delivery, admin | DRAFT | 4 |
| 10 | `DATABASE_SCHEMA.md` | Proposed PostgreSQL schema with illustrative SQL | DRAFT | 4 |
| 11 | `API_SPECIFICATION.md` | Proposed REST API, conventions, endpoints and examples | DRAFT | 4 |
| 12 | `BUSINESS_RULES.md` | Confirmed behaviour, proposed rules and the unresolved-decisions register | DRAFT | 2/5 |
| 13 | `SECURITY_REQUIREMENTS.md` | Proposed authentication, authorization, payment, privacy and operational controls | DRAFT | 4/7 |
| 14 | `BACKEND_IMPLEMENTATION_PLAN.md` | Phased roadmap with milestones, acceptance criteria and testing | DRAFT | 4 |
| 15 | `BACKEND_AGENT_HANDOFF.md` | Briefing for the future backend implementation agent | DRAFT | 2→4 |
| 16 | `ARCHITECTURE_DECISION_RECORD.md` | ADR register (12 proposed decisions, none accepted) | DRAFT | All |

### Additional B0 governance documents

| Document | Purpose | Status |
|---|---|---|
| `DECISION_TO_CODE_TRACEABILITY.md` | Maps unresolved business decisions to code boundaries | DRAFT |
| `B0_IMPLEMENTATION_CHANGELOG.md` | Records every B0 implementation change | DRAFT |
| `BACKEND_CORRECTION_NOTICE.md` | Index of statements superseded by later reconciliation | DRAFT |

### Additional B1/M1, accessibility and handover documents

| Document | Purpose | Status |
|---|---|---|
| `DEVELOPER_HANDOVER_GUIDE.md` | Central onboarding guide for the next engineering team | CURRENT |
| `PRODUCTION_DEPLOYMENT.md` | Production readiness audit, hosting recommendation, environment configuration and database strategy | PREPARED |
| `B1_IMPLEMENTATION_CHANGELOG.md`, `B1_FINAL_VERIFICATION_REPORT.md`, `B1_FINAL_CLOSURE_REPORT.md` | Catalogue milestone record | DRAFT |
| `M1_*` documents | Payment/order design package (design only, nothing implemented) | DRAFT |
| `ACCESSIBILITY_STANDARDS.md`, `ACCESSIBILITY_REMEDIATION_REGISTER.md` | Accessibility baseline and register | DRAFT |
| `BEHAVIOUR_STANDARDS.md`, `BEHAVIOUR_REMEDIATION_REGISTER.md` | Behaviour baseline and register | DRAFT |
| `PRE_D1_PROJECT_READINESS_REPORT.md`, `D1_DISCOVERY_AND_IMPLEMENTATION_REPORT.md` | Pre-D1 readiness and D1 discovery evidence | DRAFT |
| `AB_FOUNDATION_IMPLEMENTATION_REPORT.md`, `AB_FOUNDATION_R1_CORRECTIVE_REPORT.md` | Accessibility/behaviour foundation record | DRAFT |
| `FINAL_PUBLICATION_READINESS_REPORT.md` | Release-candidate audit, finding register, verification results and readiness verdict | CURRENT |
| `THREE_BATCH_PUBLICATION_MANIFEST.md` | Exact file inventory, commit messages and owner publication commands for Batches A–C | CURRENT |

### 3.1 Provenance notes

- **`PRODUCT_CATALOGUE.md`** did not exist in the repository when this documentation set was written. It was reconstructed from `src/data/products.js` and must be reconciled with any earlier version that may exist elsewhere (UD-17).
- **`PRODUCT_CATALOGUE_AUDIT.md`** already existed with content from 13 December 2026. Its Part I is preserved verbatim; verified findings were appended as Part II.
- The other 14 files existed as empty files and were written during this pass.

## 4. Current Documentation Status

| Status | Count | Documents |
|---|---:|---|
| NOT STARTED | 0 | — |
| DRAFT | 16 | All documents |
| UNDER REVIEW | 0 | — |
| APPROVED | 0 | **None** |
| SUPERSEDED | 0 | — |

The documentation is complete as a draft for Phase 2, but it is **not approved**. Architectural proposals remain proposals until the owner accepts them in the ADR register.

## 5. Development Phase and Milestone Context

- **Current phase:** backend foundation complete as a foundation (Catalogue + owner authentication); commerce modules (Pricing, Inventory, Orders, Payments) not implemented.
- **Current branch:** `feat/backend-foundation` (repository position as of 19 December 2026).
- **Next milestone:** owner acceptance of the current backend foundation, then the remaining publication-readiness work (frontend catalogue integration, production deployment, security assessment, legal review).
- **Phase sequence:** stabilize → model → design → backend → commerce → operations → reliability → intelligence → scale → prove.

## 6. Evidence and Status Vocabulary

Evidence labels used throughout:

| Label | Meaning |
|---|---|
| **CONFIRMED** | Directly observed in the repository source or filesystem |
| **PROPOSED** | A recommendation; not approved, not implemented |
| **UNRESOLVED** | An owner decision is required |
| **UNVERIFIED** | A factual or commercial claim that the repository cannot prove |
| **FUTURE** | Deliberately out of scope for the initial release |

Document statuses:

`NOT STARTED` → `DRAFT` → `UNDER REVIEW` → `APPROVED` → (`SUPERSEDED`)

A document may be DRAFT while containing mixed evidence classes (as `BUSINESS_RULES.md` does).

## 7. Identifier Conventions

| Prefix | Meaning | Owner document |
|---|---|---|
| `UD-xx` | Unresolved owner decision | `BUSINESS_RULES.md` §6 |
| `ADR-xxx` | Architecture decision record | `ARCHITECTURE_DECISION_RECORD.md` |
| `BR-xxx` / `BR-C-xx` | Proposed business rule / confirmed current behaviour | `BUSINESS_RULES.md` |
| `VR-xxx` | Validation rule | `PRODUCT_VALIDATION_RULES.md` |
| `SEC-xx` | Security requirement | `SECURITY_REQUIREMENTS.md` |
| `MP-x.x` | Migration prerequisite | `PRODUCT_MIGRATION_PLAN.md` |
| `CR-x` / `MR-x` | Compatibility / migration risk | `PRODUCT_CATALOGUE_AUDIT.md` |
| `TD-x` | Technical debt finding | `PRODUCT_CATALOGUE_AUDIT.md` |
| `RA-x` | Architectural recommendation | `PRODUCT_CATALOGUE_AUDIT.md` |
| `AR-x` | Architecture risk | `BACKEND_ARCHITECTURE.md` |

## 8. Document Dependencies

```mermaid
flowchart TD
    CAT[PRODUCT_CATALOGUE] --> AUD[PRODUCT_CATALOGUE_AUDIT]
    AUD --> DQ[PRODUCT_DATA_QUALITY_REPORT]
    DQ --> PDM[PRODUCT_DOMAIN_MODEL]
    PDM --> VAL[PRODUCT_VALIDATION_RULES]
    VAL --> MIG[PRODUCT_MIGRATION_PLAN]
    PDM --> DB[DATABASE_SCHEMA]
    BA[BACKEND_ARCHITECTURE] --> DM[DOMAIN_MODEL]
    DM --> DB
    DB --> API[API_SPECIFICATION]
    BA --> API
    BUSINESS[BUSINESS_RULES] --> API
    BUSINESS --> SEC[SECURITY_REQUIREMENTS]
    SEC --> PLAN[BACKEND_IMPLEMENTATION_PLAN]
    API --> PLAN
    MIG --> PLAN
    PLAN --> HANDOFF[BACKEND_AGENT_HANDOFF]
    ADR[ARCHITECTURE_DECISION_RECORD] -. governs .-> PDM
    ADR -. governs .-> BA
    ADR -. governs .-> MIG
    ADR -. governs .-> SEC
    README[README] -. indexes .-> CAT
```

`PRODUCT_DOMAIN_MODEL.md` (product aggregate) and `DOMAIN_MODEL.md` (business domain) are intentionally separate and should not be confused.

## 9. Recommended Reading Order

### New engineer or general reader

1. `README.md` (this file)
2. `PRODUCT_CATALOGUE.md`
3. `PRODUCT_CATALOGUE_AUDIT.md`
4. `PRODUCT_DATA_QUALITY_REPORT.md`
5. `PRODUCT_DOMAIN_MODEL.md`
6. `PRODUCT_MIGRATION_PLAN.md`
7. `BACKEND_ARCHITECTURE.md`
8. `DOMAIN_MODEL.md`
9. `DATABASE_SCHEMA.md`
10. `API_SPECIFICATION.md`
11. `BUSINESS_RULES.md`
12. `SECURITY_REQUIREMENTS.md`
13. `BACKEND_IMPLEMENTATION_PLAN.md`
14. `BACKEND_AGENT_HANDOFF.md`
15. `ARCHITECTURE_DECISION_RECORD.md`

### Frontend catalogue work

`PRODUCT_CATALOGUE.md` → `PRODUCT_CATALOGUE_AUDIT.md` → `PRODUCT_DATA_QUALITY_REPORT.md` → `PRODUCT_DOMAIN_MODEL.md` → `PRODUCT_VALIDATION_RULES.md` → `PRODUCT_MIGRATION_PLAN.md` → `ARCHITECTURE_DECISION_RECORD.md`.

### Backend implementation agent

`BACKEND_AGENT_HANDOFF.md` first, then `BACKEND_ARCHITECTURE.md` → `DOMAIN_MODEL.md` → `DATABASE_SCHEMA.md` → `API_SPECIFICATION.md` → `BUSINESS_RULES.md` → `SECURITY_REQUIREMENTS.md` → `BACKEND_IMPLEMENTATION_PLAN.md` → `ARCHITECTURE_DECISION_RECORD.md` → `PRODUCT_MIGRATION_PLAN.md`.

### Project owner / decision maker

`BUSINESS_RULES.md` §6 (UD register) → `PRODUCT_DATA_QUALITY_REPORT.md` → `ARCHITECTURE_DECISION_RECORD.md` → `BACKEND_IMPLEMENTATION_PLAN.md`.

## 10. Maintenance Conventions

1. **Update this index** whenever a document is added, renamed or changes status.
2. **Keep the header block** (project, document, phase, status, date, owner) in every document.
3. **Keep the revision history** at the end of every document; add a row for each change.
4. **Append rather than overwrite** substantive existing content. If information is outdated, preserve it and record the discrepancy (see the Audit Part I/II pattern).
5. **Label evidence.** A sentence about implementation must be CONFIRMED; a design idea must be PROPOSED.
6. **Never invent business facts.** Record them as UNRESOLVED and explain the technical impact.
7. **Cross-reference by filename and section**, not by vague phrases.
8. **Do not create duplicate documents.** Extend the owning document.
9. **Use ISO dates** (`YYYY-MM-DD`).
10. **Approval is explicit.** A document or ADR becomes APPROVED/Accepted only with the owner's recorded decision.
11. **Documentation is being brought under version control.** Part of `docs/` is tracked and part is still untracked pending the three-batch publication; see `THREE_BATCH_PUBLICATION_MANIFEST.md`. Commit remaining drafts for review once the owner has reviewed them.

## 11. Open Questions and Key Outstanding Items

- 17 unresolved owner decisions (**UD-01 to UD-17** in `BUSINESS_RULES.md` §6), plus the BD-series decisions traced in `DECISION_TO_CODE_TRACEABILITY.md`.
- 12 proposed ADRs, none accepted.
- 53 products with unverified prices, stock, ratings, review counts, botanical data and images.
- No automated tests in the frontend.
- Backend exists as a foundation: Catalogue and owner authentication are implemented; Orders, Pricing, Inventory, Payments and Daraja are not.
- The storefront still consumes legacy catalogue data; the compatibility adapter has no runtime consumer.
- 5 duplicated image URLs across 10 products.

## 12. Related Documents

Every document in §3. The root project `README.md` covers brand and project overview. `DEVELOPER_HANDOVER_GUIDE.md` is the starting point for a new engineering team.

## 13. Attribution

| Role | Attribution |
|---|---|
| Codewriter | Donnel Muga |
| Editor | Donnel Muga |
| GitHub account owner | Donnelly34 (`https://github.com/Donnelly34`) |
| Repository | Mavuno Seedlings |
| Active branch | `feat/backend-foundation` |

GitHub account ownership identifies repository hosting and maintenance; it does not independently establish legal ownership of the Mavuno business, brand or intellectual property. No additional contributors or legal arrangements are implied.

## 14. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Created the documentation index and conventions. |
| 2026-12-19 | 0.2 | Donnel Muga | Corrected outdated phase/branch/backend status, added B1/M1/accessibility/handover inventory entries and attribution. |
| 2026-12-19 | 0.3 | Donnel Muga | Added the final publication readiness report and three-batch manifest; corrected the version-control note. |
