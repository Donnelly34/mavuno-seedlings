# M1 Corrective Audit Report

**Project:** Mavuno Seedlings
**Document:** `M1_CORRECTIVE_AUDIT_REPORT.md`
**Scope:** Independent verification of M1-C01–M1-C12
**Status:** DRAFT FOR OWNER REVIEW
**Date:** 17 December 2026
**Mode:** Documentation audit and bounded corrections. No payment functionality implemented.
**Branch / HEAD:** `feat/backend-foundation` / `9391978148bbd9f9b4e8e385488f81fa84d0dfd8` (unchanged)

## 1. Repository Identity and Initial Working Tree

Verified before changes: correct repository, branch and HEAD; no staged changes; pre-existing modifications to nine tracked documents and untracked `backend/`, `.github/`, `src/domain/` and the B0/B1/M1 registers. Those pre-existing changes were not treated as mine and were preserved.

## 2. Documents Inspected

All six M1 documents, `M1_CORRECTIVE_RECONCILIATION_REPORT.md`, `M1_CORRECTION_TRACEABILITY.md`, plus `ARCHITECTURE_DECISION_RECORD.md`, `BUSINESS_RULES.md`, `DECISION_TO_CODE_TRACEABILITY.md`, the Catalogue/B1 changelog and the existing shared policy source (`backend/src/shared/policies/payment-acceptance.ts`). No required file was missing or unreadable.

## 3. M1-C01–C12 Verification Matrix

| ID | File / section | Authoritative contract | Evidence | Obsolete passage | Source code agrees? | Status | Authorized |
|---|---|---|---|---|---|---|---|
| C01 | Commerce Contracts, top block; Daraja Research top block | KES cents, whole-shilling STK, exact decimal parsing, no floats | Explicit `Money`, `toStkWholeShillings`, worked example | Historical `amountMinor` uses without unit | Policy uses `*AmountMinor`; no money implementation | **Verified with conditions** | Documentation yes; fractional-KES policy owner |
| C02 | State Machine, top block and §4 | Three dimensions + attempt classification + `retryEligible` | Predicate and class table | Architecture §8 and order table listed `manual_review` as a status | No payment code | **Verified after correction** | Documentation yes |
| C03 | State Machine top block; Security top block | Policies A and B with evidence, mismatch, duplicate and unavailable handling | Both policies specified; default no auto-paid | None material | `PaymentAcceptancePolicy` interface matches the boundary | **Verified** (policy remains owner decision) | Documentation yes |
| C04 | Commerce Contracts top block | `ReservationRequirement` union with `approvedPolicyId` | Union and fail-closed rule | Historical eligibility repeated the old shape (corrected) | No reservation code | **Verified after correction** | Documentation yes |
| C05 | Architecture top block | Persist attempt + reference before Daraja; unknown ≠ rejected; no blind retry | Sequence and states | None material | No payment code | **Verified** (design only) | Documentation yes |
| C06 | Commerce Contracts top block and §6 | `DeliveryQuote` union with `quoteId`, zone, amounts, version, expiry | Union; old §6 interface corrected during this audit | Old `feeMinor?` interface existed at §6 | No delivery code | **Verified after correction** | Documentation yes |
| C07 | State Machine top block; Commerce top block | Ownership table and invariants | Explicit invariants | None material | No order code | **Verified** | Documentation yes |
| C08 | Security top block | Eight-stage evidence flow, fingerprint, payload protection, proposed retention | Stage table | None material | No payment code | **Verified with conditions** (retention owner/counsel) | Documentation yes |
| C09 | Daraja Research; Architecture | Separate `queryStkStatus` and `queryTransactionStatus` | Capability distinction | Old `queryStatus` was removed | No provider code | **Verified after correction** | Documentation yes |
| C10 | Architecture top block | Accepted / rejected / unknown union | Union and rules | Old `accepted: boolean` was removed | No provider code | **Verified after correction** | Documentation yes |
| C11 | Security top block | Generic responses, hashed token, atomic consumption, scopes, revocation, rate limits | Interface and flow | None material | No guest-access code | **Verified with conditions** (lifetimes proposed) | Documentation yes |
| C12 | Commerce Contracts top block | Orders checkout orchestration; DB transaction vs external call | Atomic group and lock-order proposal | None material | No checkout code | **Verified** | Documentation yes |

No finding was marked Verified merely because the earlier report claimed it.

## 4. Payment Lifecycle Stress-Test Findings

| # | Scenario | Allowed | Prohibited | Evidence | Duplicate prevention | Concurrency enforcement | Recovery | Gap |
|---|---|---|---|---|---|---|---|---|
| 1 | Accepted, timeout, retry, first later succeeds | Attempt remains blocking; late success → review | Second prompt while first may be open; auto-fail | Attempt row, reference, event | Blocking predicate + unique key | Partial unique index (M2) | Query/statement | No implementation |
| 2 | Duplicate callbacks | Idempotent no-op | Double paid | Event fingerprint | Unique `(provider, fingerprint)` | DB unique | Retry safe | M2 |
| 3 | Late callback | Review if after terminal | Backward payment transition | Event retained | Conditional update | Row lock | Manual | M2 |
| 4 | Out-of-order callbacks | Contradiction → review | Silent overwrite | Both events | Fingerprint | Conditional update | Manual | M2 |
| 5 | Missing callback | Query then statement | Auto-fail by timeout | Attempt log | Active predicate | Lease | Bounded retry | M2 |
| 6 | Success after cancellation | Refund/reopen review | Ignoring payment | Payment + order records | Blocks retry | Order row lock | Admin | Refund policy |
| 7 | Success after inventory release | Re-reserve/backorder/refund | Silent loss | Reservation history | Review state | Row locks | Admin | BD-27 |
| 8 | Two concurrent payment requests | One blocking attempt | Two prompts | Idempotency key | Unique key | Partial unique index | Replay | M2 |
| 9 | Amount mismatch | Review | Paid | Parsed cents | n/a | Row lock | Manual | M2 |
| 10 | Reference mismatch | Store unmatched event | Attach to an order | Raw event | n/a | n/a | Manual | M2 |
| 11 | Extended unresolved | Escalate, keep uncertain | Auto-fail | Reconciliation log | Blocks retry | Lease | Admin queue | M2 |

The design specifies the rules. The database constraints and locks are **M2 design**, not implemented.

## 5. Transaction and Crash-Recovery Findings

Two boundaries are correctly distinguished: the commerce transaction (price, quote, reservation, order, snapshots, attempt pre-record) and the post-commit Daraja call. A provider request never belongs inside a database transaction.

| Crash point | Persisted | Not persisted | Detection | Recovery | New prompt risk | Inconsistency risk |
|---|---|---|---|---|---|---|
| Before commerce commit | Nothing | Order, reservation | Request failed | Retry with order idempotency key | None | None |
| After commerce commit, before response | Order, attempt (`in_flight`) | HTTP response | Client retry | Replay order; then payment status | Attempt may be unknown | Order exists, no charge |
| After attempt commit, before Daraja call | Attempt `in_flight` | Provider IDs | Recovery job | Mark `unknown`; reconcile | No blind retry | Stock may be reserved |
| Daraja accepted, before response persisted | Attempt `in_flight` | CheckoutRequestID | Timeout/crash | `unknown`; callback/statement | Not retried | Payment may have succeeded |
| Response persisted | Provider IDs | Callback outcome | Query | `paid_unconfirmed`/review | None | None |
| Callback persisted, processing crashed | Event | Payment transition | Unprocessed event | Worker retry | None | None |

The honest limitation: a crash before the network call is indistinguishable from a crash after provider acceptance; the design treats both as unknown rather than risk a duplicate prompt. Exactly-once external delivery is not claimed.

## 6. Documentation Authority Findings

| Location | Classification | Action |
|---|---|---|
| Commerce §6 old `DeliveryQuote` (`feeMinor?`, no quoteId) | **SUPERSEDED HISTORICAL DESIGN** | Corrected: now references the authoritative union |
| Architecture §8 active status list including `manual_review` | **SUPERSEDED HISTORICAL DESIGN** | Corrected to the three-dimensional predicate |
| State Machine order table listing `manual_review` as a payment state | **SUPERSEDED HISTORICAL DESIGN** | Corrected to the reconciliation dimension |
| State Machine §3–§7 | Mixed historical design | Governed by the top reconciliation block |
| Daraja callback signature | **CURRENT AUTHORITATIVE CONTRACT** (none documented) | No change |
| Security callback trust ladder | **CURRENT AUTHORITATIVE CONTRACT** | No change |
| Policy A/B, reservation, guest lifetimes | **UNRESOLVED OWNER DECISION** | Preserved as alternatives |

After correction, no passage remains that a coding agent could reasonably implement as the old `queryStatus`, `accepted: boolean`, mandatory `reservationId`, or optional-fee `DeliveryQuote` contract. Remaining historical text is explicitly governed by the top blocks.

## 7. Daraja Assumption Register

| Claim | Class | Source / note |
|---|---|---|
| OAuth client-credentials token | **DOCUMENTED** | Daraja Authorization |
| STK request fields and whole-number amount | **DOCUMENTED** | M-Pesa Express |
| `CheckoutRequestID`/`MerchantRequestID` response | **DOCUMENTED** | M-Pesa Express |
| Callback shape, metadata on success only, no AccountReference | **DOCUMENTED** | M-Pesa Express callback table |
| Callbacks unsigned; IP allowlist is the documented control | **DOCUMENTED** (by absence + Getting Started) | Do not call it authentication |
| Published callback IP list | **DOCUMENTED** | Getting Started (verify at go-live) |
| Lost callback possible | **DOCUMENTED** | Gateway discards when listener unavailable |
| Transaction Status identifiers | **DOCUMENTED** | Receipt or Originator Conversation ID |
| STK Query returns outcome only | **NEEDS SANDBOX TESTING** | Official page JS-rendered |
| Maximum STK amount | **ASSUMED** | KES 250,000 reported |
| Required callback response body | **ASSUMED** | Conventional JSON only |
| Callback retry policy | **ASSUMED** | Not clearly documented |
| Prompt expiry duration | **ASSUMED** | Requires observation |
| Provider idempotency | **ASSUMED** | None documented; design does not rely on it |
| Reversal/refund behaviour | **NEEDS SANDBOX TESTING** | Portal/credentials required |
| Fractional callback amount | **ASSUMED** | Parse defensively; no test |

No sandbox test was performed.

## 8. Overall Architecture Verdict

The M1 architecture is now internally coherent on money, state dimensions, attempt blocking, acceptance evidence, reservation representation, crash recovery, delivery-quote identity, lifecycle ownership, callback evidence, provider-operation separation, initiation results, guest security and transaction ownership.

It remains a **design**: no payment, order, inventory or Daraja code exists. The remaining defects are provider uncertainties and owner policies, not hidden architectural assumptions.

**Verdict: APPROVED FOR OWNER REVIEW** as a design package, not as implementation readiness.
