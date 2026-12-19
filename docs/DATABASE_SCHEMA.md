# Database Schema

> **Current status (17 December 2026): DRAFT.** The SQL below is illustrative design, not executed migrations.
>
> **Current governing position**
> - The only implemented schema is the Catalogue in `backend/drizzle/0000`–`0002` (9 tables plus a deferred publication-integrity trigger). See `backend/src/modules/catalogue/infrastructure/schema.ts`.
> - Catalogue has **no price or stock columns**. Legacy price, stock, rating and review count exist only in `legacy_catalogue_snapshots`.
> - A database CHECK enforces `published ⇒ verified`; a deferred constraint trigger enforces `published ⇒ exactly one primary image`.
> - `orders.cart_id` is deferred pending the domain-model decision. No orders, payments, carts or inventory tables are implemented.
> - Payment event identity is a derived fingerprint, not a provider-issued ID. The `verifying` state is not persisted.
> - Table creation order and foreign-key delete rules must follow the corrected designs, not the illustrative order below.

**Project:** Mavuno Seedlings
**Document:** `DATABASE_SCHEMA.md`
**Phase:** Phase 2 (design) → Phase 4 (implementation)
**Status:** DRAFT (PROPOSED schema; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To propose a relational schema for the Mavuno backend, covering catalogue, inventory, customers, carts, orders, payments, fulfillment and administration.

**This is a design document.** It contains illustrative SQL only. No migration files are created, and no database has been modified.

## 2. Scope

Relational schema proposal. Domain concepts are defined in `DOMAIN_MODEL.md`; API shapes in `API_SPECIFICATION.md`.

## 3. Database Choice

**PostgreSQL is a candidate, not an approved decision (ADR-002).**

Why it is suitable:

- Strong relational integrity (foreign keys, check constraints, unique indexes) for orders and payments.
- ACID transactions with row-level locking for stock reservation.
- `jsonb` for provider payloads, audit records and outbox events without abusing it for core data.
- Good indexing options (partial, expression, GIN/trigram for search).
- Mature managed hosting, backup and point-in-time recovery.
- Free and widely supported.

Alternatives considered elsewhere in the ADR register: MySQL/MariaDB, SQLite (development only), document stores (weak fit for money and order integrity).

## 4. Conventions (PROPOSED)

| Convention | Rule |
|---|---|
| Naming | `snake_case`; plural table names (`orders`, `order_items`) to avoid the reserved word `order` |
| Primary keys | Product/category/zone/tag: `text` legacy-stable IDs. Everything else: `uuid` (v7 or `gen_random_uuid()`). |
| Timestamps | `timestamptz`, stored UTC, default `now()`, `updated_at` maintained by the application |
| Money | `bigint amount_minor` + `char(3) currency`; never floating point |
| Booleans | `NOT NULL DEFAULT` |
| Enums | PostgreSQL enums for stable small sets, or text + `CHECK` (enums are harder to alter) |
| Soft deletion | `status` columns for products/customers; no soft delete for orders (immutable history) |
| Auditing | `created_at`, `updated_at` on mutable tables; `audit_log` for privileged actions |
| JSON | Only for provider payloads, audit diffs, outbox events |

## 5. Types

```sql
-- Illustrative only
CREATE TYPE product_status   AS ENUM ('draft', 'active', 'archived');
CREATE TYPE order_status     AS ENUM (
  'pending_payment', 'paid', 'processing', 'ready_for_dispatch',
  'out_for_delivery', 'delivered', 'cancelled', 'refunded'
);
CREATE TYPE payment_status   AS ENUM (
  'pending', 'authorized', 'paid', 'failed', 'refunded', 'partially_refunded'
);
CREATE TYPE inventory_reason AS ENUM (
  'initial_import', 'restock', 'reservation', 'reservation_release',
  'sale', 'cancellation', 'refund_return', 'damage', 'adjustment'
);
CREATE TYPE shipment_status  AS ENUM ('pending', 'dispatched', 'delivered', 'failed', 'returned');
CREATE TYPE admin_role       AS ENUM ('support', 'catalogue_manager', 'inventory_manager', 'order_manager', 'finance', 'admin', 'super_admin');
```

The admin role set is a proposal pending **UD-13**.

## 6. Tables

### 6.1 Catalogue

```sql
CREATE TABLE categories (
  id          text PRIMARY KEY,
  label       text NOT NULL,
  emoji       text,
  color_hex   text CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order  integer NOT NULL DEFAULT 0,
  description text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id               text PRIMARY KEY,              -- legacy ID, immutable
  sku              text,
  slug             text NOT NULL,
  name             text NOT NULL,
  category_id      text NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  botanical_name   text NOT NULL,
  description      text NOT NULL,
  growing_guide    text,
  height_min_cm    integer CHECK (height_min_cm >= 0),
  height_max_cm    integer,
  height_note      text,
  height_display   text,                          -- preserved legacy string
  status           product_status NOT NULL DEFAULT 'draft',
  price_minor      bigint NOT NULL CHECK (price_minor >= 0),
  currency         char(3) NOT NULL DEFAULT 'KES',
  rating_average   numeric(3,2) CHECK (rating_average BETWEEN 0 AND 5),
  rating_count     integer NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
  sort_order       integer NOT NULL DEFAULT 0,    -- preserves legacy array order
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  archived_at      timestamptz,
  CHECK (height_max_cm IS NULL OR height_min_cm IS NULL OR height_max_cm >= height_min_cm),
  CHECK (height_max_cm IS NULL OR height_max_cm >= 0)
);

CREATE UNIQUE INDEX products_sku_unique ON products (upper(sku)) WHERE sku IS NOT NULL;
CREATE UNIQUE INDEX products_slug_unique ON products (slug);
CREATE INDEX products_category_idx ON products (category_id);
CREATE INDEX products_status_idx ON products (status);
CREATE INDEX products_name_trgm_idx ON products USING gin (name gin_trgm_ops); -- requires pg_trgm
```

Notes:

- `price_minor`/`currency` are owned logically by the Pricing module. A full price-list table is deferred; a `product_price_history` audit table is proposed in §6.7.
- `rating_average`/`rating_count` are cached aggregates, explicitly unverified until a review system exists.
- `sort_order` preserves the current array order used by the default "featured" sort.

```sql
CREATE TABLE product_images (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        text NOT NULL CHECK (url ~ '^https://'),
  alt_text   text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  width      integer,
  height     integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX product_images_one_primary
  ON product_images (product_id) WHERE is_primary;
CREATE UNIQUE INDEX product_images_unique_url_per_product
  ON product_images (product_id, url);

CREATE TABLE climate_zones (
  code text PRIMARY KEY,
  label text NOT NULL,
  altitude_hint jsonb            -- NULL until defined; see UD register
);

CREATE TABLE tags (
  id   text PRIMARY KEY,
  label text NOT NULL
);

CREATE TABLE product_climate_zones (
  product_id text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  zone_code  text NOT NULL REFERENCES climate_zones(code) ON DELETE RESTRICT,
  PRIMARY KEY (product_id, zone_code)
);

CREATE TABLE product_tags (
  product_id text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag_id     text NOT NULL REFERENCES tags(id) ON DELETE RESTRICT,
  sort_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, tag_id)
);

CREATE INDEX product_tags_tag_idx ON product_tags (tag_id);
```

Tag order matters because `ProductCard` displays the first two tags.

### 6.2 Inventory

```sql
CREATE TABLE inventory_items (
  product_id        text PRIMARY KEY REFERENCES products(id) ON DELETE RESTRICT,
  on_hand           integer NOT NULL DEFAULT 0 CHECK (on_hand >= 0),
  reserved          integer NOT NULL DEFAULT 0 CHECK (reserved >= 0),
  reorder_level     integer NOT NULL DEFAULT 0 CHECK (reorder_level >= 0),
  backorder_allowed boolean NOT NULL DEFAULT false,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (backorder_allowed OR reserved <= on_hand)
);

CREATE TABLE inventory_movements (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id     text NOT NULL REFERENCES inventory_items(product_id) ON DELETE RESTRICT,
  delta          integer NOT NULL CHECK (delta <> 0),
  reason         inventory_reason NOT NULL,
  reference_type text,
  reference_id   uuid,
  note           text,
  actor_id       uuid,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX inventory_movements_product_time_idx
  ON inventory_movements (product_id, created_at DESC);
CREATE INDEX inventory_items_low_stock_idx
  ON inventory_items ((on_hand - reserved)) WHERE on_hand - reserved <= reorder_level;
```

`inventory_items` is the balance; `inventory_movements` is the ledger. The application updates both inside one transaction with `SELECT ... FOR UPDATE` on the item row. A database trigger to enforce the sum-of-movements invariant is optional and deferred.

### 6.3 Customers and administration

```sql
CREATE TABLE customers (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL,
  phone         text,
  full_name     text NOT NULL,
  password_hash text,                       -- NULL for guest-only records
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX customers_email_unique ON customers (lower(email));
CREATE UNIQUE INDEX customers_phone_unique ON customers (phone) WHERE phone IS NOT NULL;

CREATE TABLE addresses (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  recipient_name text NOT NULL,
  phone         text NOT NULL,
  county        text NOT NULL,
  town          text NOT NULL,
  directions    text,
  is_default    boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX addresses_one_default ON addresses (customer_id) WHERE is_default;

CREATE TABLE admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL,
  password_hash text NOT NULL,
  role          admin_role NOT NULL,
  status        text NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'disabled')),
  mfa_enabled   boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX admin_users_email_unique ON admin_users (lower(email));
```

Session tables (or signed-cookie sessions) depend on ADR-008 and are not fixed here.

### 6.4 Cart

```sql
CREATE TABLE carts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  guest_token text,
  currency    char(3) NOT NULL DEFAULT 'KES',
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'converted', 'abandoned')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (customer_id IS NOT NULL OR guest_token IS NOT NULL)
);
CREATE UNIQUE INDEX carts_guest_token_unique ON carts (guest_token) WHERE guest_token IS NOT NULL;

CREATE TABLE cart_items (
  cart_id             uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id          text NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity            integer NOT NULL CHECK (quantity >= 1),
  unit_price_minor_snapshot bigint NOT NULL CHECK (unit_price_minor_snapshot >= 0),
  added_at            timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cart_id, product_id)
);
```

### 6.5 Orders

```sql
CREATE TABLE orders (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number        text NOT NULL,
  customer_id         uuid REFERENCES customers(id) ON DELETE SET NULL,
  contact_name        text NOT NULL,
  contact_email       text NOT NULL,
  contact_phone       text NOT NULL,
  delivery_county     text NOT NULL,
  delivery_town       text NOT NULL,
  delivery_directions text,
  currency            char(3) NOT NULL DEFAULT 'KES',
  subtotal_minor      bigint NOT NULL CHECK (subtotal_minor >= 0),
  delivery_fee_minor  bigint NOT NULL CHECK (delivery_fee_minor >= 0),
  total_minor         bigint NOT NULL CHECK (total_minor >= 0),
  status              order_status NOT NULL DEFAULT 'pending_payment',
  payment_status      payment_status NOT NULL DEFAULT 'pending',
  placed_at           timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (subtotal_minor + delivery_fee_minor = total_minor)
);
CREATE UNIQUE INDEX orders_number_unique ON orders (order_number);
CREATE INDEX orders_customer_time_idx ON orders (customer_id, placed_at DESC);
CREATE INDEX orders_status_time_idx ON orders (status, placed_at DESC);

CREATE TABLE order_items (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id       uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id     text REFERENCES products(id) ON DELETE SET NULL,
  name_snapshot  text NOT NULL,
  sku_snapshot   text,
  image_url_snapshot text,
  unit_price_minor bigint NOT NULL CHECK (unit_price_minor >= 0),
  quantity       integer NOT NULL CHECK (quantity >= 1),
  line_total_minor bigint NOT NULL CHECK (line_total_minor >= 0),
  CHECK (line_total_minor = unit_price_minor * quantity)
);
CREATE INDEX order_items_order_idx ON order_items (order_id);

CREATE TABLE order_status_history (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status order_status,
  to_status   order_status NOT NULL,
  reason      text,
  actor_type  text NOT NULL CHECK (actor_type IN ('customer', 'admin', 'system', 'payment_provider')),
  actor_id    uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);
```

Order numbers must come from a server-side sequence (e.g. `MV-YYYY-000123`), never `Math.random()` in the browser.

### 6.6 Payments

```sql
CREATE TABLE payments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id           uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  provider           text NOT NULL,
  provider_reference text,
  amount_minor       bigint NOT NULL CHECK (amount_minor > 0),
  currency           char(3) NOT NULL DEFAULT 'KES',
  status             payment_status NOT NULL DEFAULT 'pending',
  idempotency_key    text NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX payments_idempotency_unique ON payments (idempotency_key);
CREATE INDEX payments_order_idx ON payments (order_id);
CREATE UNIQUE INDEX payments_provider_ref_unique
  ON payments (provider, provider_reference) WHERE provider_reference IS NOT NULL;

CREATE TABLE payment_events (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id       uuid REFERENCES payments(id) ON DELETE SET NULL,
  provider         text NOT NULL,
  provider_event_id text NOT NULL,
  event_type       text NOT NULL,
  payload          jsonb NOT NULL,
  processed_at     timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX payment_events_provider_unique
  ON payment_events (provider, provider_event_id);
```

The unique provider-event index is the idempotency mechanism for webhooks.

### 6.7 Delivery, shipments and platform

```sql
CREATE TABLE delivery_zones (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  county               text NOT NULL,
  fee_minor            bigint NOT NULL CHECK (fee_minor >= 0),
  free_threshold_minor bigint CHECK (free_threshold_minor >= 0),
  estimated_days       integer CHECK (estimated_days >= 0),
  active               boolean NOT NULL DEFAULT true,
  updated_at           timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX delivery_zones_county_unique ON delivery_zones (lower(county));

CREATE TABLE shipments (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  carrier           text,
  tracking_reference text,
  status            shipment_status NOT NULL DEFAULT 'pending',
  dispatched_at     timestamptz,
  delivered_at      timestamptz
);

CREATE TABLE product_price_history (
  id           bigserial PRIMARY KEY,
  product_id   text NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  old_price_minor bigint,
  new_price_minor bigint NOT NULL,
  currency     char(3) NOT NULL,
  changed_by   uuid,
  changed_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_type  text NOT NULL,
  actor_id    uuid,
  action      text NOT NULL,
  entity_type text NOT NULL,
  entity_id   text,
  before      jsonb,
  after       jsonb,
  ip          inet,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_entity_idx ON audit_log (entity_type, entity_id, created_at DESC);
CREATE INDEX audit_log_actor_idx ON audit_log (actor_id, created_at DESC);

CREATE TABLE outbox_events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate_type text NOT NULL,
  aggregate_id  text NOT NULL,
  event_type    text NOT NULL,
  payload       jsonb NOT NULL,
  attempts      integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  processed_at  timestamptz
);
CREATE INDEX outbox_unprocessed_idx ON outbox_events (created_at) WHERE processed_at IS NULL;
```

## 7. Relationships Summary

| Parent | Child | Cardinality | On delete |
|---|---|---|---|
| categories | products | 1:N | RESTRICT |
| products | product_images | 1:N | CASCADE |
| products | product_tags | 1:N | CASCADE |
| tags | product_tags | 1:N | RESTRICT |
| products | inventory_items | 1:1 | RESTRICT |
| inventory_items | inventory_movements | 1:N | RESTRICT |
| customers | addresses | 1:N | CASCADE |
| customers | carts | 1:N | SET NULL |
| carts | cart_items | 1:N | CASCADE |
| products | cart_items | 1:N | RESTRICT |
| customers | orders | 1:N | SET NULL |
| orders | order_items | 1:N | CASCADE |
| orders | payments | 1:N | RESTRICT |
| orders | shipments | 1:N | RESTRICT |
| products | order_items | 1:N | SET NULL |
| admin_users | audit_log (actor) | 1:N | SET NULL |

## 8. Indexes and Constraints Summary

- Unique: product `sku` (case-insensitive, partial), product `slug`, order number, payment idempotency key, provider event, customer email/phone, delivery county, one primary image per product, one default address per customer.
- Foreign keys with deliberate `ON DELETE` behaviour: `RESTRICT` for financial references, `SET NULL` for historical snapshots, `CASCADE` for owned children only.
- Check constraints enforce non-negative money/stock, line totals, order totals, height ranges, and reservation ≤ on-hand unless backorders are allowed.
- Search indexes (`pg_trgm`) are optional until server-side search is needed.

## 9. Normalization Decisions

| Decision | Rationale |
|---|---|
| Categories normalized | One label, no repetition, easy rename |
| Tags and climate zones as junction tables | Many-to-many, filter integrity |
| Images separate table | Galleries, primary-image constraint, future CDN metadata |
| Product keeps cached rating aggregates | Avoids a join for display; documented as temporary denormalization |
| Order items store snapshots | Orders must remain correct if products change or are archived |
| Legacy fields (`category` string, `image` URL, whole-KES price) are **not** stored | Produced by the compatibility projection from canonical data |
| `jsonb` limited to provider payloads, audit diffs, outbox | Avoids an untyped schema |
| One inventory row per product | Single location assumed; variants deferred |

## 10. Transaction Requirements

| Operation | Transaction contents | Isolation |
|---|---|---|
| Place order | Lock inventory rows (ordered by `product_id`) → validate availability → insert order + items → insert reservation movements → insert payment → insert outbox → commit | `READ COMMITTED` with row locks (or `SERIALIZABLE` if retries are implemented) |
| Confirm payment | Verify provider event → insert `payment_events` (unique) → update payment → update order status → outbox → commit | `READ COMMITTED`; idempotent by unique event |
| Cancel/refund | Update payment/order → release or return stock movements → outbox → commit | One transaction |
| Admin stock adjustment | Lock item → insert movement → update balance → audit log → commit | One transaction |
| Convert cart | Validate cart version → create order → mark cart converted → commit | Cart row locked |

Every money-touching operation must be safe to retry.

## 11. Data Integrity Rules

1. `orders.total_minor = subtotal_minor + delivery_fee_minor`.
2. `order_items.line_total_minor = unit_price_minor * quantity`.
3. No negative `on_hand`, `reserved`, prices or amounts.
4. Reserved cannot exceed on-hand unless backorders are allowed.
5. A payment's amount must equal the order total (or an explicit partial-payment design).
6. A product referenced by an order cannot be hard-deleted.
7. One primary image, one default address, one active price per product.
8. Every stock change has a movement row.
9. Provider events are stored once.
10. Timestamps are UTC.

## 12. Migration Considerations

- The first migration imports the 53 products, 10 categories, 6 climate zones and 79 tags from `src/data/products.js` via a one-off, idempotent script.
- Product IDs are inserted verbatim. The script must abort if a duplicate or a missing category is encountered.
- Post-import checks: 53 products, 10 categories, 6 zones, 79 tags, 48 distinct image URLs (5 duplicates reported as warnings).
- No destructive changes to historical tables; use expand/contract migrations.
- Schema changes are versioned and reviewed; no manual production edits.
- Real customer data must never be loaded into development environments.
- **No migrations are created by this documentation assignment.**

## 13. Open Questions

- PostgreSQL approval (ADR-002).
- Minor vs major currency units (ADR-009).
- Sessions vs JWT (ADR-008).
- Whether inventory is a separate aggregate at launch.
- Whether `pg_trgm` search is needed before the catalogue grows.
- Retention policy for audit logs and payment events.
- Whether guest carts are stored server-side or remain client-side until checkout.

## 14. Related Documents

- `DOMAIN_MODEL.md`
- `PRODUCT_DOMAIN_MODEL.md`
- `BACKEND_ARCHITECTURE.md`
- `API_SPECIFICATION.md`
- `SECURITY_REQUIREMENTS.md`
- `BUSINESS_RULES.md`
- `ARCHITECTURE_DECISION_RECORD.md`

## 15. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed relational schema (PostgreSQL candidate). |
