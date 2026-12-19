import { PolicyNotConfiguredError } from './policy-error.js';

/**
 * DECISION ID: BD-19
 * DECISION: Cart merge policy on login
 * STATUS: PENDING OWNER APPROVAL
 *
 * PURPOSE:
 * Decide how an anonymous browser cart is combined with an authenticated
 * server cart without losing or inflating quantities.
 *
 * AFFECTED COMPONENTS:
 * Cart module, frontend cart synchronisation, checkout.
 *
 * AVAILABLE OPTIONS:
 * Keep the greater quantity; sum quantities (capped); prompt the customer;
 * server cart wins with a notice.
 *
 * IMPLEMENTATION BOUNDARY:
 * The policy interface and a fail-closed default may exist. The frontend can
 * keep the anonymous cart locally until a policy is approved.
 *
 * BLOCKING CONSEQUENCE:
 * Login cart synchronisation cannot be enabled without a policy.
 *
 * EXPECTED RESPONSIBILITIES:
 * `merge(anonymous, authenticated)` returns the merged lines and an optional
 * customer-visible notice.
 *
 * DO NOT:
 * Do not silently discard a cart. Do not exceed validated quantity limits.
 */
export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartMergeOutcome {
  lines: CartLine[];
  notice: string | null;
}

export interface CartMergePolicy {
  merge(
    anonymous: readonly CartLine[],
    authenticated: readonly CartLine[]
  ): CartMergeOutcome;
}

/** Default until BD-19 is approved: refuse to merge. */
export class UnconfiguredCartMergePolicy implements CartMergePolicy {
  merge(
    _anonymous: readonly CartLine[],
    _authenticated: readonly CartLine[]
  ): CartMergeOutcome {
    throw new PolicyNotConfiguredError('Cart merge', 'BD-19');
  }
}
