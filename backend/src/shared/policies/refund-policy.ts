/**
 * DECISION ID: BD-22, BD-23
 * DECISION: Order cancellation and refund eligibility
 * STATUS: PENDING OWNER APPROVAL
 *
 * PURPOSE:
 * Decide whether an order or payment may be cancelled or refunded, and keep
 * financial records truthful while that policy is unresolved.
 *
 * AFFECTED COMPONENTS:
 * Orders, payments, administration, customer support, M-Pesa reversal.
 *
 * AVAILABLE OPTIONS:
 * No refunds; full refunds before dispatch; partial refunds; case-by-case
 * manual approval; restocking fees.
 *
 * IMPLEMENTATION BOUNDARY:
 * The interface and a deny-all default may exist. A refund record may never
 * be marked successful before provider evidence exists.
 *
 * BLOCKING CONSEQUENCE:
 * Automated refunds are unavailable until BD-22/BD-23 are approved.
 *
 * EXPECTED RESPONSIBILITIES:
 * `canRefund(request)` decides eligibility; a future service records the
 * refund request, provider result and audit trail.
 *
 * DO NOT:
 * Do not invent a cancellation window or refund rule. Do not delete payment
 * records to make an order look refunded.
 */
export interface RefundRequest {
  orderId: string;
  paymentId: string;
  amountMinor: number;
  reason: string;
}

export interface RefundPolicy {
  canRefund(request: RefundRequest): boolean;
}

/** Default until BD-22/BD-23 are approved: no refunds. */
export class DenyAllRefundPolicy implements RefundPolicy {
  canRefund(_request: RefundRequest): boolean {
    return false;
  }
}
