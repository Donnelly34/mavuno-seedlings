# M1 Correction Plan

**Project:** Mavuno Seedlings
**Document:** `M1_CORRECTION_PLAN.md`
**Status:** DRAFT
**Date:** 17 December 2026

| ID | Severity | File/section | Problem | Root cause | Selected correction | Alternatives considered | Why selected | Dependencies | Verification | Authorization | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| M1A-01 | Major | `M1_COMMERCE_DEPENDENCY_CONTRACTS.md` §6 | Historical `DeliveryQuote` had optional fee fields and no `quoteId`, contradicting the authoritative union | Old contract retained below the reconciliation block | Replace the old interface with a reference to the authoritative union; keep request/service | Rewrite the section fully; delete history | Smallest change that removes the implementable wrong contract while preserving the rest | None | Stale-term search; section read | Authorized (documentation) | **Implemented** |
| M1A-02 | Major | `M1_PAYMENT_ARCHITECTURE.md` §8 | `manual_review` was listed among active payment statuses | One-dimensional status thinking | Refer to the three-dimensional blocking predicate | Rewrite the whole section | Corrects the rule without duplicating the state-machine table | M1-C02 | Read-back | Authorized | **Implemented** |
| M1A-03 | Major | `M1_PAYMENT_STATE_MACHINE.md` §7 | Order-consistency table listed `manual_review` as a payment state | Dimensions mixed in a summary table | Mark it as reconciliation status in both rows | Remove the rows; add a new table | Preserves the useful lifecycle mapping | M1-C02 | Read-back | Authorized | **Implemented** |
| M1A-04 | Minor | `M1_PAYMENT_STATE_MACHINE.md` top block | Money unit not referenced from this document | Correction written in Commerce only | Add the M1-C01 cross-reference | Duplicate the money definition | Avoids duplicate definitions | M1-C01 | Cross-reference check | Authorized | **Implemented** |
| M1A-05 | Major | `M1_DARAJA_TECHNICAL_RESEARCH.md` | Several protocol details are assumptions | Official pages partly inaccessible | Keep the assumption register; resolve in sandbox | Declare them verified; remove them | Honesty over completeness | Daraja credentials | Register review | Deferred to sandbox (M7) | **Deferred** |
| M1A-06 | Blocker | `M1_PAYMENT_STATE_MACHINE.md` | Policy A vs B not selected | Owner decision BD-26 | Keep the policy boundary and both policies | Choose A or B | Owner authority | BD-26 | N/A | Requires owner approval | **Deferred** |
| M1A-07 | Blocker | `M1_COMMERCE_DEPENDENCY_CONTRACTS.md` | Reservation-required branch needs an approved policy | BD-06/07/27 | Fail closed; union representation | Assume a reservation | Safety | BD-06/07/27 | Contract review | Requires owner approval | **Deferred** |
| M1A-08 | Major | `M1_SECURITY_AND_TRUST_MODEL.md` | Guest token lifetimes are proposals | BD-18 | Keep as proposals | Fix 30/15 days as policy | Owner authority | BD-18 | Review | Requires owner approval | **Deferred** |
| M1A-09 | Major | Commerce Contracts money | Fractional KES prices cannot be sent to STK | BD-02/03 | Reject at the M-Pesa boundary | Round silently | Financial correctness | BD-02/03 | Unit test in M2 | Requires owner approval | **Deferred** |
| M1A-10 | Major | `M1_PAYMENT_ARCHITECTURE.md` provider interface | Transaction Status is a distinct async operation | Provider capability | Document as optional/deferred | Pretend it is STK Query | Avoids false equivalence | M2/M5 | Interface review | Deferred to M2/M5 | **Deferred** |
| M1A-11 | Major | Security callback retention | Raw payload retention is proposed | Privacy review pending | 90-day proposal, then purge | Keep indefinitely | Data minimization | BD-28 | Owner/counsel | Requires owner approval | **Deferred** |
| M1A-12 | Minor | All six M1 docs | Historical sections remain below reconciliation blocks | Provenance preservation | Future editorial consolidation | Rewrite now | Avoids destroying history and is not required to prevent wrong implementation after the certified terms | None | Contradiction checklist | Recommended | **Deferred** |

## Summary

| Status | Count |
|---|---:|
| Implemented | 4 |
| Deferred (owner decision) | 6 |
| Deferred (sandbox/M2) | 2 |

No correction required a source-code or schema change. The existing `payment-acceptance.ts` policy interface is compatible with M1-C03 and remains fail-closed.
