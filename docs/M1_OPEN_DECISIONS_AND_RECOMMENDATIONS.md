# M1 Open Decisions and Recommendations

> **M1 corrective reconciliation (17 December 2026).** The M1-C corrections map onto existing owner decisions; no new BD identifiers were required.
>
> | Correction | Owner decision mapping | Engineering-only? |
> |---|---|---|
> | M1-C01 money / whole shillings | BD-02 (prices), BD-03 (VAT/rounding) | Whole-shilling rejection until a pricing policy exists is engineering |
> | M1-C02 active attempt | BD-26, BD-27 (retry/hold constraints) | Predicate and classification are technical |
> | M1-C03 acceptance policy | BD-26 | Policy A/B remains an owner choice |
> | M1-C04 reservation requirement | BD-06, BD-07, BD-27 | Interface shape is technical |
> | M1-C05 STK crash recovery | None | Yes — no owner choice |
> | M1-C06 delivery quote identity | BD-11, BD-12, BD-13, BD-14 | Quote identity/validation is technical |
> | M1-C07 order/payment lifecycle | BD-22, BD-23 (cancel/refund) | Invariants are technical |
> | M1-C08 callback evidence/retention | BD-28 (privacy) | Retention duration needs owner/counsel |
> | M1-C09 STK Query vs Transaction Status | None | Yes — Transaction Status may be deferred |
> | M1-C10 provider initiation result | None | Yes |
> | M1-C11 guest magic link | BD-18 (lifetimes), BD-28 | Token mechanics are technical |
> | M1-C12 orchestration/transactions | None | Yes — M2 design |
>
> Decisions genuinely requiring owner input: acceptance policy (BD-26), reservation/backorders (BD-06/07/27), delivery data (BD-11–14), fractional-KES pricing (BD-02/03), guest lifetimes (BD-18), payment provider/credentials (BD-15/16), roles (BD-17), refunds (BD-22/23), privacy (BD-28), hosting (BD-24).

**Project:** Mavuno Seedlings
**Document:** `M1_OPEN_DECISIONS_AND_RECOMMENDATIONS.md`
**Phase:** M1
**Status:** DRAFT
**Date:** 17 December 2026

## 1. Purpose

Classify the unresolved decisions by the milestone that actually requires them, so M-Pesa design can proceed without inventing commercial answers.

Dependency classes: **M1 completion** · **M2** · **M2.5** · **M3** · **M4** · **M5** · **M7** · **M8** · **Deferred**.

## 2. Owner Decision Register

| Decision | Required by | What must be decided | Options / trade-offs | Recommendation | Consequence of delay |
|---|---|---|---|---|---|
| BD-02 Prices | M2.5 | Verified selling prices | Verify / adjust / provisional | Verify before real charging | Total cannot be authoritative |
| BD-03 VAT/tax | M2.5 | Inclusive/exclusive/none | Inclusive; exclusive line; no tax | Accountant decision | Receipts and totals wrong |
| BD-04 Selling units | M2.5 | Each/bulk/packs/tiers | Each first; packs later | Each for R1 | Order line ambiguity |
| BD-06 Stocktake | M2.5 | Opening inventory source | Owner count / professional count | Signed owner count | Reservation cannot be real |
| BD-07 Backorders | M2.5 | Allow/limit | Never / per-product / all | Disabled | Over-promising |
| BD-11–14 Delivery | M2.5 | Zones, rates, coverage, surcharges | County zones / named zones; base + fixed surcharge | Named zones, fixed surcharge | Checkout cannot price delivery |
| BD-15 Payment methods | M3 | M-Pesa only or more | M-Pesa only first | M-Pesa only | Adapter scope unclear |
| BD-16 Daraja credentials | M4 | Sandbox/production shortcode and passkey | Sandbox first | Owner supplies | No real STK test |
| BD-17 Admin roles | M5/M8 | Who reconciles/refunds | Minimal / matrix | 3–4 roles | No secure admin operations |
| BD-18 Guest retrieval | M2.5 | Token/magic link/both | Token + magic link | Both | Guest privacy/UX gap |
| BD-22 Cancellation | M5 | When cancellation is allowed | Before dispatch / case-by-case | Define before payments | Ambiguous order states |
| BD-23 Refunds | M5 | Refund eligibility/process | Manual first | Manual R1 | Cannot resolve reversals |
| BD-24 Hosting budget | M8 | Provider/budget | Managed PaaS / VPS | Lowest-cost managed | No deployment |
| BD-26 Acceptance evidence | M5 | Policy A vs B | A: corroborated evidence; B: statement | Keep both; default B | Cannot auto-settle |
| BD-27 Reservation policy | M2.5 | Hold duration/cap | 30+15, cap 60 / longer | 60-minute cap + review | Stock stale or released too early |
| BD-28 Privacy counsel | M8 | DPA review/registration | Engage counsel | Before production | Legal exposure |
| Cart merge policy | M2 (cart) | Merge rule | Max / sum / prompt / server wins | Max with notice, or prompt | Login sync undefined |

## 3. Deferred Decisions

Product variants, multi-currency, card payments, SMS, reviews, multi-location inventory, analytics. These do not affect M1.

## 4. Required Approvals

- M1 design approval: owner reviews the six M1 documents.
- M2 authorization: payment domain and database design (no implementation).
- M2.5 authorization: commerce contract minimums.
- Daraja sandbox credentials: owner-provided.
- Payment acceptance policy: owner.
- Reserving stock at payment: owner.
- M-Pesa as the sole initial provider: owner (working direction).

## 5. Technical Assumptions

| ID | Assumption | Confidence | Must be confirmed by |
|---|---|---|---|
| AS-01 | Order total is authoritative before payment | High | M2.5 |
| AS-02 | M-Pesa STK amounts are whole shillings | High (official) | Sandbox |
| AS-03 | Callbacks are unsigned | High | Safaricom |
| AS-04 | STK Query returns no amount/receipt | Medium | Sandbox |
| AS-05 | Transaction Status needs a receipt or conversation ID | High (official) | Sandbox |
| AS-06 | Callback response body is conventional JSON | Low | Sandbox |
| AS-07 | Callback can be lost | High (official) | Production logs |
| AS-08 | Max STK amount on Mavuno's shortcode | Low | Safaricom |
| AS-09 | Single deployable + worker sufficient initially | Medium | Load evidence |
| AS-10 | Guest checkout can precede full accounts | Medium | B2 design |

## 6. Milestone Dependencies

| Milestone | Depends on |
|---|---|
| M1 | M0 (complete) |
| M2 | M1 approval |
| M2.5 | M2 interfaces; BD-02/03/04/06/07/11–14/18/27 |
| M3 | M2; provider interface |
| M4 | M2.5 + M3; BD-15/16 for real sandbox |
| M5 | M4; BD-26 |
| M6 | M5; BD-22/23/27 |
| M7 | M6; Daraja sandbox credentials |
| M8 | M7; BD-24/28 |

## 7. Implementation-Readiness Assessment

| Area | Status |
|---|---|
| Daraja behaviour researched | DOCUMENTED with explicit gaps |
| Payment module architecture | PROPOSED, coherent |
| State machine | PROPOSED, internally reconciled |
| Security and trust model | PROPOSED, no assessment performed |
| Commerce contracts | PROPOSED, dependent on owner decisions |
| Owner decisions | OPEN |
| Implementation | NOT AUTHORIZED |

## 8. Final Verdict

# READY FOR M2 DESIGN WITH CONDITIONS

Conditions:

1. Owner accepts the M1 architecture documents.
2. M2 design keeps payment acceptance (BD-26) behind one policy boundary with a safe default.
3. M2.5 commerce contracts are authorized before M4 payment initiation.
4. Owner decisions listed above are made at their stated milestones.
5. Daraja credentials are obtained only for M7 sandbox verification.
6. No implementation occurs before explicit authorization.

The six M1 documents are deliverables, not proof that the integration works.
