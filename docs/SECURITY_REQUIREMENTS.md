# Security Requirements

> **Current status (17 December 2026): DRAFT.** The following governs where it conflicts with the text below.
>
> **Current governing position**
> - Password policy is aligned with NIST SP 800-63B-4: minimum 15 characters for a password used alone, minimum 8 only when combined with MFA, at least 64 accepted, breached-password blocklist, no composition rules and no forced rotation. The earlier 12-character minimum is superseded.
> - Daraja STK callbacks are **unsigned**. IP allowlisting constrains network origin and is **not** payment authentication. STK Query confirms the prompt outcome but does not return the amount, receipt or phone; independent amount/settlement evidence comes from the M-Pesa statement.
> - Server-managed HTTP-only cookie sessions are an owner-approved direction; implementation belongs to B2.
> - Administrative MFA is a proposed first-release requirement.
> - Administrator roles remain undecided; the implemented boundary is deny-all.
> - Kenyan legal/privacy review remains outstanding. No compliance is claimed.

**Project:** Mavuno Seedlings
**Document:** `SECURITY_REQUIREMENTS.md`
**Phase:** Phase 4 (backend) → Phase 7 (reliability)
**Status:** DRAFT (PROPOSED requirements; not approved)
**Date:** 15 December 2026
**Owner:** Project owner (approval required)

---

## 1. Purpose

To define the security requirements for the Mavuno storefront and backend before implementation. These are proposals, not implemented controls.

## 2. Scope

Authentication, authorization, administrative access, password and session handling, input validation, API and payment security, data protection, secrets, logging, rate limiting, backups and dependency management.

**Legal note:** This document is not legal advice and does not establish compliance with any law or standard. Kenya's Data Protection Act (2019), payment-provider rules and consumer-protection requirements need review by a qualified professional before launch.

## 3. Current State (evidence)

- No authentication, accounts or admin interface exist.
- No backend or API exists.
- The app stores cart, wishlist and theme preferences in localStorage.
- No secrets are committed; `.gitignore` excludes `.env`, `.env.local` and `.env.*.local`.
- The checkout collects contact/delivery input into uncontrolled fields and performs no validation.

## 4. Assets and Trust Boundaries

| Asset | Sensitivity |
|---|---|
| Customer names, emails, phones, delivery addresses | Personal data |
| Passwords and sessions | Credentials |
| Payment references and M-Pesa phone numbers | Financial/personal |
| Product prices, stock, order totals | Business-critical |
| Admin accounts and audit logs | High |
| Provider API keys | Secret |

Trust rules:

- The **browser is untrusted**. Every value from the client (price, stock, totals, role, order status) is treated as hostile.
- **localStorage is untrusted.** Cart contents can be edited by the user; the server revalidates at checkout.
- **Provider callbacks are untrusted until verified** (signature, shared secret, reconciliation).
- The **database and server environment are trusted** but not assumed infallible.

## 5. Threat Summary

| Threat | Example | Primary mitigation |
|---|---|---|
| Price tampering | Client submits KES 1 instead of 150 | Server-side pricing |
| Stock manipulation | Client orders 10,000 units | Server-side reservation |
| Payment forgery | Fake "paid" callback | Verified/idempotent provider events |
| Account takeover | Credential stuffing | Rate limits, MFA for admins, breach-aware passwords |
| Card theft | Skimming | Hosted payment fields; never handle PAN |
| Injection | SQLi via search | Parameterized queries |
| XSS | Stored HTML in product description | Output encoding, sanitization, CSP |
| Secret leakage | Keys in the Vite bundle | Server-only secrets, no `VITE_` secrets |
| PII breach | Logs containing phone/email | Redaction, least privilege |
| Denial of service | Brute-force checkout | Rate limiting |
| Supply chain | Malicious dependency | Lockfile, audit, review |

## 6. Authentication

| ID | Requirement | Status |
|---|---|---|
| SEC-01 | Customer authentication is optional for guest checkout unless UD-15 decides otherwise | PROPOSED |
| SEC-02 | Admin authentication is mandatory and separate from customer identity | PROPOSED |
| SEC-03 | Admin accounts require MFA (TOTP or hardware key) | PROPOSED |
| SEC-04 | Public admin registration does not exist; admins are provisioned by a super admin | PROPOSED |
| SEC-05 | Email verification is required before account-dependent actions | PROPOSED |
| SEC-06 | Login returns a generic error (no account enumeration) | PROPOSED |
| SEC-07 | Authentication mechanism (cookie session vs access/refresh tokens) is ADR-008 — not decided | UNRESOLVED |

## 7. Authorization and Administrative Access

| ID | Requirement | Status |
|---|---|---|
| SEC-08 | Role-based access control on every admin endpoint (deny by default) | PROPOSED |
| SEC-09 | Customers can access only their own orders, addresses and carts (ownership checks) | PROPOSED |
| SEC-10 | Roles: `support`, `catalogue_manager`, `inventory_manager`, `order_manager`, `finance`, `admin`, `super_admin` (set pending UD-13) | PROPOSED |
| SEC-11 | Least privilege: admin UI actions map to explicit permissions, not a single "isAdmin" flag | PROPOSED |
| SEC-12 | All privileged actions are written to an audit log | PROPOSED |
| SEC-13 | Admin sessions have shorter lifetimes and re-authentication for sensitive actions (role change, refund) | PROPOSED |

## 8. Password Handling

| ID | Requirement | Status |
|---|---|---|
| SEC-14 | Hash passwords with Argon2id (memory ≥ 19 MiB, iterations ≥ 2, parallelism 1) or a current recommended equivalent | PROPOSED |
| SEC-15 | Minimum length 12 characters; deny known-breached passwords (k-anonymity check) | PROPOSED |
| SEC-16 | Never log, email or store plaintext passwords | PROPOSED |
| SEC-17 | Password reset tokens are single-use, short-lived and hashed at rest | PROPOSED |

## 9. Session Management

| ID | Requirement | Status |
|---|---|---|
| SEC-18 | Cookies (if used) are `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict` where possible) | PROPOSED |
| SEC-19 | Session IDs are rotated at login and privilege change | PROPOSED |
| SEC-20 | Customer sessions expire after inactivity (e.g. 30 days with "remember me"); admin sessions after 30 minutes | PROPOSED |
| SEC-21 | Server-side revocation on logout/disable | PROPOSED |
| SEC-22 | CSRF protection if cookie authentication is used | PROPOSED |

## 10. Input Validation

| ID | Requirement | Status |
|---|---|---|
| SEC-23 | Validate on the server with a shared schema (see `PRODUCT_VALIDATION_RULES.md`) | PROPOSED |
| SEC-24 | Reject unknown fields and enforce length/type limits | PROPOSED |
| SEC-25 | Use parameterized queries or a query builder; never string-concatenate SQL | PROPOSED |
| SEC-26 | Sanitize and encode all user-generated text; no `dangerouslySetInnerHTML` with untrusted content | PROPOSED |
| SEC-27 | Validate file uploads by content, size and re-encoding (images only) | PROPOSED |
| SEC-28 | Validate and normalize phone numbers and emails | PROPOSED |

## 11. API Security

| ID | Requirement | Status |
|---|---|---|
| SEC-29 | HTTPS only; HSTS in production | PROPOSED |
| SEC-30 | CORS allowlist of the known frontend origins; no wildcard with credentials | PROPOSED |
| SEC-31 | Content-Security-Policy, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, frame ancestors denied | PROPOSED |
| SEC-32 | Generic error messages to clients; details only in server logs | PROPOSED |
| SEC-33 | Request size limits and timeouts | PROPOSED |
| SEC-34 | Versioned API with no sensitive data in URLs | PROPOSED |
| SEC-35 | Webhooks verified by signature/shared secret and replayed idempotently | PROPOSED |

## 12. Data Protection and Privacy

Kenyan context (to be legally reviewed):

- The Data Protection Act, 2019 governs processing of personal data in Kenya, with the Office of the Data Protection Commissioner as regulator.
- Controllers/processors may have registration obligations.
- Data subjects have rights (access, correction, deletion, objection), and personal data must be collected for specified purposes, minimized, secured and retained only as long as necessary.

| ID | Requirement | Status |
|---|---|---|
| SEC-36 | Publish a privacy policy describing what is collected and why | PROPOSED |
| SEC-37 | Collect only data needed to fulfil orders (name, contact, delivery address) | PROPOSED |
| SEC-38 | Encrypt personal data in transit and at rest | PROPOSED |
| SEC-39 | Define retention: orders retained for statutory/accounting periods; marketing data deleted on request | PROPOSED |
| SEC-40 | Support data-subject requests (access, correction, deletion where applicable) | PROPOSED |
| SEC-41 | No sale of customer data; no third-party marketing without consent | PROPOSED |
| SEC-42 | Legal review of Data Protection Act obligations before launch | **REQUIRED** |

## 13. Payment Security

| ID | Requirement | Status |
|---|---|---|
| SEC-43 | Never store card numbers, CVV or full magnetic data | PROPOSED |
| SEC-44 | Use hosted payment fields/redirect so card data never touches Mavuno servers (PCI DSS SAQ A scope) | PROPOSED |
| SEC-45 | M-Pesa Daraja credentials stay server-side; STK push initiated only by the server | PROPOSED |
| SEC-46 | Verify callback authenticity (signature/secret, provider reconciliation query) | PROPOSED |
| SEC-47 | Payment amounts are server-derived from the order, never from the client | PROPOSED |
| SEC-48 | Idempotency keys and unique provider event IDs prevent double charges | PROPOSED |
| SEC-49 | Payment logs redact phone numbers, tokens and payload secrets | PROPOSED |
| SEC-50 | Refunds require an authorized admin and are audited | PROPOSED |

**PCI DSS note:** Using a hosted payment page can keep Mavuno in SAQ A scope, but scope must be confirmed with the chosen provider. This document does not assert compliance.

## 14. Secrets Management and Environment Variables

| ID | Requirement | Status |
|---|---|---|
| SEC-51 | Secrets are provided via environment variables or a secret manager, never committed | PROPOSED |
| SEC-52 | No secret is ever prefixed `VITE_` — Vite inlines such variables into the browser bundle | PROPOSED |
| SEC-53 | `.env*` files remain git-ignored (confirmed in `.gitignore`) and are excluded from backups of the repo | CONFIRMED/required |
| SEC-54 | Separate secrets per environment; rotate on exposure | PROPOSED |
| SEC-55 | The frontend receives no credentials, only public configuration | PROPOSED |

Expected server-side variables (names only, no values):

```
DATABASE_URL
SESSION_SECRET / JWT_PRIVATE_KEY
MPESA_ENVIRONMENT, MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET,
MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_CALLBACK_URL, MPESA_CALLBACK_SECRET
CARD_PROVIDER_PUBLIC_KEY, CARD_PROVIDER_SECRET_KEY, CARD_PROVIDER_WEBHOOK_SECRET
SMS_PROVIDER_API_KEY
EMAIL_PROVIDER_API_KEY
S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY
SENTRY_DSN (server)
FRONTEND_ORIGIN
```

## 15. Logging and Monitoring

| ID | Requirement | Status |
|---|---|---|
| SEC-56 | Logs never contain passwords, tokens, card data, full phone numbers or full addresses | PROPOSED |
| SEC-57 | Every request has a request ID correlated across logs | PROPOSED |
| SEC-58 | Security events (failed logins, privilege changes, refunds, webhook failures) are logged and alerted | PROPOSED |
| SEC-59 | Audit logs are append-only and retained per policy | PROPOSED |
| SEC-60 | Error tracking does not capture sensitive request bodies | PROPOSED |

## 16. Rate Limiting and Abuse Prevention

| ID | Requirement | Status |
|---|---|---|
| SEC-61 | Rate limits per `API_SPECIFICATION.md` §10 | PROPOSED |
| SEC-62 | Progressive delays/lockout on repeated login failures | PROPOSED |
| SEC-63 | CAPTCHA or equivalent only if abuse is observed (privacy trade-off) | PROPOSED |
| SEC-64 | Payment initiation limited per order and per account/IP | PROPOSED |
| SEC-65 | Webhook endpoints are verified and idempotent rather than rate-limited | PROPOSED |

## 17. Backup Security

| ID | Requirement | Status |
|---|---|---|
| SEC-66 | Backups encrypted at rest and in transit | PROPOSED |
| SEC-67 | Backup access restricted and audited | PROPOSED |
| SEC-68 | Restore tested regularly | PROPOSED |
| SEC-69 | No production personal data in development/staging without anonymization | PROPOSED |

## 18. Dependency and Supply-Chain Management

| ID | Requirement | Status |
|---|---|---|
| SEC-70 | Commit lockfiles (`package-lock.json` exists) | CONFIRMED |
| SEC-71 | Run `npm audit` / dependency scanning in CI | PROPOSED |
| SEC-72 | Review new dependencies for necessity and maintenance | PROPOSED |
| SEC-73 | Pin major versions and update deliberately | PROPOSED |
| SEC-74 | Verify package provenance before adding packages | PROPOSED |

## 19. Frontend-Specific Requirements

| ID | Requirement | Status |
|---|---|---|
| SEC-75 | Never trust client-side totals; re-price on the server | PROPOSED |
| SEC-76 | Do not render unsanitized product HTML | PROPOSED |
| SEC-77 | Do not store personal or payment data in localStorage | PROPOSED |
| SEC-78 | Treat stored cart/wishlist data as untrusted input on rehydration (already normalized defensively) | CONFIRMED |
| SEC-79 | External links (social placeholders) use `rel="noopener noreferrer"` when opened in new tabs | PROPOSED |

## 20. Security Testing and Acceptance

Before launch:

- Authentication/authorization tests (horizontal and vertical privilege escalation).
- Payment webhook forgery and replay tests.
- Price/stock tampering tests.
- Input fuzzing on product/order endpoints.
- Dependency and secret scanning.
- Backup restore drill.
- Penetration test (external) or structured review.
- Privacy policy and legal review.

### 20.1 Legal and Professional Review Requirements

The project has not obtained legal or professional review. Nothing in this documentation asserts compliance with any law, regulation or standard.

| Area | Potential framework or authority | Why it matters | Required reviewer | Status |
|---|---|---|---|---|
| Data protection | Kenya Data Protection Act, 2019; Office of the Data Protection Commissioner | Customer names, phones, addresses and payment references; consent, retention, data-subject rights, possible controller registration and cross-border transfer | Kenyan privacy counsel | **NOT REVIEWED** |
| Consumer protection | Kenyan consumer-protection law (e.g. Consumer Protection Act, 2012 — applicability to be confirmed) | Pricing accuracy, refunds, delivery promises, marketing claims, warranties | Kenyan commercial counsel | **NOT REVIEWED** |
| Payment processing | Payment-provider agreements; PCI DSS; Central Bank of Kenya payment rules as applicable | M-Pesa/card terms, chargebacks, refunds, receipts, data handling | Payment provider + counsel | **NOT REVIEWED** |
| Tax | Kenya Revenue Authority (VAT, income tax, e-invoicing requirements as applicable) | Whether prices include VAT, receipts, invoices, record retention | Kenyan accountant / tax adviser | **NOT REVIEWED** |
| Agricultural and horticultural claims | KEPHIS and/or a qualified agronomist (applicability to be confirmed) | Botanical names, grafting/propagation claims, climate claims, plant-health statements | Agronomist / regulatory adviser | **NOT REVIEWED** |
| Product imagery and marketing permissions | Copyright, model/property releases, testimonial authorization | Unsplash licences, owner photos, named testimonials, statistics | Project owner + counsel | **NOT REVIEWED** |

Until each review is complete:

- Do not publish claims of certification, compliance or organic/quality status.
- Keep marketing and medical/nutritional claims conservative or remove them.
- Do not treat the absence of a review as approval.
- Record the reviewer's name, scope, date, findings and remediation in this document before launch.

## 21. Open Questions

- Session vs token authentication (ADR-008).
- Which payment providers and what their PCI scope is (UD-12).
- Data retention periods and controller registration under the DPA.
- Whether admin roles as proposed are sufficient (UD-13).
- Budget for external penetration testing.

## 22. Related Documents

- `BACKEND_ARCHITECTURE.md`
- `API_SPECIFICATION.md`
- `DATABASE_SCHEMA.md`
- `BUSINESS_RULES.md`
- `BACKEND_IMPLEMENTATION_PLAN.md`
- `ARCHITECTURE_DECISION_RECORD.md` (ADR-007, ADR-008)

## 23. Revision History

| Date | Version | Author | Change |
|---|---|---|---|
| 2026-12-15 | 0.1 | Documentation engineer (AI) | Initial proposed security requirements. |
| 2026-12-16 | 0.2 | Documentation engineer (AI) | Added legal and professional review requirements; no compliance is claimed. |
