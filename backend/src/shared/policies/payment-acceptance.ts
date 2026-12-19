import { PolicyNotConfiguredError } from './policy-error.js';

/**
 * DECISION ID: BD-26
 * DECISION: Payment acceptance policy (automated provider evidence vs
 *           independent statement reconciliation)
 * STATUS: PENDING OWNER APPROVAL
 *
 * PURPOSE:
 * Decide when Mavuno may promote a payment from `paid_unconfirmed` to
 * `paid`. The policy is the only authority for that promotion.
 *
 * AFFECTED COMPONENTS:
 * Payment service, callback processing, reconciliation worker, order
 * settlement, administrative payment review, tests and operational runbooks.
 *
 * AVAILABLE OPTIONS:
 * Policy A - Accept corroborated provider evidence (callback amount matching
 *            the stored request plus STK Query success), with a documented
 *            residual risk and an optional maximum auto-accept amount.
 * Policy B - Require independent M-Pesa statement reconciliation before a
 *            payment becomes `paid`.
 *
 * IMPLEMENTATION BOUNDARY:
 * Evidence types and this policy interface may be implemented. Default
 * behaviour must fail closed (manual reconciliation). No policy may be
 * selected or hardcoded until the owner approves BD-26.
 *
 * BLOCKING CONSEQUENCE:
 * Automated order fulfilment after an STK payment cannot be enabled until
 * BD-26 is approved.
 *
 * EXPECTED RESPONSIBILITIES:
 * `evaluate(evidence)` returns AUTO_ACCEPT, REQUIRE_MANUAL_RECONCILIATION or
 * REJECT. Future implementations may read configuration and a maximum
 * auto-accept amount.
 *
 * DO NOT:
 * Do not mark a payment `paid` inside a callback handler, database trigger or
 * order service. Do not treat an STK Query result as amount evidence. Do not
 * describe IP allowlisting or a callback as authenticated payment proof.
 */
export interface PaymentEvidence {
  requestedAmountMinor: number;
  providerOutcome: 'success' | 'failure' | 'unknown';
  callbackAmountMinor: number | null;
  providerReceipt: string | null;
  queryOutcome: 'success' | 'failure' | 'inconclusive' | 'not_queried';
  statementReconciled: boolean;
}

export type PaymentAcceptanceResult =
  | 'AUTO_ACCEPT'
  | 'REQUIRE_MANUAL_RECONCILIATION'
  | 'REJECT';

export interface PaymentAcceptancePolicy {
  evaluate(evidence: PaymentEvidence): PaymentAcceptanceResult;
}

/** Default until BD-26 is approved: never auto-accept. */
export class UnconfiguredPaymentAcceptancePolicy
  implements PaymentAcceptancePolicy
{
  evaluate(_evidence: PaymentEvidence): PaymentAcceptanceResult {
    throw new PolicyNotConfiguredError(
      'Payment acceptance',
      'BD-26'
    );
  }
}
