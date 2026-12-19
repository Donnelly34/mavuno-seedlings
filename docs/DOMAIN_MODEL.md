# Domain Model

> **Current status (17 December 2026): DRAFT.** The following governs where it conflicts with the text below.
>
> **Current governing position**
> - `verifying` is **not** a payment state. It is a transient worker/job condition. Payment states are `pending`, `submitted`, `paid_unconfirmed`, `paid`, `failed`, `expired`, `needs_review`, `refunded`, `partially_refunded`.
> - Order state and payment state are separate. Invariants: a paid order has a paid payment; a cancelled order may have a payment under review but never a silently paid one; a refund requires evidence.
> - `orders.cart_id` is **deferred pending the domain decision**, not required and not unconditionally removed.
> - Refund and reversal workflows are future capabilities.
> - Session persistence is proposed as `auth_sessions`; no identity module is implemented yet.

**Project:** Mavuno Seedlings
**Document:** `DOMAIN_MODEL.md`
**Phase:** Phase 2 — Data Modelling & Architectural Preparation
**Status:** DRAFT (PROPOSED; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To define the business entities of Mavuno Seedlings beyond the product aggregate: who buys, what is stored, what is ordered, paid, delivered and administered. The product aggregate itself is specified in `PRODUCT_DOMAIN_MODEL.md`.

## 2. Scope

Conceptual domain model for the proposed backend. It is not a database schema (`DATABASE_SCHEMA.md`) and not an API (`API_SPECIFICATION.md`).

## 3. Modelling Principles

1. Every entity must be justified by a current or near-term business requirement.
2. Historical records (orders, payments) are immutable snapshots, not live references.
3. Customer-facing identity is separate from administrative identity.
4. Money is an explicit value object, never a bare number in new code.
5. Statuses are explicit state machines, not free strings.
6. Entities not required for the first release are marked FUTURE and not modelled in detail.

## 4. Value Objects

| Value object | Shape | Rules |
|---|---|---|
| `Money` | `{ amountMinor: integer, currency: 'KES' }` | Amount ≥ 0; same currency within an order |
| `Quantity` | integer | ≥ 1 for order/cart lines; ≥ 0 for stock |
| `OrderNumber` | string | Human-readable, unique, e.g. `MV-2026-000123`; server-generated, never random on the client |
| `Email` | string | Normalized lowercase; validated format |
| `PhoneNumber` | string | E.164 (`+2547...`) stored normalized |
| `County` | string | Must match an active delivery zone |
| `AddressSnapshot` | immutable copy | Captured on the order at placement |

## 5. Entity Overview

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ PRODUCT_TAG : tagged
    PRODUCT ||--o{ PRODUCT_CLIMATE_ZONE : suited_to
    PRODUCT ||--|| INVENTORY_ITEM : stock
    INVENTORY_ITEM ||--o{ INVENTORY_MOVEMENT : records
    CUSTOMER ||--o{ ADDRESS : owns
    CUSTOMER ||--o{ ORDER : places
    CUSTOMER ||--o{ CART : owns
    CART ||--o{ CART_ITEM : contains
    PRODUCT ||--o{ CART_ITEM : referenced_by
    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o{ PAYMENT : paid_by
    ORDER ||--o{ SHIPMENT : fulfilled_by
    DELIVERY_ZONE ||--o{ ORDER : priced_by
    ADMIN_USER ||--o{ AUDIT_LOG : performs
```

## 6. Entities

### 6.1 Category

- **Responsibility:** classify products for discovery.
- **Attributes:** `id`, `label`, `emoji`, `color`, `sortOrder`, `description`.
- **Relationships:** 1 Category → many Products.
- **Ownership:** Catalogue.
- **Lifecycle:** created/renamed by admin; cannot be deleted while products reference it. IDs immutable (`avocados`, ...).

### 6.2 Product

- **Responsibility:** the sellable catalogue item.
- **Attributes:** see `PRODUCT_DOMAIN_MODEL.md` §5.1.
- **Relationships:** many-to-one Category; one-to-many Images; many-to-many Tags and ClimateZones; one InventoryItem; appears in CartItems, OrderItems (by snapshot), InventoryMovements.
- **Ownership:** Catalogue.
- **Lifecycle:** `draft → active → archived`; never hard-deleted when referenced.

### 6.3 ProductImage

- **Responsibility:** media for a product.
- **Attributes:** `id`, `productId`, `url`, `altText`, `sortOrder`, `isPrimary`, dimensions.
- **Relationships:** many-to-one Product; exactly one primary per product.
- **Ownership:** Catalogue.
- **Lifecycle:** replaceable; primary change is audited.

### 6.4 InventoryItem

- **Responsibility:** current stock position for a product.
- **Attributes:** `productId`, `onHand`, `reserved`, `reorderLevel`, `backorderAllowed`, `updatedAt`.
- **Derived:** `available = onHand − reserved` (or backorder-aware).
- **Relationships:** one-to-one Product; one-to-many Movements.
- **Ownership:** Inventory.
- **Lifecycle:** created with the product; never deleted while the product exists.

### 6.5 InventoryMovement

- **Responsibility:** append-only audit ledger of every stock change.
- **Attributes:** `id`, `productId`, `delta`, `reason`, `referenceType`, `referenceId`, `note`, `actorId`, `createdAt`.
- **Reasons:** `initial_import`, `restock`, `reservation`, `reservation_release`, `sale`, `cancellation`, `refund_return`, `damage`, `adjustment`.
- **Relationships:** many-to-one InventoryItem; optional reference to Order/Payment/AdminUser.
- **Ownership:** Inventory.
- **Lifecycle:** immutable; corrections are new movements.

### 6.6 Customer

- **Responsibility:** the person or business buying.
- **Attributes:** `id`, `email`, `phone`, `fullName`, `passwordHash` (nullable for guest checkout), `status`, `createdAt`, `updatedAt`.
- **Relationships:** one-to-many Addresses, Orders, Carts.
- **Ownership:** Customers.
- **Lifecycle:** `active → disabled`; data-deletion requests handled per privacy policy (anonymization rather than destroying financial records).
- **Guest checkout:** an order may have no customer account; contact details are snapshotted on the order (UD-15).

### 6.7 Address

- **Responsibility:** saved delivery location.
- **Attributes:** `id`, `customerId`, `recipientName`, `phone`, `county`, `town`, `directions`, `isDefault`.
- **Relationships:** many-to-one Customer. Orders copy an address snapshot rather than referencing it.
- **Ownership:** Customers.
- **Lifecycle:** editable; deletion does not affect historical orders.

### 6.8 Cart

- **Responsibility:** a pre-checkout selection of items.
- **Attributes:** `id`, `customerId` (nullable), `guestToken`, `currency`, `status` (`active`, `converted`, `abandoned`), timestamps.
- **Relationships:** one-to-many CartItems; optional Customer.
- **Ownership:** Cart.
- **Lifecycle:** active → converted (on order) or abandoned. Expiry proposed after 30 days.
- **Note:** the current client-side cart in localStorage remains until server cart is implemented.

### 6.9 CartItem

- **Responsibility:** a product and quantity in a cart.
- **Attributes:** `cartId`, `productId`, `quantity`, `unitPriceMinorSnapshot`, `addedAt`.
- **Constraints:** unique `(cartId, productId)`; quantity ≥ 1; price snapshot is informational and revalidated at checkout.
- **Ownership:** Cart.

### 6.10 Order

- **Responsibility:** a commercial commitment.
- **Attributes:** `id`, `orderNumber`, `customerId` (nullable), contact snapshot, delivery address snapshot, `currency`, `subtotalMinor`, `deliveryFeeMinor`, `totalMinor`, `status`, `paymentStatus`, timestamps.
- **Relationships:** one-to-many OrderItems, Payments, Shipments; many-to-one DeliveryZone policy; optional Customer.
- **Ownership:** Orders.
- **Lifecycle:** see §7.
- **Immutability:** once placed, line items and totals are not edited; corrections use cancellation/refund/new order.

### 6.11 OrderItem

- **Responsibility:** an immutable line in an order.
- **Attributes:** `id`, `orderId`, `productId` (nullable logical reference), `productNameSnapshot`, `skuSnapshot`, `unitPriceMinor`, `quantity`, `lineTotalMinor`.
- **Ownership:** Orders.
- **Rule:** historical display never depends on the live catalogue.

### 6.12 Payment

- **Responsibility:** an attempt to pay an order through a provider.
- **Attributes:** `id`, `orderId`, `provider`, `providerReference`, `amountMinor`, `currency`, `status`, `idempotencyKey`, `createdAt`, `updatedAt`.
- **Relationships:** many-to-one Order; one-to-many PaymentEvents (raw callbacks).
- **Ownership:** Payments.
- **Lifecycle:** `pending → authorized → paid` or `failed`; `paid → refunded`/`partially_refunded`.
- **Rule:** provider callbacks are verified and idempotent.

### 6.13 Shipment

- **Responsibility:** physical delivery of an order.
- **Attributes:** `id`, `orderId`, `carrier`, `trackingReference`, `status`, `dispatchedAt`, `deliveredAt`.
- **Relationships:** many-to-one Order (one order may have multiple shipments in future).
- **Ownership:** Fulfillment.
- **Lifecycle:** `pending → dispatched → delivered` or `failed/returned`.

### 6.14 DeliveryZone

- **Responsibility:** where delivery is offered and at what price.
- **Attributes:** `id`, `county`, `feeMinor`, `freeThresholdMinor`, `active`, `estimatedDays`.
- **Relationships:** referenced by cart quotes and order pricing.
- **Ownership:** Fulfillment.
- **Lifecycle:** activated/deactivated by admin. Deactivation does not change existing orders.
- **Note:** current code hardcodes KES 300 / free above KES 2,000 and only three counties in the Cart dropdown (UD-10, UD-11).

### 6.15 AdminUser

- **Responsibility:** administrative identity.
- **Attributes:** `id`, `email`, `passwordHash`, `role`, `status`, `mfaEnabled`, timestamps.
- **Relationships:** one-to-many AuditLogs; roles govern permissions.
- **Ownership:** Administration.
- **Lifecycle:** invited → active → disabled; never self-registered publicly.
- Roles are a proposal pending UD-13.

### 6.16 AuditLog (supporting)

- **Responsibility:** trace privileged actions.
- **Attributes:** `id`, `actorType`, `actorId`, `action`, `entityType`, `entityId`, `before`, `after`, `ip`, `createdAt`.
- **Ownership:** Administration/platform.
- **Lifecycle:** append-only; retention policy required.

### 6.17 OutboxEvent (supporting)

- **Responsibility:** reliable event publication.
- **Attributes:** `id`, `aggregateType`, `aggregateId`, `eventType`, `payload`, `createdAt`, `processedAt`, `attempts`.
- **Ownership:** platform infrastructure.

## 7. Order Lifecycle (PROPOSED)

```mermaid
stateDiagram-v2
    [*] --> pending_payment : order placed
    pending_payment --> paid : payment confirmed
    pending_payment --> cancelled : timeout / customer cancel
    paid --> processing : admin accepts
    processing --> ready_for_dispatch : packed
    ready_for_dispatch --> out_for_delivery : dispatched
    out_for_delivery --> delivered : proof of delivery
    paid --> refunded : refund
    processing --> cancelled : exception
    delivered --> [*]
    cancelled --> [*]
    refunded --> [*]
```

Rules (proposed):

- Only `pending_payment → paid` may be triggered by a provider event, never by the client.
- Cancellation after payment requires a refund record.
- Every transition is recorded with actor, timestamp and reason.

## 8. Entity Justification and Deliberate Omissions

| Entity | Included? | Justification |
|---|---|---|
| WishlistItem (server) | **No, for now** | Wishlist is client-side; a server wishlist is only needed if account sync becomes a requirement |
| Warehouse / Location | **No** | One nursery is assumed; unverified |
| Supplier / PurchaseOrder | **No** | No procurement requirement documented |
| Coupon / Discount | **No** | No discount requirement documented |
| Review | **No, for now** | Ratings currently static; a review system is a future decision (UD-01) |
| Notification | **Minimal** | Outbox consumers may suffice; a table is optional |
| ProductVariant | **No, for now** | No evidence of multiple sellable configurations (UD-16) |

Adding any of these later is a schema change, not a redesign, because the core relationships are stable.

## 9. Ownership Summary

| Domain | Entities | Module |
|---|---|---|
| Catalogue | Category, Product, ProductImage, Tag, ClimateZone | Catalogue |
| Stock | InventoryItem, InventoryMovement | Inventory |
| Identity | Customer, Address, AdminUser | Customers / Administration |
| Selling | Cart, CartItem | Cart |
| Commitment | Order, OrderItem, OrderStatusHistory | Orders |
| Money | Payment, PaymentEvent | Payments |
| Logistics | DeliveryZone, Shipment | Fulfillment |
| Platform | AuditLog, OutboxEvent | Infrastructure |

## 10. Open Questions

- Guest checkout or mandatory accounts (UD-15)?
- M-Pesa only, or card/pay-on-delivery too (UD-12)?
- Which counties are served (UD-11)?
- Are backorders allowed (UD-05)?
- Are multiple selling units needed (UD-06)?
- Which admin roles are required (UD-13)?
- Should an order reference a product ID at all, or only snapshots? (Proposed: nullable reference for analytics + snapshots for display.)

## 11. Related Documents

- `PRODUCT_DOMAIN_MODEL.md`
- `BACKEND_ARCHITECTURE.md`
- `DATABASE_SCHEMA.md`
- `API_SPECIFICATION.md`
- `BUSINESS_RULES.md`
- `SECURITY_REQUIREMENTS.md`

## 12. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed business domain model. |
