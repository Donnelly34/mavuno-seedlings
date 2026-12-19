import { PolicyNotConfiguredError } from './policy-error.js';

/**
 * DECISION ID: BD-11, BD-12, BD-13, BD-14
 * DECISION: Delivery zones, county mapping, rates and surcharges
 * STATUS: PENDING OWNER / CLIENT APPROVAL
 *
 * PURPOSE:
 * Determine whether a delivery address is serviceable and what it costs.
 * Every delivery is chargeable (D-20); there is no free-delivery threshold.
 *
 * AFFECTED COMPONENTS:
 * Delivery module, checkout quote, order creation, cart/checkout display,
 * administrative delivery management and reporting.
 *
 * AVAILABLE OPTIONS:
 * County-per-zone; named zones containing multiple counties; flat national
 * fee; zone base fee plus fixed surcharges. Commercial values are unknown.
 *
 * IMPLEMENTATION BOUNDARY:
 * The interface and the fail-closed default may exist. Zone/rate data must be
 * supplied by the owner later. No rate may be hardcoded.
 *
 * BLOCKING CONSEQUENCE:
 * Checkout cannot quote a real delivery fee until at least one approved zone
 * and rate exist.
 *
 * EXPECTED RESPONSIBILITIES:
 * `resolveZone(county)` maps an address to an approved zone or null;
 * `calculate(lines, zone)` prices server-validated lines and returns a
 * versioned quote.
 *
 * DO NOT:
 * Do not invent counties, rates or surcharges. Do not accept a client-submitted
 * subtotal or fee. Do not default to zero fee when unconfigured.
 */
export interface DeliveryZone {
  code: string;
  name: string;
}

export interface DeliveryLine {
  productId: string;
  quantity: number;
  unitAmountMinor: number;
}

export interface DeliveryQuote {
  zone: DeliveryZone;
  subtotalMinor: number;
  baseFeeMinor: number;
  surchargeMinor: number;
  totalDeliveryMinor: number;
  currency: 'KES';
  rateVersion: string;
}

export interface DeliveryPricingPolicy {
  resolveZone(county: string): DeliveryZone | null;
  calculate(
    lines: readonly DeliveryLine[],
    zone: DeliveryZone
  ): DeliveryQuote;
}

/** Default until delivery data is approved: nothing is serviceable. */
export class UnconfiguredDeliveryPricingPolicy
  implements DeliveryPricingPolicy
{
  resolveZone(_county: string): DeliveryZone | null {
    return null;
  }

  calculate(
    _lines: readonly DeliveryLine[],
    _zone: DeliveryZone
  ): DeliveryQuote {
    throw new PolicyNotConfiguredError(
      'Delivery pricing',
      'BD-11/BD-12/BD-13/BD-14'
    );
  }
}
