# M1 Payment Architecture

> **M1 corrective reconciliation (17 December 2026).** These contracts supersede the corresponding text below.
>
> **Provider initiation result (M1-C10)**
>
> ```ts
> export type ProviderInitiationResult =
>   | { outcome: 'accepted'; providerRequestId: string; providerCheckoutId: string; providerMerchantId: string; customerMessage: string | null }
>   | { outcome: 'rejected'; errorCode: string; errorMessage: string }
>   | { outcome: 'unknown'; reason: 'timeout' | 'transport_error' | 'crash' | 'malformed_response' };
> ```
>
> `accepted` requires `ResponseCode = "0"` and a `CheckoutRequestID`. An incomplete acknowledgement is `unknown`, not rejected.
>
> **Provider operations (M1-C09).** `queryStkStatus(checkoutRequestId)` is separate from `queryTransactionStatus({ receipt?, originatorConversationId? })`. The latter is asynchronous and may be deferred; the former is the initial reconciliation mechanism. Neither is interchangeable.
>
> **Attempt activity (M1-C02).** Activity is a predicate over all three dimensions, not a single status. See `M1_PAYMENT_STATE_MACHINE.md` §Active attempt. A `manual_review` attempt blocks a new charge attempt.
>
> **Reservation requirement (M1-C04).** `PaymentEligibility` carries `reservation: { required: true; reservationId; expiresAt } | { required: false; approvedPolicyId }`. The `false` branch requires a recorded owner policy; absent one, eligibility fails closed.
>
> **STK crash recovery (M1-C05).** Before calling Daraja, persist the attempt with `initiation_status = 'in_flight'` and a unique `payment_reference`, then commit. Call Daraja. On success persist the provider IDs. On timeout or crash mark `unknown`, never retry the prompt blindly, and reconcile by callback or statement. Exactly-once external delivery is not claimed.
>
> **Callback inbox (M1-C08).** Persist the raw event (size-limited), source IP, received time, payload hash and derived fingerprint before interpretation. Duplicate = same fingerprint; same fingerprint with a different payload hash is an anomaly.

**Project:** Mavuno Seedlings
**Document:** `M1_PAYMENT_ARCHITECTURE.md`
**Phase:** M1
**Status:** DRAFT / PROPOSED
**Date:** 17 December 2026

## 1. Purpose

Define the payment module's boundaries, services, persistence concepts and integration points within the existing modular monolith. This is a design, not an implementation. No payment code exists in the repository.

## 2. Principles

1. Orders own the commercial commitment; Payments own the attempt to collect money.
2. Mavuno's amount is always read from an authoritative order total, never from the browser.
3. A provider acknowledgement is not a payment outcome.
4. Every provider event is persisted before it is interpreted.
5. State transitions are conditional and idempotent.
6. Uncertain outcomes are preserved, never coerced into success/failure.
7. Daraja is an adapter behind a provider interface.
8. No message broker, Redis or separate worker deployment is required for the first release.

## 3. Module Ownership

| Data | Owner | Notes |
|---|---|---|
| Order, line snapshots, totals, delivery snapshot | Orders | Payment reads the total |
| Product identity, media, publication | Catalogue | Order snapshots preserve purchase history |
| Price, currency, tax decision | Pricing | Payment never computes price |
| Stock, reservation | Inventory | Payment triggers commit/release |
| Delivery zone/fee | Delivery | Order stores the quoted fee |
| Payment attempt, provider references, events, reconciliation | Payments | This module |
| Customer identity, guest access | Identity/Customers | Payment checks ownership through Orders |
| Notification delivery | Notifications/outbox | Consumes payment events |

## 4. Proposed Structure

```
backend/src/modules/payments/
├── domain/
│   ├── payment.ts              # aggregate + invariants
│   ├── payment-status.ts       # status/reconciliation types
│   ├── payment-events.ts       # domain events
│   └── payment-errors.ts
├── application/
│   ├── payment-service.ts      # orchestration + queries
│   ├── initiate-payment.ts     # order eligibility → attempt → provider call
│   ├── process-provider-event.ts
│   ├── verify-payment.ts
│   └── reconcile-payment.ts
├── infrastructure/
│   ├── payment-schema.ts
│   ├── payment-repository.ts
│   ├── payment-event-repository.ts
│   ├── daraja-client.ts        # HTTP, OAuth, request signing
│   └── daraja-provider.ts      # provider interface implementation
├── http/
│   ├── routes.ts              # customer/admin status + initiation
│   ├── callbacks.ts           # unauthenticated provider callback
│   └── schemas.ts
└── index.ts
```

Modules consume Payments only through `index.ts`.

## 5. Provider Abstraction

```ts
export interface ProviderInitiationInput {
  orderId: string;
  paymentId: string;
  amountMinor: number;
  currency: 'KES';
  phone: string;          // normalized
  reference: string;      // <= 12 chars for M-Pesa
  description: string;    // <= 13 chars for M-Pesa
  callbackUrl: string;
}

// ProviderInitiationResult is defined in the corrective reconciliation block
// at the top of this document: accepted | rejected | unknown.

export interface ProviderEvent {
  provider: string;
  eventFingerprint: string;
  checkoutRequestId: string | null;
  outcome: 'success' | 'failure' | 'unknown';
  providerAmountMinor: number | null;
  providerReceipt: string | null;
  providerPhone: string | null;
  raw: unknown;
}

export interface ProviderStatus {
  outcome: 'success' | 'failure' | 'inconclusive';
  resultCode: string;
  resultDesc: string;
}

export interface PaymentProvider {
  readonly id: string;
  initiate(input: ProviderInitiationInput): Promise<ProviderInitiationResult>;
  parseEvent(headers: Record<string, string | undefined>, payload: unknown): ProviderEvent;
  queryStkStatus(checkoutRequestId: string): Promise<ProviderStatus>;
  // Transaction Status is a distinct asynchronous operation; deferred initially.
}
```

The adapter owns Daraja-specific fields, OAuth, password/timestamp generation, whole-shilling validation and payload parsing. The application layer owns eligibility, attempt records, policy evaluation, state transitions and reconciliation scheduling.

## 6. Application Services

| Service | Responsibility | Must not |
|---|---|---|
| `initiatePayment` | Check order eligibility; enforce one active attempt; create attempt; call provider; persist references | Compute the amount from client input; blind-retry an uncertain call |
| `processProviderEvent` | Persist event fingerprint; match attempt; validate amount; update evidence | Mark `paid` directly from a callback |
| `verifyPayment` | Query provider by CheckoutRequestID; record attempt; feed evidence policy | Treat query success as amount evidence |
| `reconcilePayment` | Bounded retries; escalate; enqueue statement review | Loop indefinitely |
| `PaymentService` | Query status for customer/admin; validate ownership | Expose raw provider payloads |

## 7. Repository Ports

```ts
export interface PaymentRepository {
  createAttempt(input: CreateAttemptData): Promise<Payment>;
  findById(id: string): Promise<Payment | null>;
  findByCheckoutRequestId(id: string): Promise<Payment | null>;
  findActiveByOrderId(orderId: string): Promise<Payment | null>;
  updateWithTransition(id: string, expected: PaymentStatus, next: PaymentStatus, patch: PaymentPatch): Promise<Payment | null>;
}
export interface PaymentEventRepository {
  insertIfNew(event: ProviderEventRecord): Promise<boolean>;
  markProcessed(id: string): Promise<void>;
  listUnprocessed(limit: number): Promise<ProviderEventRecord[]>;
}
```

## 8. Payment Attempts

One order may have many payment attempts. Each attempt is a separate row with its own provider references and history. Only one attempt may **block retry** at a time: blocking is a predicate over the payment, initiation and reconciliation dimensions, not a single status (see `M1_PAYMENT_STATE_MACHINE.md` §Active attempt). A `manual_review` attempt blocks retry. A late success from an older attempt must be visible, not overwrite the newer attempt's history.

## 9. Persistence Concepts

| Table | Purpose | Notes |
|---|---|---|
| `payments` | One attempt per row | order_id, attempt_no, provider, status, initiation_status, amount_minor, currency, phone_encrypted_or_masked, idempotency_key unique, provider IDs, receipt unique, timestamps |
| `payment_events` | Durable callback inbox | provider, event_fingerprint unique, payload_hash, source_ip, payment_id nullable, processed_at, attempts |
| `payment_reconciliation_attempts` | Query evidence | payment_id, method, response/result codes, payload, created_at |
| `payment_outbox` | Future notifications | Or reuse platform outbox |

Money is stored as integer minor units + currency. Phone numbers are personal data: store masked/encrypted as needed and never log them whole.

## 10. API Responsibilities

| Method/path | Actor | Purpose |
|---|---|---|
| `POST /api/v1/orders/:id/payments` | Order owner or guest-token holder | Initiate a payment attempt; server reads the order total |
| `GET /api/v1/payments/:id` | Owner/admin | Safe status view (no provider secrets) |
| `POST /api/v1/webhooks/payments/mpesa` | Provider | Persist event, acknowledge, process later |
| `GET /api/v1/admin/payments/:id` | Admin (B2) | Reconciliation view |
| `POST /api/v1/admin/payments/:id/resolve` | Admin (B2) | Audited manual resolution |

CSRF applies to browser-cookie routes, not to the provider callback.

## 11. Worker Responsibilities

- Expire stale attempts and release inventory by policy.
- Query pending attempts on a bounded backoff.
- Process unhandled events.
- Escalate unresolved payments.
- Dispatch outbox notifications.

The worker can run as a scheduled CLI or a separate entrypoint from the same codebase. No broker is needed.

## 12. Integration Boundaries

```mermaid
flowchart LR
    UI[Frontend checkout] -->|order id + phone| ORD[Orders]
    ORD -->|authoritative total| PAY[Payments]
    PAY -->|initiate| DAR[Daraja adapter]
    DAR --> MP[(M-Pesa)]
    MP -->|callback| CB[Callback endpoint]
    CB --> EV[payment_events inbox]
    EV --> PROC[Event processor]
    PROC --> PAY
    WK[Reconciliation worker] --> PAY
    WK --> DAR
    PAY -->|paid event| ORD
    ORD -->|reserve/commit| INV[Inventory]
    PAY -->|outbox| NOTIF[Notifications]
```

## 13. Trade-offs

| Choice | Benefit | Cost |
|---|---|---|
| Callback inbox instead of inline processing | Crash-safe, replayable | Extra table and worker |
| Separate attempts from order | Financial history | More joins and lifecycle rules |
| Provider interface | Future providers | Slight indirection; avoid generic framework |
| Policy boundary for acceptance (BD-26) | Honest unresolved decision | One more indirection, justified by the decision |
| Postgres-only background work | No new infrastructure | Limited throughput (sufficient now) |
