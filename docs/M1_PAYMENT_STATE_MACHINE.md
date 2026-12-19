# M1 Payment State Machine

> **M1 corrective reconciliation (17 December 2026).** This section supersedes conflicting statements below.
>
> ## Active attempt (M1-C02)
>
> Activity is a predicate over all three dimensions, never one status field.
>
> ```ts
> export type AttemptClassification =
>   | 'ACTIVE'                   // pending/submitted/paid_unconfirmed
>   | 'AWAITING_RECONCILIATION'  // reconciliation pending/in_progress
>   | 'BLOCKED_FROM_RETRY'       // manual_review/mismatch, or paid/refunded
>   | 'TERMINAL';                // failed/expired and reconciled/not_required
>
> function classify(p: Payment): AttemptClassification {
>   if (['paid', 'refunded', 'partially_refunded'].includes(p.paymentStatus)) return 'BLOCKED_FROM_RETRY';
>   if (['manual_review', 'mismatch'].includes(p.reconciliationStatus)) return 'BLOCKED_FROM_RETRY';
>   if (['pending', 'in_progress'].includes(p.reconciliationStatus)) return 'AWAITING_RECONCILIATION';
>   if (['pending', 'submitted', 'paid_unconfirmed'].includes(p.paymentStatus)) return 'ACTIVE';
>   return 'TERMINAL';
> }
>
> function retryEligible(orderId: string): boolean {
>   return !attempts.some(a => a.orderId === orderId && classify(a) !== 'TERMINAL');
> }
> ```
>
> - A `manual_review` attempt blocks a new charge attempt.
> - Money uses KES integer minor units (cents); see M1-C01 in `M1_COMMERCE_DEPENDENCY_CONTRACTS.md`.
> - A `failed`/`expired` attempt blocks while reconciliation is pending/in progress, because a late success remains possible.
> - Only `TERMINAL` attempts permit a retry.
> - M2 may enforce this with a stored `blocks_retry` generated column and a partial unique index on `(order_id) WHERE blocks_retry`.
>
> ## Acceptance policies (M1-C03)
>
> Both remain alternatives; BD-26 is unresolved.
>
> ### Policy A — corroborated provider evidence
>
> Required: a stored `CheckoutRequestID`; a success callback whose exactly parsed `Amount` equals the requested amount; a present and globally unique receipt; STK Query `ResultCode = 0` for the same checkout ID; no contradiction; and, if approved, an amount below an owner-set auto-accept maximum.
>
> - **Trusted:** correlated callback amount + query outcome + stored request.
> - **Insufficient:** callback alone, query alone, `ResponseCode = 0`, frontend claims.
> - **Mismatch:** `manual_review`; payment remains `paid_unconfirmed`; order never becomes paid.
> - **Duplicates/conflicts:** idempotent by fingerprint; conflicting evidence goes to review.
> - **Evidence unavailable:** stay `paid_unconfirmed`; bounded reconciliation; manual review.
>
> ### Policy B — statement reconciliation
>
> Required: an M-Pesa statement line (receipt, amount, date, shortcode) matched to the attempt, recorded by finance with an evidence reference and note.
>
> - **Trusted:** the statement.
> - **Insufficient for final settlement:** any provider-only evidence.
> - **Mismatch:** review; no paid transition.
> - **Duplicates:** one receipt settles once; a second payment carrying the same receipt goes to review.
> - **Evidence unavailable:** remains unconfirmed.
>
> **Default:** no automatic `paid`. A successful-looking provider event does not authorize marking an order paid.
>
> ## Order/payment consistency (M1-C07)
>
> ```text
> order.paid  ⇔  ∃ payment.paid  ∧  payment.amount = order.total  ∧  reservation committed (or approved no-reservation policy)
> order.cancelled  ∧  ∃ payment.paid  ⇒  refund_pending or explicit reopen (never hidden)
> inventory.release  only when no attempt blocks retry (else hold to cap + review)
> new payment attempt  only when retryEligible(order)
> order.paid + payment.paid + reservation commit  occur in one database transaction
> ```
>
> Order status stays deliberately small (`pending_payment`, `paid`, `processing`, `delivered`, `cancelled`, `refunded`); payment evidence is not copied into it.

**Project:** Mavuno Seedlings
**Document:** `M1_PAYMENT_STATE_MACHINE.md`
**Phase:** M1
**Status:** DRAFT / PROPOSED
**Date:** 17 December 2026

## 1. Purpose

Define the payment lifecycle precisely enough to implement without contradictory states. No payment state exists in the repository yet.

## 2. Dimensions, Not One Status

A single enum cannot honestly represent communication, money and evidence. Mavuno uses three dimensions.

| Dimension | Values | Meaning |
|---|---|---|
| `initiation_status` | `not_started`, `in_flight`, `accepted`, `rejected`, `unknown` | What happened when Mavuno called Daraja |
| `payment_status` | `pending`, `submitted`, `paid_unconfirmed`, `paid`, `failed`, `expired`, `refunded`, `partially_refunded` | Financial lifecycle of the attempt |
| `reconciliation_status` | `not_required`, `pending`, `in_progress`, `reconciled`, `mismatch`, `manual_review` | Whether evidence has been verified |

### Why `paid_unconfirmed` is a payment state

It means: the provider indicates success, but the accepting evidence is not yet sufficient (for example, STK Query success with no amount evidence). It is not `paid`, and it is not merely an internal note.

### Why `needs_review` is not a payment state

"Needs review" describes evidence quality, not money. It is `reconciliation_status = manual_review` with a `review_reason` (`amount_mismatch`, `duplicate_receipt`, `late_payment`, `query_disagreement`, `unknown_checkout`, `initiation_unknown`). Keeping it out of `payment_status` prevents two records claiming contradictory financial outcomes.

## 3. Actor Types

`customer` · `payment_provider` · `reconciliation_worker` · `administrator` · `system`.

## 4. Transition Matrix

| Current | Event | Preconditions | Next | Side effects | Invalid handling |
|---|---|---|---|---|---|
| pending / not_started | initiate | Order eligible; no active attempt | pending / in_flight | Attempt created; request about to be sent | 409 if active attempt |
| pending / in_flight | provider accepted | ResponseCode 0; IDs stored | submitted / accepted | Persist CheckoutRequestID/MerchantRequestID | Unknown → `unknown` |
| pending / in_flight | provider rejected | Definitive provider error | failed / rejected | Record error; no prompt | Log; allow new attempt |
| pending / in_flight | response lost | Timeout/crash | pending / unknown | Block new prompts; schedule reconciliation | Never blind-retry |
| pending / unknown | evidence accepted | IDs recovered | submitted / accepted | Reconcile | Manual if not recovered |
| submitted | callback success + amount match | Stored ID; parsed exact amount | paid_unconfirmed | Event processed; reconciliation pending | Mismatch → manual_review |
| submitted | query success | STK Query 0 | paid_unconfirmed | Attempt recorded | Never auto-`paid` without amount evidence |
| submitted | definitive failure | Callback/query non-zero | failed | No stock commit | Late success → manual_review |
| submitted | prompt window elapsed | Inconclusive query | expired | No stock commit | Keep reconciling to bound |
| paid_unconfirmed | policy A + amount evidence + query 0 | BD-26 approved for A | paid | Commit reservation; order paid | Policy B: stay |
| paid_unconfirmed | statement matched | Human evidence | paid | Commit/re-reserve/refund | Audited |
| paid_unconfirmed | contradiction/late | Recorded | reconciliation manual_review | Alert | No hidden coercion |
| paid | refund confirmed | Provider evidence | refunded / partially_refunded | Restock only on return | Never before evidence |
| failed / expired | late success evidence | Provider evidence | reconciliation manual_review | No auto-reserve | Preserve history |

## 5. Invalid Transitions

- `paid → submitted/failed/expired` (no backward move from confirmed success).
- `refunded → paid` without an audited correction.
- Any callback directly to `paid`.
- Any client request to change `payment_status`.
- Two active attempts for one order.
- Commit without a held reservation (unless a documented override).
- Refund marked successful before provider evidence.

Invalid events are persisted as evidence, logged, and (where contradictory) moved to `manual_review`; they never mutate the financial state silently.

## 6. Duplicate and Late Events

| Event | Handling |
|---|---|
| Duplicate callback (same fingerprint) | No-op; increment duplicate counter |
| Same CheckoutRequestID, different outcome | Store; `manual_review` |
| Duplicate success with different receipt | `manual_review` |
| Late failure after paid | Ignore for state; log |
| Late success after failed/expired | `manual_review`; no automatic stock restore |
| Callback after refund | Log; no state change |

## 7. Payment/Order Consistency

| Order state | Allowed payment states | Rule |
|---|---|---|
| pending_payment | pending, submitted, paid_unconfirmed (+ reconciliation `manual_review`) | Normal collection window |
| paid | paid | At least one attempt paid; others terminal |
| cancelled | failed, expired (+ reconciliation `manual_review`) | A late settled payment requires explicit refund or reopen |
| refunded | refunded | Refund evidence required |

Invariants: order `paid` requires a `paid` attempt; a cancelled order may not silently carry a `paid` attempt; the order and payment are updated in one transaction when settlement is accepted.

## 8. Refunds and Reversals

- A refund references the original payment attempt.
- Refund states: requested → submitted → confirmed / failed.
- Only provider evidence moves a refund to confirmed.
- Reversal support is provider-dependent and UNVERIFIED until Daraja documentation or sandbox confirms it.
- Inventory is restored only when the goods are returned, not merely because a refund was requested.

## 9. Recovery Scenarios

| Scenario | Recovery |
|---|---|
| STK accepted, response lost | `unknown`; reconcile by reference/statement; no retry |
| Callback lost | Query by CheckoutRequestID; statement if needed |
| Callback processing crashed | Event persisted; worker retries |
| Database failure during settlement | Transaction rolls back; event remains; retry |
| Provider outage | Bounded retries; escalate |
| Payment after reservation expiry | Manual review; re-reserve/backorder/refund |
| Conflicting query/callback | Manual review |
| Customer closes browser | Payment remains server-side; status endpoint/email |

## 10. Acceptance Policy Boundary (BD-26)

Policy A: accept the strongest corroborated provider evidence, with documented residual risk and optional maximum amount.
Policy B: remain `paid_unconfirmed` until independent statement reconciliation.

Default must not create false-positive paid orders. The policy is evaluated in one place and never inside the callback handler.

## 11. Remaining Decisions

- BD-26 acceptance policy.
- BD-27 reservation duration.
- BD-22/23 cancellation/refund policy.
- Whether partial payments will ever be supported (not in R1).
