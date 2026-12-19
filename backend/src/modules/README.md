# Backend Modules

Implemented modules: **Catalogue** (B1) and **Identity** (owner administrator
authentication and sessions; the first part of B2). The remaining planned
modules are:

| Module | Milestone | Owns |
|---|---|---|
| Catalogue | B1 | Category, Product, ProductImage, Tag, ClimateZone |
| Identity | B2 | Customer, Address, Session, AdminUser |
| Inventory | B3 | InventoryItem, InventoryMovement, Reservation, Stocktake |
| Orders | B4 | Order, OrderItem, StatusHistory, Idempotency, NumberCounter |
| Payments | B5 | Payment, PaymentEvent, ReconciliationAttempt, provider adapters |

Each module follows:

```
modules/<module>/
  domain/          entities, value objects, invariants (no HTTP, no DB)
  application/     use cases and ports
  infrastructure/  PostgreSQL repositories, provider adapters
  http/            routes, schemas, controllers
  index.ts         the ONLY cross-module public interface
```

Rules:

- No module imports another module's infrastructure or tables.
- Admin orchestrates through public interfaces and never writes another
  module's data directly.
- Notifications consume domain events; no module imports Notifications.
- Cross-module effects use the outbox, not nested transactions.
- Unresolved business policies live in `src/shared/policies/`, not in routes.

Add a module only when its milestone is authorized.
