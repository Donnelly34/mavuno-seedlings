# M1 Corrective Reconciliation Report

**Project:** Mavuno Seedlings
**Document:** `M1_CORRECTIVE_RECONCILIATION_REPORT.md`
**Phase:** M1 corrective reconciliation
**Status:** DRAFT FOR OWNER REVIEW
**Date:** 17 December 2026
**Mode:** Documentation only. No source, schema, migration or dependency changed.

## 1. Executive Summary

The independent M1 review identified twelve inconsistencies across the payment research, architecture, state machine, trust model and commerce contracts. All twelve were assessed and corrected in the six M1 documents. The corrections establish:

- one exact money representation;
- a three-dimensional payment model with an explicit active-attempt predicate;
- two clearly specified, still-unresolved acceptance policies;
- an explicit reservation-required / reservation-not-required union;
- a crash-safe STK initiation model that never treats an unknown outcome as rejection;
- persistent delivery-quote identity;
- reconciled order/payment ownership;
- durable callback evidence handling;
- a distinction between STK Query and Transaction Status;
- an explicit provider initiation result union;
- a hardened guest magic-link contract;
- clear commerce orchestration and transaction ownership.

No Daraja sandbox test was performed, and no payment functionality was implemented.

## 2. Original Findings

| ID | Summary |
|---|---|
| M1-C01 | Money representation insufficiently defined |
| M1-C02 | `manual_review` used as both payment and reconciliation status |
| M1-C03 | Acceptance Policy A/B underspecified |
| M1-C04 | `reservationId` required even when no-reservation is allowed |
| M1-C05 | STK crash-after-acceptance recovery incomplete |
| M1-C06 | Delivery quote lacked persistent identity |
| M1-C07 | Order and payment lifecycles unreconciled |
| M1-C08 | Callback persistence/evidence/retention unclear |
| M1-C09 | STK Query and Transaction Status conflated |
| M1-C10 | Provider initiation result used an `accepted` boolean |
| M1-C11 | Guest magic-link security contract incomplete |
| M1-C12 | Commerce orchestration and transaction ownership unclear |

## 3. Root-Cause Analysis

| Group | Root cause |
|---|---|
| Money | The architecture used `amountMinor` without stating the unit or the provider conversion |
| State modelling | Communication status, financial outcome and evidence quality were partially collapsed into one status |
| Provider abstraction | One `queryStatus` method and one boolean acknowledgement hid distinct provider capabilities and ambiguous outcomes |
| Contracts | Interfaces were written as minimal shapes without modelling policy branches or persistent identity |
| Recovery | The design addressed callbacks but not the crash window between provider acceptance and local persistence |
| Lifecycle ownership | Order, payment, inventory and delivery responsibilities were described but not consistently assigned |
| Evidence | The callback path was secure in principle but lacked a durable inbox, fingerprint and retention contract |
| Guest access | The token mechanics were named but not specified end to end |

## 4. Corrections Made

| ID | Corrected contract |
|---|---|
| M1-C01 | KES integer minor units (cents); whole-shilling STK conversion; exact decimal parsing; no floats; reject fractional M-Pesa amounts |
| M1-C02 | Three dimensions preserved; attempt classification ACTIVE / AWAITING_RECONCILIATION / BLOCKED_FROM_RETRY / TERMINAL; retry only when all attempts are TERMINAL |
| M1-C03 | Policy A and B evidence, trusted/insufficient evidence, mismatch, duplicates and unavailable evidence defined; default no automatic paid |
| M1-C04 | `ReservationRequirement` discriminated union; `approvedPolicyId` required for the no-reservation branch; fail closed |
| M1-C05 | Persist attempt and reference in `in_flight` before the call; unknown is not rejection; no blind retry; no exactly-once claim |
| M1-C06 | `DeliveryQuote` union with `quoteId`, zone, amounts, rate version, expiry; unserviceable has no payable fields; order snapshots it |
| M1-C07 | Ownership table and invariants; order paid only with a paid attempt and committed reservation |
| M1-C08 | Callback inbox stages; derived fingerprint; protected raw payload; redaction; proposed 90-day raw retention |
| M1-C09 | Separate `queryStkStatus` and `queryTransactionStatus`; Transaction Status may be deferred |
| M1-C10 | `ProviderInitiationResult` union accepted / rejected / unknown; incomplete acknowledgement is unknown |
| M1-C11 | Generic responses, hashed tokens, atomic single-use consumption, confirm-then-consume, scopes, revocation, rate limits |
| M1-C12 | Orders checkout service owns orchestration; one PostgreSQL transaction for price/quote/reservation/order/attempt; Daraja call after commit |

## 5. Documents Affected

`M1_DARAJA_TECHNICAL_RESEARCH.md`, `M1_PAYMENT_ARCHITECTURE.md`, `M1_PAYMENT_STATE_MACHINE.md`, `M1_SECURITY_AND_TRUST_MODEL.md`, `M1_COMMERCE_DEPENDENCY_CONTRACTS.md`, `M1_OPEN_DECISIONS_AND_RECOMMENDATIONS.md`.

Each now carries a "M1 corrective reconciliation" block at the top stating that it supersedes contradicting historical text.

## 6. Technical Reasoning

- **Three dimensions, not one:** a payment can be communicated successfully, financially uncertain and evidentially weak at the same time. One enum cannot express that without contradiction.
- **Retry safety:** a new STK prompt while an earlier attempt may have succeeded can double-charge. The retry predicate therefore keys on the possibility of money having moved, not on a single "active" status.
- **Policy boundary:** callback success is unsigned and STK Query lacks amount/receipt, so acceptance is an evidence decision. It must be isolated and owner-controlled.
- **No exactly-once external delivery:** Mavuno cannot prove whether Daraja accepted a request when the response is lost. The design prevents deliberate duplicates and reconciles the unknown rather than pretending.
- **Transaction scope:** pricing, delivery validation, reservation, order snapshot and attempt creation must be consistent. Daraja must not run inside that transaction because a slow external call would hold locks.
- **Quote identity:** a fee without an identity cannot be validated later; the order needs the exact quote and rate version it used.

## 7. Architectural Significance

The corrections turn the payment design from a promising outline into implementable contracts: the provider boundary is explicit, ambiguities are recorded rather than resolved by assumption, and the order/payment/inventory boundaries are assigned. They also preserve the owner's authority over every commercial policy.

## 8. Remaining Limitations

- No payment code, schema or worker exists.
- Daraja response details, callback retry behaviour, amount limits and URL rules remain unverified until sandbox work.
- The historical sections below each reconciliation block remain in the documents for provenance; the top block governs.
- Owner decisions remain open.

## 9. Owner Decisions Still Required

BD-02, BD-03, BD-04, BD-06/07, BD-11–14, BD-15, BD-16, BD-17, BD-18, BD-22/23, BD-24, BD-26, BD-27, BD-28, plus cart-merge policy and guest-token lifetimes.

## 10. Verification Evidence

- Branch `feat/backend-foundation`, HEAD `9391978…` (unchanged).
- Only documentation was modified/created in M1.
- Cross-document check: the six documents use the same money, state, attempt, reservation, quote, provider-result and guest-access terms in their reconciliation blocks.
- No Daraja test is claimed.
- No source code, schema, migration or dependency changed.

## 11. Final Recommendation

**APPROVED WITH CONDITIONS**

Conditions: owner review of the reconciled contracts; resolution of the listed owner decisions at their milestones; sandbox verification before any payment claim; no implementation before M2 authorization.

This is a technical recommendation, not owner acceptance.
