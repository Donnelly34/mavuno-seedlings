# M1 Security and Trust Model

> **M1 corrective reconciliation (17 December 2026).**
>
> ## Callback persistence and evidence handling (M1-C08)
>
> | Stage | Contract |
> |---|---|
> | 1. Transport receipt | Endpoint reached; source IP and HTTPS recorded |
> | 2. First durable record | `payment_events` row inserted **before** interpretation: provider, received_at, source_ip, content type, raw payload (size-limited, e.g. 64 KB), payload_sha256, derived event_fingerprint, processing_status, payment_id nullable |
> | 3. Payload validation | JSON shape, required fields, bounded lengths; malformed rows are quarantined and alerted, never applied |
> | 4. Event identification | Fingerprint = SHA-256 over canonical fields (CheckoutRequestID, ResultCode, normalized ResultDesc, receipt, amount in cents, transaction date, normalized phone) plus provider. It is **not** a Safaricom-issued ID |
> | 5. Matching | By stored `CheckoutRequestID`; unknown IDs remain unmatched for manual review |
> | 6. Amount consistency | Parse the decimal exactly into cents; compare with the stored requested amount |
> | 7. Evidence acceptance | BD-26 policy A/B (see `M1_PAYMENT_STATE_MACHINE.md`) |
> | 8. State transition | Conditional update, idempotent, audited |
>
> Duplicate detection: unique `(provider, event_fingerprint)`. Same fingerprint with a different payload hash is an anomaly. Raw payloads are stored in a restricted table, never logged. Redact full phone, email, address, tokens, credentials and payload bodies from logs. **Retention proposal (owner/counsel to confirm):** raw provider payloads 90 days, then purge; extracted financial evidence retained with payment records per the approved retention policy; redacted logs 30–90 days. No unlimited raw-payload retention.
>
> ## Guest magic-link security contract (M1-C11)
>
> ```ts
> export interface GuestAccessService {
>   // Always resolves; the API response is generic (202) and reveals nothing.
>   requestAccess(email: string, orderNumber: string): Promise<void>;
>   // POST confirmation: atomically consumes the token and returns a scoped session.
>   confirmMagicLink(token: string): Promise<{ orderId: string; sessionToken: string; expiresAt: Date }>;
>   // Bearer access (proposed 30 days, hashed at rest, revocable, rotated on magic-link use).
>   verifyBearer(token: string): Promise<{ orderId: string } | null>;
>   revoke(tokenOrSessionId: string): Promise<void>;
> }
> ```
>
> - Token: 256-bit random, shown only in the emailed link; store SHA-256 hash.
> - Magic link: single-use, 15-minute expiry (proposed), `GET` renders a confirmation page with **no order data and no consumption** (email scanners prefetch); `POST` consumes atomically:
>   `UPDATE guest_tokens SET consumed_at = now() WHERE token_hash = $1 AND consumed_at IS NULL AND expires_at > now() RETURNING order_id`
> - Scope is one order; never administrative.
> - Rate limit by IP, email and order number; generic responses prevent enumeration.
> - Email plus order number is **not** authentication.
> - No authentication secret is returned by ordinary order-creation responses except the one-time bearer token/confirmation email, per the approved delivery design.
> - Lifetimes remain proposals (BD-18); privacy review BD-28.
>
> ## Acceptance policy evidence (M1-C03)
>
> Policy A and Policy B remain alternatives (see the state-machine document). Neither callback success nor STK Query success alone is cryptographic proof of payment; STK Query does not prove amount or receipt.

**Project:** Mavuno Seedlings
**Document:** `M1_SECURITY_AND_TRUST_MODEL.md`
**Phase:** M1
**Status:** DRAFT / PROPOSED
**Date:** 17 December 2026

## 1. Assets

- Money movement and settlement records.
- Order totals and line snapshots.
- M-Pesa credentials, passkey and OAuth tokens.
- Customer phone, email and delivery data.
- Guest order-access tokens.
- Administrative authority over reconciliation and refunds.

## 2. Actors and Trust Levels

| Actor | Trust |
|---|---|
| Customer browser | Untrusted input |
| Guest order page | Untrusted until token verified |
| Administrator | Authenticated + MFA (B2), least privilege |
| Daraja callback source | Untrusted payload; network origin constrained |
| Daraja API | Authenticated outbound provider |
| M-Pesa statement | Authoritative but manual |
| Internal worker | Trusted code, idempotent |

## 3. Trust Boundaries

```mermaid
flowchart LR
    B[Browser] -->|untrusted| API[API]
    SF[Safaricom gateway] -->|unsigned callback| CB[Callback endpoint]
    CB --> DB[(payment_events)]
    DB --> W[Worker]
    W -->|OAuth| DAR[Daraja API]
    DAR --> SF
    ADM[Admin] -->|session + MFA| API
    API --> DB
    W --> DB
```

## 4. The Five-Level Callback Trust Ladder

Do not collapse these into one boolean.

| Level | Question | Mechanism |
|---|---|---|
| 1. Arrived | Did a request reach the endpoint? | Network, TLS, source IP allowlist |
| 2. Valid | Is the payload well-formed? | Schema, size limit, required fields |
| 3. Matched | Does it reference a known attempt? | `CheckoutRequestID` against stored records |
| 4. Consistent | Are amount, phone and receipt internally plausible? | Exact decimal parsing; amount = requested; receipt unique |
| 5. Accepted | Is the evidence sufficient to treat as paid? | BD-26 policy, query, statement |

IP allowlisting proves only an origin constraint for level 1. It is not authentication. Daraja documents no callback signature.

## 5. Threat Model

| Threat | Preconditions | Impact | Control | Residual |
|---|---|---|---|---|
| Forged callback | Attacker can POST | False paid order | IP allowlist + stored ID + amount + query + policy | Medium: no cryptographic auth |
| Replayed callback | Duplicate delivery | Double credit | Unique event fingerprint; idempotent transitions | Low |
| Amount manipulation | Callback amount differs | Underpayment | Exact compare; manual review | Low |
| Incorrect receipt | Duplicate receipt across payments | Double settlement | Unique provider receipt; review | Low |
| Unmatched transaction | Unknown CheckoutRequestID | Lost payment | Persist unmatched; alert; manual | Medium |
| Lost initiation response | Timeout | Duplicate prompt/charge | `unknown` state; no blind retry; reference reconciliation | Medium |
| Callback flooding | Abuse of public endpoint | DoS/log noise | Size limit, rate limit at edge, fast persist | Low |
| Guest token theft | Leak via logs/URL | Privacy breach | Hash at rest; no logs; rotation; rate limit | Medium |
| Session theft | XSS | Account takeover | HttpOnly cookie, CSP, rotation | Low-Medium |
| CSRF | Cookie auth | Unauthorized action | CSRF token, SameSite | Low |
| Secret leakage | Misconfiguration | Full payment compromise | Server-only env, secret manager, redaction | Low |
| Admin abuse | Compromised admin | Refund/price manipulation | RBAC, MFA, audit, two-person refunds later | Medium |
| DB outage | Infrastructure | Lost callback processing | Event persisted or reconciliation | Medium |
| Provider outage | Daraja down | Pending payments | Bounded retry, escalation | Medium |
| Price manipulation | Client-supplied amount | Wrong charge | Server order total only | Low |
| Reservation race | Concurrency | Oversell | Row locks + reservation model | Medium until tested |

## 6. Secrets

| Secret | Storage | Rules |
|---|---|---|
| Consumer key/secret | Server env/secret manager | Never frontend or Git |
| Shortcode/passkey | Server env/secret manager | Rotate via provider |
| OAuth token | In-memory cache | Never logged or persisted in plaintext |
| Callback secret (if any) | Server env | Defence in depth only |
| DB credentials | Server env/secret manager | Least privilege |

No M-Pesa PIN is ever collected or stored. The customer enters it only in Safaricom's prompt.

## 7. Transaction Verification

| Mechanism | Proves | Does not prove |
|---|---|---|
| Callback | Provider-reported outcome | Authenticity or settlement |
| STK Query | Outcome by CheckoutRequestID | Amount, receipt, phone |
| Transaction Status | Provider record by receipt/conversation ID | Independent settlement |
| M-Pesa statement | Settlement | Order attribution without reconciliation |

## 8. Idempotency

- Unique order idempotency key and payment idempotency key.
- Unique callback event fingerprint.
- Conditional state updates (`WHERE status = expected`).
- One active payment attempt per order.
- Provider-side idempotency where supported; otherwise accept at-least-once and log duplicates.

## 9. Abuse Prevention

- Per-IP/account rate limits on initiation (STK prompts cost the customer attention and can be abused).
- Callback endpoint size limits and fast acknowledgement.
- Guest lookup rate limits and generic errors.
- No enumeration of orders/payments.
- One prompt per phone handled as a provider condition.
- Admin actions rate-limited and audited.

## 10. Guest Access

- High-entropy token, hashed at rest, shown once.
- Email magic link as recovery, single-use, short-lived, confirm-then-consume.
- Email + order number is never sufficient.
- Minimal disclosure; no internal notes or provider payloads.
- Token revocation and expiry.
- No token in logs, analytics or referrers.

## 11. Privacy

Data collected: contact details, delivery address, order content, payment references and masked phone. Minimize, restrict access by role, encrypt in transit and at rest, define retention (financial records may outlive account deletion), and require Kenyan legal review before launch. No compliance is claimed.

## 12. Audit

Record: payment attempt creation, initiation, provider response summary, callback receipt, state transitions, query attempts, manual resolutions, refunds, reservation commit/release. Include actor, timestamps, before/after, and request IDs. Never include credentials or full personal data.

## 13. Residual Risks

- Unsigned callback evidence.
- Unknown initiation response.
- Provider documentation gaps.
- Reservation concurrency untested until a real DB suite exists.
- Admin trust until MFA/RBAC are implemented (B2).

## 14. Verification Mapping (proposed)

ASVS 5.0.0 and OWASP API Security Top 10 2023 categories map to: authentication (B2), session management, access control, input validation, error handling/logging, data protection, and business-flow abuse (STK spam, duplicate attempts). No assessment has been performed.
