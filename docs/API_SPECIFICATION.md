# API Specification

> **Current status (17 December 2026): DRAFT.** Most endpoints below are proposals; only the Catalogue endpoints are implemented.
>
> **Current governing position**
> - Browser actors use server-managed HTTP-only cookie sessions (owner-approved direction). `Authorization: Bearer` examples below are superseded and must not be read as the planned customer/admin mechanism.
> - Provider callbacks are not authenticated by a signature; IP allowlisting is an origin constraint only.
> - Delivery quotes are computed by the server from product lines, never from a client-supplied subtotal or fee.
> - Public exact-stock visibility is undecided; summary availability is the default proposal.
> - Guest order retrieval remains unresolved.
> - Errors follow RFC 9457 `application/problem+json`.
> - Implemented: `GET /api/v1/products`, `GET /api/v1/products/:id`, `GET /api/v1/categories`, and deny-all admin Catalogue routes. Everything else is proposed.

**Project:** Mavuno Seedlings
**Document:** `API_SPECIFICATION.md`
**Phase:** Phase 2 (design) → Phase 4 (implementation)
**Status:** DRAFT (PROPOSED API; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To define a proposed REST API for the Mavuno backend: conventions, resources, request/response shapes, validation errors, authentication, authorization, pagination, filtering, sorting, rate limiting and idempotency.

**No endpoint described here exists today.** The current frontend uses local data and localStorage only.

## 2. Scope

Public storefront API, customer account/cart/order/payment endpoints, delivery quoting, admin endpoints and provider webhooks. It does not define internal module interfaces or the database schema.

## 3. Current State (evidence)

- No HTTP client, API layer or server code exists in `src/`.
- Cart/wishlist are localStorage-backed by product ID.
- Checkout is UI-only with a client-generated random order number.
- Delivery fee is hardcoded (KES 300 / free above KES 2,000).

## 4. Conventions

| Topic | Proposal |
|---|---|
| Base URL | `https://api.<domain>/api/v1` |
| Format | JSON, UTF-8, `Content-Type: application/json` |
| Field naming | `camelCase` (JSON), database uses `snake_case` |
| Resource IDs | Strings. Products/categories use legacy stable IDs (`av-001`, `avocados`); other entities UUIDs. |
| Money | `{ "amountMinor": 15000, "currency": "KES" }`; minor units pending ADR-009. Current KES 150 would be `15000`. |
| Timestamps | ISO 8601 UTC (`2026-12-15T09:30:00Z`) |
| Nulls | Explicit `null`; absent optional fields may be omitted |
| Envelope | `{ "data": ... }` for single resources; `{ "data": [...], "meta": {...} }` for collections |
| Errors | `{ "error": { "code", "message", "details?", "requestId" } }` |
| Versioning | Path version (`/api/v1`). Additive changes are non-breaking; breaking changes require `/v2` and a deprecation period. |
| Deprecation | `Deprecation` and `Sunset` response headers |
| Request ID | `X-Request-Id` echoed in responses and logs |

## 5. HTTP Methods and Status Codes

| Method | Use | Idempotent? |
|---|---|---|
| GET | Read | Yes |
| POST | Create / command | No (idempotency key required for money operations) |
| PATCH | Partial update | Yes by intent |
| PUT | Full replacement (rare) | Yes |
| DELETE | Remove/archive | Yes |

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created (includes `Location` header) |
| 204 | No content |
| 400 | Malformed request |
| 401 | Missing/invalid authentication |
| 403 | Authenticated but not permitted |
| 404 | Resource not found |
| 409 | Conflict (duplicate SKU, idempotency mismatch, invalid state transition) |
| 422 | Validation error |
| 429 | Rate limited (`Retry-After`) |
| 500 | Unexpected server error |
| 502/503 | Upstream/payment provider or maintenance |

## 6. Error Codes

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 422 | One or more fields invalid |
| `BAD_REQUEST` | 400 | Malformed JSON/parameters |
| `UNAUTHORIZED` | 401 | Not authenticated |
| `FORBIDDEN` | 403 | Insufficient role/ownership |
| `NOT_FOUND` | 404 | Unknown resource |
| `CONFLICT` | 409 | Duplicate or invalid state |
| `IDEMPOTENCY_CONFLICT` | 409 | Same key, different payload |
| `OUT_OF_STOCK` | 409 | Requested quantity unavailable |
| `RATE_LIMITED` | 429 | Too many requests |
| `PAYMENT_FAILED` | 402 | Provider declined |
| `INTERNAL_ERROR` | 500 | Unexpected failure |

Example validation error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      { "field": "items[0].quantity", "code": "QUANTITY_INVALID", "message": "Quantity must be at least 1." }
    ],
    "requestId": "req_01HX7..."
  }
}
```

## 7. Authentication (PROPOSED, mechanism open)

- **Customers:** optional accounts; guest checkout allowed unless the owner decides otherwise (UD-15). Authentication mechanism is ADR-008 (secure httpOnly cookie session vs short-lived access token + refresh).
- **Administrators:** mandatory authentication, MFA, short session lifetime.
- Public catalogue and delivery-zone reads require no authentication.
- Cart access requires either the guest token or the authenticated customer.
- **Authorization:** role-based (see `SECURITY_REQUIREMENTS.md`); ownership checks for customer resources (a customer may only read their own orders).

Header (bearer-token option):

```http
Authorization: Bearer <token>
```

## 8. Pagination

Request: `?page=1&pageSize=20` (default 20, maximum 100).

Response meta:

```json
{
  "data": [],
  "meta": { "page": 1, "pageSize": 20, "total": 53, "totalPages": 3 }
}
```

Cursor pagination may replace this for orders later.

## 9. Filtering and Sorting

`GET /products` query parameters (mirroring the existing frontend filters):

| Parameter | Example | Behaviour |
|---|---|---|
| `category` | `avocados` | Exact category ID |
| `minPrice` | `10000` | Minor units, inclusive |
| `maxPrice` | `250000` | Minor units, inclusive |
| `zones` | `Highland,Coast` | Comma-separated; product matches any |
| `tags` | `grafted,bestseller` | Comma-separated; product matches any |
| `inStock` | `true` | Available quantity > 0 |
| `q` | `avocado` | Case-insensitive name/botanical/description search |
| `sort` | `featured` | `featured` \| `priceAsc` \| `priceDesc` \| `rating` \| `name` |
| `page`, `pageSize` | | Pagination |

Unknown parameters are rejected with `400 BAD_REQUEST` (strict) or ignored (lenient) — strict is proposed.

## 10. Rate Limiting (PROPOSED)

| Scope | Limit |
|---|---|
| Anonymous reads | 60 requests/minute/IP |
| Authenticated | 300 requests/minute/token |
| Login/register | 5 attempts/15 minutes/IP+account |
| Payment initiation | 10/hour/order |
| Admin writes | 120/minute/admin |
| Webhooks | Provider-verified; not IP-rate-limited but idempotent |

Exceeded → `429` with `Retry-After`.

## 11. Idempotency

- `Idempotency-Key` header required on `POST /orders` and payment initiation.
- Server stores key + request hash + response for 24 hours.
- Same key + same payload → replay stored response.
- Same key + different payload → `409 IDEMPOTENCY_CONFLICT`.
- Provider webhooks are idempotent via unique provider event IDs.

## 12. Caching

| Resource | Header proposal |
|---|---|
| Catalogue GETs | `Cache-Control: public, max-age=60, stale-while-revalidate=300`, `ETag` |
| Categories/zones | `max-age=300` |
| Cart/orders/payments | `Cache-Control: no-store` |

## 13. Endpoint Catalogue (PROPOSED)

### 13.1 Public

| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET | `/health` | Liveness/readiness | None |
| GET | `/categories` | List categories | None |
| GET | `/products` | List/filter/sort products | None |
| GET | `/products/{id}` | Product detail | None |
| GET | `/products/{id}/availability` | Available stock summary | None |
| GET | `/delivery/zones` | Active delivery counties | None |
| POST | `/delivery/quote` | Fee for county + subtotal | None |

### 13.2 Customer

| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/auth/register` | Create account | None |
| POST | `/auth/login` | Log in | None |
| POST | `/auth/logout` | Log out | Customer |
| POST | `/auth/refresh` | Refresh session | Refresh token/cookie |
| GET | `/customers/me` | Profile | Customer |
| PATCH | `/customers/me` | Update profile | Customer |
| GET/POST | `/customers/me/addresses` | List/create addresses | Customer |
| PATCH/DELETE | `/customers/me/addresses/{id}` | Update/delete address | Customer |
| POST | `/carts` | Create guest/customer cart | None / optional |
| GET | `/carts/{id}` | Get cart | Guest token / Customer |
| POST | `/carts/{id}/items` | Add item | Same |
| PATCH | `/carts/{id}/items/{productId}` | Change quantity | Same |
| DELETE | `/carts/{id}/items/{productId}` | Remove item | Same |
| POST | `/orders` | Place order from cart | Optional customer |
| GET | `/orders` | List my orders | Customer |
| GET | `/orders/{id}` | Order detail | Customer (owner) |
| POST | `/orders/{id}/cancel` | Cancel if allowed | Customer (owner) |
| POST | `/orders/{id}/payments` | Initiate payment | Customer/guest |
| GET | `/payments/{id}` | Payment status | Same |
| GET | `/orders/{id}/shipment` | Tracking | Customer |

### 13.3 Administration

| Method | Path | Purpose | Role (proposed) |
|---|---|---|---|
| POST/PATCH | `/admin/products`, `/admin/products/{id}` | Manage products | catalogue_manager |
| POST/DELETE | `/admin/products/{id}/images` | Manage media | catalogue_manager |
| PATCH | `/admin/products/{id}/status` | Draft/active/archive | catalogue_manager |
| POST | `/admin/inventory/{productId}/adjustments` | Stock adjustment | inventory_manager |
| GET | `/admin/inventory` | Stock list/low stock | inventory_manager |
| GET | `/admin/orders` | Order queue | order_manager |
| PATCH | `/admin/orders/{id}/status` | Advance/cancel order | order_manager |
| GET/POST/PATCH | `/admin/delivery/zones` | Manage delivery zones | admin |
| GET/POST/PATCH | `/admin/customers` | Customer support | support |
| GET/POST/PATCH | `/admin/users` | Admin accounts/roles | super_admin |
| GET | `/admin/audit-log` | Audit trail | admin |

### 13.4 Webhooks

| Method | Path | Purpose |
|---|---|---|
| POST | `/webhooks/mpesa/callback` | M-Pesa result/timeout |
| POST | `/webhooks/mpesa/validation` | Optional C2B validation |
| POST | `/webhooks/card` | Card processor events |

Webhooks are verified by signature/shared secret (and provider IP allowlist where supported), return quickly, and process asynchronously.

## 14. Representative Examples

### 14.1 GET /products

```http
GET /api/v1/products?category=avocados&inStock=true&sort=priceAsc&page=1&pageSize=20
```

```json
{
  "data": [
    {
      "id": "av-001",
      "sku": null,
      "slug": "hass-avocado-av-001",
      "name": "Hass Avocado",
      "category": { "id": "avocados", "label": "Avocados" },
      "botanicalName": "Persea americana 'Hass'",
      "description": "The world's most popular avocado...",
      "growingGuide": "Thrives at 1,200–2,400m...",
      "heightAtDelivery": { "minCm": 30, "maxCm": 50, "note": null, "display": "30–50cm" },
      "climateZones": ["Highland", "Sub-Highland"],
      "tags": ["bestseller", "grafted", "high-yield"],
      "images": [
        { "url": "https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?w=600", "altText": "Hass avocado", "isPrimary": true }
      ],
      "price": { "amountMinor": 15000, "currency": "KES" },
      "stock": { "onHand": 48, "reserved": 0, "available": 48 },
      "status": "active",
      "rating": 4.8,
      "reviewCount": 124
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 2, "totalPages": 1 }
}
```

> The frontend will need an adapter from this canonical shape to the legacy shape (`category` string, `price` number, `image` string). See `PRODUCT_MIGRATION_PLAN.md`.

### 14.2 GET /products/{id}

```http
GET /api/v1/products/av-001
```

```json
{ "data": { "id": "av-001", "name": "Hass Avocado" } }
```

Unknown ID:

```json
{ "error": { "code": "NOT_FOUND", "message": "Product not found.", "requestId": "req_01HX7..." } }
```

### 14.3 POST /carts

```http
POST /api/v1/carts
Content-Type: application/json

{ "currency": "KES" }
```

```json
201 Created
{ "data": { "id": "c3f0...", "guestToken": "gt_...", "status": "active", "items": [] } }
```

The guest token must be returned once and stored by the client; it authorizes cart access.

### 14.4 POST /carts/{id}/items

```http
POST /api/v1/carts/c3f0.../items
X-Guest-Token: gt_...

{ "productId": "av-001", "quantity": 2 }
```

```json
201 Created
{
  "data": {
    "cartId": "c3f0...",
    "items": [
      { "productId": "av-001", "quantity": 2, "unitPrice": { "amountMinor": 15000, "currency": "KES" } }
    ]
  }
}
```

Out-of-stock response (if enforcement is approved):

```json
409 Conflict
{ "error": { "code": "OUT_OF_STOCK", "message": "Only 1 unit is available.", "details": [{ "productId": "av-001", "requested": 2, "available": 1 }] } }
```

### 14.5 POST /orders

```http
POST /api/v1/orders
Idempotency-Key: 4f1c2b9e-...
Content-Type: application/json

{
  "cartId": "c3f0...",
  "contact": { "name": "Grace W.", "email": "grace@example.com", "phone": "+254712345678" },
  "delivery": { "county": "Kiambu", "town": "Limuru", "directions": "Near the market" },
  "paymentMethod": "mpesa"
}
```

```json
201 Created
{
  "data": {
    "id": "e8b1...",
    "orderNumber": "MV-2026-000123",
    "status": "pending_payment",
    "paymentStatus": "pending",
    "subtotal": { "amountMinor": 30000, "currency": "KES" },
    "deliveryFee": { "amountMinor": 30000, "currency": "KES" },
    "total": { "amountMinor": 60000, "currency": "KES" }
  }
}
```

Prices, fees and totals are computed server-side. Any client-sent price is ignored or rejected.

### 14.6 POST /orders/{id}/payments (M-Pesa STK push)

```http
POST /api/v1/orders/e8b1.../payments
Idempotency-Key: 9b2e...

{ "provider": "mpesa", "phone": "+254712345678" }
```

```json
201 Created
{ "data": { "id": "p_...", "status": "pending", "provider": "mpesa", "amount": { "amountMinor": 60000, "currency": "KES" } } }
```

### 14.7 POST /webhooks/mpesa/callback

```http
POST /api/v1/webhooks/mpesa/callback
X-Provider-Signature: ...

{ "Body": { "stkCallback": { "MerchantRequestID": "...", "CheckoutRequestID": "...", "ResultCode": 0, "ResultDesc": "The service request is processed successfully." } } }
```

Response: `200 { "ResultCode": 0, "ResultDesc": "Accepted" }` after persisting the event. The order/payment state is updated by a verified, idempotent worker.

### 14.8 POST /delivery/quote

```http
POST /api/v1/delivery/quote

{ "county": "Kiambu", "subtotal": { "amountMinor": 30000, "currency": "KES" } }
```

```json
{ "data": { "county": "Kiambu", "fee": { "amountMinor": 30000, "currency": "KES" }, "freeThreshold": { "amountMinor": 200000, "currency": "KES" }, "serviceable": true } }
```

```json
{ "data": { "county": "Marsabit", "serviceable": false } }
```

### 14.9 Admin inventory adjustment

```http
POST /api/v1/admin/inventory/av-001/adjustments
Authorization: Bearer <admin>

{ "delta": -2, "reason": "damage", "note": "Two seedlings broken in transit" }
```

```json
200 OK
{ "data": { "productId": "av-001", "onHand": 46, "reserved": 0, "available": 46 } }
```

## 15. Frontend Compatibility Notes

| Current frontend behaviour | API implication |
|---|---|
| `product.category` string comparisons | API returns an object; adapter must expose the string |
| `product.price` number arithmetic | API returns Money; adapter must convert |
| `product.image` string | API returns an image array; adapter selects the primary |
| `product.stock` number | API returns a stock object; adapter exposes `available` or `onHand` |
| localStorage cart entries `{productId, quantity}` | Server cart uses the same product IDs |
| Delivery fee constants | Replace with `/delivery/quote` |
| Client order number | Replace with server `orderNumber` |

## 16. Open Questions

- Authentication mechanism (ADR-008).
- Guest checkout allowed (UD-15).
- Payment providers (UD-12).
- Delivery coverage and fees (UD-10, UD-11).
- Whether stock is enforced at cart, checkout, or only at order placement (UD-04).
- API field naming: canonical nested vs legacy flat (a compatibility decision to be recorded).
- Whether search moves server-side before the catalogue grows.

## 17. Related Documents

- `BACKEND_ARCHITECTURE.md`
- `DOMAIN_MODEL.md`
- `DATABASE_SCHEMA.md`
- `BUSINESS_RULES.md`
- `SECURITY_REQUIREMENTS.md`
- `PRODUCT_VALIDATION_RULES.md`
- `PRODUCT_MIGRATION_PLAN.md`

## 18. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed REST API specification. |
