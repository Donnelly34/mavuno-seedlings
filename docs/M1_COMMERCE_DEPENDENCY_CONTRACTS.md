# M1 Commerce Dependency Contracts

> **M1 corrective reconciliation (17 December 2026).** These definitions supersede the corresponding contracts below.
>
> ## Money (M1-C01)
>
> ```ts
> /** KES amount in integer minor units (cents). 1 KES = 100 minor units. */
> export interface Money { amountMinor: number; currency: 'KES'; }
>
> /** Daraja STK accepts whole shillings only. Reject, never round silently. */
> export function toStkWholeShillings(money: Money): number {
>   if (!Number.isSafeInteger(money.amountMinor) || money.amountMinor < 0) throw new InvalidMoneyError();
>   if (money.amountMinor % 100 !== 0) throw new FractionalKesNotSupportedError();
>   return money.amountMinor / 100;
> }
>
> /** Exact decimal-string parsing; never Number(value) * 100. */
> export function parseProviderAmountToMinor(value: string): number { /* digits[.digits{1,2}] -> integer cents */ }
> ```
>
> - KES 1,250.00 = 125,000 minor units; STK request = 1,250 whole shillings.
> - Internal, provider request, provider response and evidence comparison are four distinct representations.
> - Fractional-shilling prices are rejected at the M-Pesa boundary until the owner approves a rounding policy (BD-02/BD-03).
> - No floating-point arithmetic for money anywhere.
>
> ## Reservation requirement (M1-C04)
>
> ```ts
> export type ReservationRequirement =
>   | { required: true; reservationId: string; expiresAt: Date }
>   | { required: false; approvedPolicyId: string };
>
> export type PaymentEligibility =
>   | { eligible: true; orderId: string; amount: Money; reservation: ReservationRequirement; deliveryQuoteId: string; expiresAt: Date }
>   | { eligible: false; reason:
>       | 'ORDER_NOT_PAYABLE' | 'AMOUNT_INVALID' | 'NO_RESERVATION'
>       | 'DELIVERY_UNRESOLVED' | 'ACTIVE_PAYMENT' | 'ORDER_EXPIRED' };
> ```
>
> - `required: false` is valid only when a recorded owner policy (`approvedPolicyId`) exists. With no policy, the system must fail closed: no reservation means not eligible.
> - Reservation ownership, expiry, commitment on payment success, release on terminal failure, and late-success review are defined in `M1_PAYMENT_STATE_MACHINE.md`.
> - Backorders and reservation duration remain owner decisions (BD-06/07/27).
>
> ## Delivery quote identity (M1-C06)
>
> ```ts
> export type DeliveryQuote =
>   | { serviceable: true; quoteId: string; zoneCode: string; deliveryAmountMinor: number;
>       surchargeMinor: number; currency: 'KES'; rateVersion: string; issuedAt: Date; expiresAt: Date }
>   | { serviceable: false; reason: 'UNSERVICEABLE' | 'NOT_CONFIGURED' | 'INVALID_ADDRESS' };
> ```
>
> - An unserviceable result carries **no** payable amount fields.
> - The order stores `quoteId`, `zoneCode`, amounts, `rateVersion` and expiry as an immutable snapshot.
> - At order creation the server verifies the quote exists, belongs to the same lines and county, is unexpired, and recomputes the fee. A stale quote returns `409 DELIVERY_QUOTE_STALE` with a new quote.
> - The frontend is never the authority for delivery fees.
> - D-20 stands: every delivery is chargeable; no free threshold. Zones, rates and coverage remain owner decisions (BD-11–14).
>
> ## Order/payment ownership (M1-C07)
>
> | Lifecycle | Owner |
> |---|---|
> | Order status and commercial commitment | Orders |
> | Payment attempt, provider references, evidence, reconciliation | Payments |
> | Stock reservation | Inventory |
> | Authoritative amount | Pricing |
> | Delivery charge and quote validity | Delivery |
>
> Invariants: order paid ⇔ a paid attempt exists with amount equal to the order total and the reservation committed (or an approved no-reservation policy); a cancelled order with a paid attempt is `refund_pending` or explicitly reopened, never hidden; inventory is released only when no attempt blocks retry; a second attempt is permitted only when `retryEligible(order)` is true (see `M1_PAYMENT_STATE_MACHINE.md`). Payment states are not copied wholesale into order states.
>
> ## Orchestration and transaction ownership (M1-C12)
>
> The **Orders checkout application service** owns orchestration. A single PostgreSQL transaction performs:
>
> 1. Validate the delivery quote identity/expiry (read).
> 2. Price the lines server-side and compute totals.
> 3. Reserve inventory (or record an approved no-reservation policy).
> 4. Insert the order plus immutable line/delivery snapshots.
> 5. Insert the payment attempt in a pre-request state (`in_flight` pending the provider call) with a unique `payment_reference`.
> 6. Write the outbox/idempotency records as needed.
> 7. Commit.
>
> The Daraja STK call occurs **after** commit, outside any database transaction. Its response is persisted in a subsequent transaction. If the call fails or the response is lost, the attempt becomes `unknown`; the order stays `pending_payment` and the reservation expires per policy. No distributed transaction and no message broker is introduced.
>
> Lock-order proposal for M2 to validate: `orders → payments → stock_reservations → inventory_items` (existing-row locks), with deterministic product-ID ordering. External network calls never occur inside this transaction.
>
> Idempotency: one order-creation key and one payment-initiation key; retries replay the stored result. The exact constraints remain for M2 design.

**Project:** Mavuno Seedlings
**Document:** `M1_COMMERCE_DEPENDENCY_CONTRACTS.md`
**Phase:** M1
**Status:** DRAFT / PROPOSED
**Date:** 17 December 2026

## 1. Purpose

Payments cannot safely exist without a commerce spine. This document defines the **minimum contracts** between Catalogue, Pricing, Inventory, Delivery, Orders, Customers/guest access and Payments. Nothing here is implemented.

## 2. Dependency Diagram

```mermaid
flowchart TD
    CAT[Catalogue: identity, media, publication] --> PR[Pricing: authoritative amounts]
    CAT --> INV[Inventory: stock + reservations]
    PR --> DEL[Delivery: zone quote]
    INV --> ORD[Orders: committed purchase]
    DEL --> ORD
    CUS[Customers / guest access] --> ORD
    ORD --> PAY[Payments]
    PAY --> PROV[Daraja adapter]
    PROV --> MP[(M-Pesa)]
    PAY --> RECON[Reconciliation worker]
```

**Rule:** Orders own the commercial commitment; Payments collect money for it; Pricing owns amounts; Inventory owns stock; Delivery owns delivery pricing.

## 3. Catalogue Boundary

Catalogue owns product identity, classification, media and publication. It does not own price, stock or payment state.

Orders preserve purchase history through immutable line snapshots (product ID reference, name, SKU, image URL, unit amount, quantity, line total). If a product is renamed, archived or repriced, the order remains unchanged.

## 4. Pricing Contract

```ts
export interface OrderLineInput {
  productId: string;
  quantity: number;
}

export interface PricedLine {
  productId: string;
  productName: string;
  quantity: number;
  unitAmountMinor: number;
  lineTotalMinor: number;
}

export interface OrderTotals {
  lines: PricedLine[];
  subtotalMinor: number;
  deliveryMinor: number;
  taxMinor: number | null;   // null until BD-03 is approved
  totalMinor: number;
  currency: 'KES';
}

export interface PricingService {
  priceOrder(
    lines: readonly OrderLineInput[],
    deliveryQuote: DeliveryQuote
  ): Promise<OrderTotals>;
}
```

Rules: integer minor units; server-only; currency explicit; no client-supplied price; no invented tax.

**Unresolved owner decisions:** BD-02 prices, BD-03 VAT, BD-04 selling units, bulk pricing/discounts, rounding policy.

## 5. Inventory Contract

```ts
export interface AvailabilityLine {
  productId: string;
  quantity: number;
}

export interface AvailabilityResult {
  available: boolean;
  lines: Array<{ productId: string; availablePhysical: number; backorderCapacity: number }>;
}

export interface ReservationResult {
  reservationId: string;
  expiresAt: Date;
}

export interface InventoryService {
  checkAvailability(lines: readonly AvailabilityLine[]): Promise<AvailabilityResult>;
  reserve(orderId: string, lines: readonly AvailabilityLine[]): Promise<ReservationResult>;
  release(orderId: string): Promise<void>;
  commit(orderId: string): Promise<void>;
}
```

Physical stock is never negative. Backorders are disabled by default. The reservation duration and backorder policy are **owner decisions** (BD-06/07/27); a reservation is not approved merely because this interface exists.

## 6. Delivery Quote Contract

```ts
export interface DeliveryQuoteRequest {
  county: string;
  town: string;
  lines: readonly OrderLineInput[];
}

// DeliveryQuote is the discriminated union defined in the corrective
// reconciliation block at the top of this document (serviceable |
// unserviceable). Do not redefine it with optional payable fields here.

export interface DeliveryService {
  quote(request: DeliveryQuoteRequest): Promise<DeliveryQuote>;
}
```

Every delivery is chargeable (D-20). If no zone is configured, the result is unserviceable, never a zero fee. The client never supplies the fee or a subtotal. Zones, rates, coverage and surcharges are **unresolved** (BD-11–14).

## 7. Order Contract

```ts
export interface OrderLineSnapshot {
  productId: string | null;
  productName: string;
  sku: string | null;
  imageUrl: string | null;
  unitAmountMinor: number;
  quantity: number;
  lineTotalMinor: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  guestAccessTokenHash: string | null;
  status: 'pending_payment' | 'paid' | 'processing' | 'cancelled' | 'refunded';
  currency: 'KES';
  subtotalMinor: number;
  deliveryMinor: number;
  totalMinor: number;
  lines: readonly OrderLineSnapshot[];
  delivery: { county: string; town: string; directions: string | null; zoneCode: string | null; rateVersion: string | null };
  placedAt: Date;
}
```

An order is **payment-eligible** only when it is `pending_payment`, its total is server-computed and immutable for the attempt, its delivery quote is valid, its reservation is held (or the owner has approved no reservation), and no active payment attempt exists.

## 8. Guest Checkout Contract

```ts
export interface GuestAccess {
  issue(orderId: string): Promise<{ token: string; expiresAt: Date }>; // store hash only
  verify(token: string): Promise<{ orderId: string } | null>;
  sendMagicLink(email: string, orderNumber: string): Promise<void>;   // always generic
}
```

Rules: 256-bit token, hashed at rest, 30-day bearer (proposed), single-use 15-minute magic link, confirm-then-consume page, rate limits, generic errors, minimal disclosure. Email plus order number is never sufficient authentication (BD-18).

## 9. Payment Eligibility Contract

```ts
export type PaymentEligibility =
  | { eligible: true; orderId: string; amount: Money; reservation: ReservationRequirement; deliveryQuoteId: string; expiresAt: Date }
  | { eligible: false; reason:
      | 'ORDER_NOT_PAYABLE' | 'AMOUNT_INVALID' | 'NO_RESERVATION'
      | 'DELIVERY_UNRESOLVED' | 'ACTIVE_PAYMENT' | 'ORDER_EXPIRED' };

export interface PaymentEligibilityService {
  evaluate(orderId: string, now: Date): Promise<PaymentEligibility>;
}
```

**Ownership:** the final eligibility decision belongs to the Orders/Checkout orchestration service, because it alone can see order status, totals, delivery validity and reservation state atomically. Payments **consumes** the result and must never recompute the amount from the request or from Catalogue.

## 10. M2 / M2.5 Prerequisites

Before payment initiation can be implemented:

1. Orders table with immutable snapshots and an idempotent creation path.
2. Pricing contract returning a server-calculated total (prices may be provisional but must be explicit).
3. Delivery quote contract, even if only a fail-closed unconfigured implementation exists.
4. Inventory reservation contract and an owner decision on reservation/backorders, or an explicit "no stock enforcement" decision.
5. Guest access contract.
6. Payment eligibility contract.
7. Payment domain, state machine and database schema.
8. Daraja adapter contract, credentials and a public callback URL.

Without these, STK Push would attach money to an untrusted amount or an unidentified order.
