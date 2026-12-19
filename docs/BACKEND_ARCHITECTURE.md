# Backend Architecture

> **Current status (17 December 2026): DRAFT.** Historical design content below is superseded where it conflicts with the following governing position. Authoritative registers: `BACKEND_CORRECTION_NOTICE.md`, `DECISION_TO_CODE_TRACEABILITY.md`, `B0_IMPLEMENTATION_CHANGELOG.md`, `B1_IMPLEMENTATION_CHANGELOG.md`.
>
> **Current governing position**
> - The modular monolith is implemented under `backend/` using Fastify 5, TypeScript, Drizzle ORM and `pg` against PostgreSQL.
> - Catalogue owns product identity, classification, media, publication and verification state. Pricing and Inventory are separate future modules and own price and stock.
> - The hybrid cart is an owner-approved direction (anonymous browser cart, authenticated server cart). The merge policy is unresolved.
> - Administrative authorization is deny-all until B2. No administrator roles are implemented.
> - A separate worker deployment is not required for the first release; background design is proposed only.
> - Audit logging is a platform concern, not owned by Administration.

**Project:** Mavuno Seedlings
**Document:** `BACKEND_ARCHITECTURE.md`
**Phase:** Phase 2 (design) → Phase 4 (implementation)
**Status:** DRAFT (PROPOSED architecture; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To propose the architecture of the Mavuno Seedlings backend: its principles, boundaries, logical modules, data ownership, integrations, deployment and operational concerns.

The backend **does not exist**. Nothing in this document describes implemented software. Node.js and PostgreSQL appear as *candidates* only.

## 2. Scope

Covers the server-side system required to move the storefront from local catalogue data to persistent, transactional commerce. Authentication and security details are in `SECURITY_REQUIREMENTS.md`; entities in `DOMAIN_MODEL.md`; tables in `DATABASE_SCHEMA.md`; endpoints in `API_SPECIFICATION.md`.

## 3. Current State (evidence)

- Frontend-only React/Vite application; no server code, ORM, HTTP client or API layer in `src/` (verified).
- Catalogue is a local JavaScript module with 53 products.
- Cart and wishlist live in localStorage by product ID.
- Checkout is a four-step UI with no payment integration and no order persistence.
- No authentication, no customer accounts, no admin interface, no tests.

## 4. Architectural Principles (PROPOSED)

1. **Modular monolith first.** One deployable service with explicit module boundaries; split only when a proven scaling or organizational need exists.
2. **One source of truth.** Prices, stock, delivery fees and order totals are computed server-side.
3. **Stable product identity.** Legacy product IDs remain valid forever.
4. **Data ownership.** Each module owns its tables; other modules query through interfaces, not foreign tables.
5. **Transactions at business boundaries.** Checkout, stock reservation and payment confirmation are atomic or compensated.
6. **Idempotency for money.** Payment callbacks and order creation must be safely repeatable.
7. **Boring technology.** Small dependency surface, managed infrastructure, no premature microservices.
8. **Evidence before expansion.** Each release is stabilised before the next.
9. **Security by default.** Least privilege, validated input, no secrets in the frontend.
10. **Reversible decisions.** Prefer choices that can be changed without a rewrite.

## 5. Architecture Style: Modular Monolith

**Status: PROPOSED (ADR-001), not accepted.**

```
                ┌──────────────────────────────────────────────┐
   Browser ───► │  React SPA (existing, Vite)                    │
                └───────────────┬──────────────────────────────┘
                                │ HTTPS / JSON (REST, proposed)
                ┌───────────────▼──────────────────────────────┐
                │  API application (Node.js candidate)          │
                │  ┌───────────┐ ┌───────────┐ ┌────────────┐  │
                │  │ Catalogue │ │ Inventory │ │  Pricing   │  │
                │  └───────────┘ └───────────┘ └────────────┘  │
                │  ┌───────────┐ ┌───────────┐ ┌────────────┐  │
                │  │ Customers │ │   Cart    │ │   Orders   │  │
                │  └───────────┘ └───────────┘ └────────────┘  │
                │  ┌───────────┐ ┌───────────┐ ┌────────────┐  │
                │  │ Payments  │ │Fulfillment│ │   Admin    │  │
                │  └───────────┘ └───────────┘ └────────────┘  │
                │  ┌───────────┐ ┌───────────┐                 │
                │  │Notifications│ │ Analytics│ (read-only)   │
                │  └───────────┘ └───────────┘                 │
                └───────────────┬──────────────────────────────┘
                                │
                ┌───────────────▼──────────────────────────────┐
                │  PostgreSQL (candidate) + object storage       │
                └──────────────────────────────────────────────┘
        External: M-Pesa Daraja, card processor, SMS/email, image CDN
```

Why a modular monolith is a reasonable starting point:

- One team, one deployment, low operational cost.
- Transactional consistency is simple across modules (one database).
- Module boundaries preserve the option to extract services later.
- The expected initial traffic does not justify distributed systems.

What would justify splitting later: independent scaling needs, separate teams, or a module with radically different availability requirements (for example payments). No evidence of these exists today.

## 6. Application Boundaries

| Responsibility | Frontend (current) | Backend (proposed) |
|---|---|---|
| Product browsing/filtering UI | Yes | Serves catalogue + filter metadata |
| Filter/sort computation | Currently client-side | May remain client-side for 53 products; server-side when the catalogue grows |
| Search | Client substring match | Optional server search later |
| Cart state | localStorage | Server cart (or guest cart) for orders |
| Cart/wishlist persistence | localStorage | Customer-scoped persistence when accounts exist |
| Prices | Read from catalogue | Authoritative pricing |
| Stock | Display only | Authoritative availability and reservations |
| Order creation | None (UI only) | Yes |
| Payment | None | Yes (provider integration) |
| Delivery fee | Hardcoded client constants | Server quote from delivery zones |
| Authentication | None | Customers/admins |
| Admin operations | None | Protected API/interface |
| Notifications | None | SMS/email |
| Analytics | None | Event capture |

**Rule:** the client may display and pre-validate, but it may never be the authority for price, stock, totals, delivery fees or order status.

## 7. Logical Modules

Each module has a public interface, owns its data, and can be omitted from the first release.

| Module | Responsibilities | Owns | First production release? |
|---|---|---|---|
| **Catalogue** | Products, categories, media, tags, climate zones, public read API | `category`, `product`, `product_image`, `tag`, `climate_zone`, `product_tag`, `product_climate_zone` | **Yes (must)** |
| **Inventory** | On-hand stock, reservations, movements, low-stock signals | `inventory_item`, `inventory_movement` | **Yes (must)** |
| **Pricing** | Price of record, currency, future price lists | `price` (or `product.price_minor` initially) | **Yes, minimal** (no price-list engine yet) |
| **Customers** | Customer identity, addresses, profile | `customer`, `address`, `customer_session` | **Yes** (guest checkout allowed; accounts optional) |
| **Cart** | Server cart for checkout, guest tokens, line items | `cart`, `cart_item` | **Should** (a server cart is needed before order creation) |
| **Orders** | Order creation, numbering, snapshots, lifecycle | `order`, `order_item`, `order_status_history` | **Yes (must)** |
| **Payments** | Payment attempts, provider callbacks, reconciliation | `payment`, `payment_event` | **Yes (must)** |
| **Fulfillment** | Delivery zones, quotes, shipments, tracking | `delivery_zone`, `shipment` | **Yes, basic** |
| **Administration** | Admin identity, roles, product/stock/order management, audit | `admin_user`, `admin_session`, `audit_log` | **Yes, minimal** |
| **Notifications** | Order confirmation, payment status, dispatch messages | `notification` (or outbox consumers) | **Should** (at least email) |
| **Analytics** | Read-only events and reporting | Read models only | **Later** |

### 7.1 Module responsibilities and boundaries

- **Catalogue** never knows about orders or carts. It exposes `getProduct`, `listProducts`, `getCategory`.
- **Inventory** is the only module allowed to change stock. It exposes `reserve`, `release`, `commit`, `adjust`.
- **Pricing** is the only module allowed to decide a sellable price. Catalogue stores the current price as an attribute in the first release, but reads go through Pricing.
- **Cart** validates line items against Catalogue and Pricing; it does not reserve stock.
- **Orders** orchestrates: validate cart → price → reserve stock → create order → request payment.
- **Payments** owns provider interaction and emits `PaymentConfirmed` / `PaymentFailed`.
- **Fulfillment** owns delivery pricing and shipment status; it consumes paid orders.
- **Administration** is a façade over other modules with authorization; it never writes their tables directly.
- **Notifications** consumes domain events; it never blocks the checkout transaction.
- **Analytics** only reads.

## 8. Module Communication

| Mechanism | Use | Rules |
|---|---|---|
| In-process function calls | Synchronous queries and commands | Through a module's public interface only |
| Domain events | Side effects: notifications, analytics, audit | Published via a transactional outbox |
| Database transactions | Consistency within one request | Never span two module-owned aggregate writes without a saga/compensation strategy |
| Outbox worker | Reliable event delivery | At-least-once; consumers must be idempotent |

Proposed events: `OrderPlaced`, `PaymentInitiated`, `PaymentConfirmed`, `PaymentFailed`, `StockReserved`, `StockReleased`, `OrderCancelled`, `OrderRefunded`, `ShipmentDispatched`.

**No direct cross-module table access.** Foreign keys may exist for referential integrity, but query ownership stays with the owning module.

## 9. Data Ownership Matrix

| Data | Owner | Readers |
|---|---|---|
| Category, Product, ProductImage, Tag, ClimateZone | Catalogue | Cart, Orders (snapshots), Admin, Analytics |
| InventoryItem, InventoryMovement | Inventory | Orders, Admin, Catalogue (availability projection) |
| Price, Currency | Pricing | Catalogue projection, Cart, Orders |
| Customer, Address | Customers | Orders (snapshot), Admin |
| Cart, CartItem | Cart | Orders |
| Order, OrderItem, OrderStatusHistory | Orders | Payments, Fulfillment, Admin, Notifications |
| Payment, PaymentEvent | Payments | Orders, Admin, Finance |
| DeliveryZone, Shipment | Fulfillment | Cart (quote), Orders, Admin |
| AdminUser, AdminSession, AuditLog | Administration | Everything via authorization |
| Notification | Notifications | Admin |

## 10. External Integrations (candidates, none approved)

| Integration | Purpose | Options | Status |
|---|---|---|---|
| M-Pesa | Primary Kenyan payment | Safaricom Daraja (STK Push, C2B callback) | PROPOSED (UD-12) |
| Card processor | International/card payments | Provider undecided | PROPOSED (UD-12) |
| SMS | Order updates | Kenyan SMS gateway undecided | PROPOSED |
| Email | Receipts/notifications | Transactional email provider undecided | PROPOSED |
| Object storage / CDN | Product images | S3-compatible provider undecided | PROPOSED |
| Error tracking | Observability | Sentry or equivalent | PROPOSED |
| Maps/geocoding | Delivery coverage | Not required initially (county-level zones) | LATER |

Integrations sit behind adapters so providers can change. No credentials ever reach the browser.

## 11. Scalability Considerations

- Stateless API instances behind a load balancer; sessions in the database or signed cookies.
- Connection pooling (e.g. PgBouncer) if instance count grows.
- Catalogue reads cached (in-process LRU initially) with explicit invalidation on admin writes.
- Images served from object storage/CDN, not the API.
- Read replicas and server-side search only after measured need.
- Background jobs (outbox, notifications) in the same deployable initially, with a worker process separation option.
- No microservices, message broker or Kubernetes in the first release.

## 12. Deployment Considerations (proposed)

| Environment | Purpose |
|---|---|
| Local | Developer machine, Docker/Postgres or local install |
| Staging | Production-like verification with payment sandbox |
| Production | Real customers |

Proposed production topology:

- One managed PostgreSQL instance with automated backups.
- One containerised API service (or a managed Node host).
- Static frontend hosted on a CDN/static host.
- Secrets in the hosting platform's secret manager.
- CI pipeline: install → lint (if added) → tests → build → migrate → deploy.

No provider is selected. Deployment choices depend on budget and owner preference.

## 13. Observability

| Concern | Proposal |
|---|---|
| Structured logs | JSON logs with request ID, user/order ID (no PII or payment secrets) |
| Health | `/health/live`, `/health/ready` |
| Metrics | Request rate/latency/error rate; order created; payment success/failure; stock conflicts |
| Tracing | Optional OpenTelemetry later |
| Error tracking | Sentry or equivalent |
| Audit | Admin actions recorded in `audit_log` |
| Alerts | Payment webhook failures, 5xx rate, low stock, backup failure |

## 14. Backup and Recovery

| Concern | Proposal |
|---|---|
| Backup | Daily full backup + continuous WAL archiving (point-in-time recovery) |
| Retention | 30 days proposed |
| Encryption | At rest and in transit |
| Offsite | Separate provider/region |
| Restore testing | Quarterly restore drill into staging |
| RPO / RTO | Proposed targets (e.g. 15 minutes / 4 hours) require owner approval |
| Secrets/backup access | Restricted to administrators with MFA |

## 15. Risks

| ID | Risk | Impact |
|---|---|---|
| AR-1 | Building the backend on unverified catalogue data | Legitimizes wrong prices/stock |
| AR-2 | Payment integration without idempotency | Double charges |
| AR-3 | No test suite in the frontend | Regression during integration |
| AR-4 | Scope creep into microservices or premature features | Delay and complexity |
| AR-5 | Unresolved delivery coverage | Orders that cannot be fulfilled |
| AR-6 | Admin roles undefined | Security gaps |
| AR-7 | Single-instance database without backups | Data loss |

## 16. Open Questions

- UD-04, UD-05, UD-06, UD-10, UD-11, UD-12, UD-13, UD-15.
- Which deployment provider and budget?
- Is card payment required at launch or M-Pesa only?
- Do customers need accounts at launch?

## 17. Related Documents

- `DOMAIN_MODEL.md`
- `DATABASE_SCHEMA.md`
- `API_SPECIFICATION.md`
- `BUSINESS_RULES.md`
- `SECURITY_REQUIREMENTS.md`
- `BACKEND_IMPLEMENTATION_PLAN.md`
- `BACKEND_AGENT_HANDOFF.md`
- `ARCHITECTURE_DECISION_RECORD.md` (ADR-001, ADR-002, ADR-003)

## 18. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed backend architecture. |
