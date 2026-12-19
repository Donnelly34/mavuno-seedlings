/**
 * DECISION ID: BD-06, BD-07, BD-27
 * DECISION: Opening stocktake, backorder allowance and reservation policy
 * STATUS: PENDING OWNER APPROVAL
 *
 * PURPOSE:
 * Control how inventory is opened, whether backorders are allowed and how
 * long stock may be reserved while payment is resolved.
 *
 * AFFECTED COMPONENTS:
 * Inventory module, order placement, reservation expiry worker, payment
 * settlement, administration.
 *
 * AVAILABLE OPTIONS:
 * Backorders disabled (default); per-product allowance with an explicit
 * limit; reservation hard cap values.
 *
 * IMPLEMENTATION BOUNDARY:
 * A backorder policy interface and a disabled default may exist. Physical
 * inventory accounting must never allow negative on-hand stock.
 *
 * BLOCKING CONSEQUENCE:
 * Backorders cannot be enabled until BD-07 is approved. Opening balances
 * cannot be loaded until a signed stocktake (BD-06) exists.
 *
 * EXPECTED RESPONSIBILITIES:
 * `forProduct(productId)` returns whether backorders are allowed and the
 * remaining allowance for that product.
 *
 * DO NOT:
 * Do not seed opening inventory from the legacy catalogue stock. Do not allow
 * unlimited backorders. Do not extend a reservation without an approved
 * BD-27 policy.
 */
export interface BackorderDecision {
  allowed: boolean;
  limit: number;
}

export interface BackorderPolicy {
  forProduct(productId: string): BackorderDecision;
}

/** Default until BD-07 is approved: no backorders. */
export class DisabledBackorderPolicy implements BackorderPolicy {
  forProduct(_productId: string): BackorderDecision {
    return { allowed: false, limit: 0 };
  }
}
