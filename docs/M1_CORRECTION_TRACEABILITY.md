# M1 Correction Traceability

**Project:** Mavuno Seedlings
**Document:** `M1_CORRECTION_TRACEABILITY.md`
**Status:** DRAFT
**Date:** 17 December 2026

| Finding ID | Original problem | Root cause | Correction | Files affected | Verification |
|---|---|---|---|---|---|
| M1-C01 | `amountMinor` undefined; provider conversion unspecified | Money semantics assumed | KES cents; whole-shilling STK conversion; exact decimal parsing; reject fractional; no floats | Commerce Contracts, Daraja Research | Same money terms across docs; worked example 1,250.00 = 125,000 |
| M1-C02 | `manual_review` appeared as an active payment status | Dimensions collapsed | Three dimensions; attempt classification; `retryEligible`; blocking index concept | State Machine, Architecture, Open Decisions | Predicate reviewed against all combinations |
| M1-C03 | Policy A/B lacked evidence definitions | No explicit trust model per policy | Evidence, insufficiency, mismatch, duplicate and unavailable rules for both; default no auto-paid | State Machine, Security, Open Decisions | Compare policy tables |
| M1-C04 | `reservationId` required despite no-reservation option | Contract did not model the policy branch | Discriminated union with `approvedPolicyId`; fail closed | Commerce Contracts, Architecture, Open Decisions | Contract review |
| M1-C05 | Crash after provider acceptance lost the CheckoutRequestID | No pre-request persistence or unknown state | Persist `in_flight` + reference before call; unknown ≠ rejected; no blind retry; no exactly-once | Architecture, State Machine | Sequence walkthrough |
| M1-C06 | Delivery quote had no identity | Values-only contract | Union with `quoteId`, zone, amounts, version, expiry; order snapshot; stale 409 | Commerce Contracts, Open Decisions | Contract review |
| M1-C07 | Order status conflated with payment lifecycle | No ownership assignment | Ownership table and invariants; small order status set | State Machine, Commerce Contracts | Invariant review |
| M1-C08 | Callback persistence and retention unclear | No inbox design | Eight-stage evidence flow; derived fingerprint; protected payload; 90-day proposal; redaction | Security, Architecture | Stage table review |
| M1-C09 | `queryStatus` conflated two provider operations | One method | Separate `queryStkStatus` and `queryTransactionStatus`; latter deferrable | Daraja Research, Architecture | Interface review |
| M1-C10 | `accepted: boolean` hid unknown outcomes | Binary acknowledgement | Accepted / rejected / unknown union; persist IDs; incomplete ack = unknown | Architecture, Daraja Research | Type review |
| M1-C11 | Guest link contract incomplete | Interface named without lifecycle | Generic responses; hashed single-use token; atomic consume; confirm-then-consume; scopes; revocation; rate limits | Security, Commerce Contracts, Open Decisions | Flow review |
| M1-C12 | Orchestration/transaction ownership unclear | Contracts without ownership | Orders checkout orchestrator; atomic DB group; Daraja after commit; lock-order proposal; idempotency | Commerce Contracts | Transaction walkthrough |

## Status Summary

| Status | Count |
|---|---:|
| Corrected in documentation | 12 |
| Implemented in code | 0 (implementation not authorized) |
| Remaining owner decisions | See `M1_OPEN_DECISIONS_AND_RECOMMENDATIONS.md` |

## Independent audit verification (17 December 2026)

| Finding | Status | Evidence | Follow-up |
|---|---|---|---|
| M1-C01 | **Verified with conditions** | Commerce/Daraja top blocks; `M1_CORRECTIVE_AUDIT_REPORT.md` §3 | Fractional-KES policy (BD-02/03) |
| M1-C02 | **Verified after correction** | Top blocks; architecture §8 and order table corrected (`M1A-02`, `M1A-03`) | M2 blocking index |
| M1-C03 | **Verified** | Policy A/B evidence tables | Owner decision BD-26 |
| M1-C04 | **Verified after correction** | Reservation union | BD-06/07/27 |
| M1-C05 | **Verified (design)** | Pre-request persistence and unknown state | M2 sequence design |
| M1-C06 | **Verified after correction** | §6 corrected (`M1A-01`) | BD-11–14 data |
| M1-C07 | **Verified** | Ownership table and invariants | Refund policy BD-22/23 |
| M1-C08 | **Verified with conditions** | Eight-stage evidence flow | Retention (BD-28) |
| M1-C09 | **Verified after correction** | `queryStatus` removed; two operations documented | Transaction Status deferred |
| M1-C10 | **Verified after correction** | Initiation union | M2 provider contract |
| M1-C11 | **Verified with conditions** | Token/consume/scope contract | Lifetimes BD-18 |
| M1-C12 | **Verified** | Orchestration and transaction ownership | M2 lock-order validation |

No Daraja test was performed. No payment functionality was implemented. This table records documentation verification only.
