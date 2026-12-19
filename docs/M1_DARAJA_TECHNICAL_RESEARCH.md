# M1 Daraja Technical Research

> **M1 corrective reconciliation (17 December 2026).** The following supersedes the corresponding statements below.
>
> - **Money (M1-C01):** amounts are integer KES minor units (cents); 1 KES = 100 minor units. STK requests require whole shillings (`amountMinor % 100 === 0`). Callback `Amount` is a decimal parsed exactly into cents. No floating-point arithmetic. See `M1_COMMERCE_DEPENDENCY_CONTRACTS.md` §Money.
> - **Initiation result (M1-C10):** Daraja's submission response is `accepted` only when `ResponseCode = "0"` **and** `CheckoutRequestID` is present. Transport failure, timeout or an incomplete acknowledgement is `unknown`, never `rejected`.
> - **STK Query vs Transaction Status (M1-C09):** distinct operations. STK Query takes `CheckoutRequestID` and returns only an outcome. Transaction Status takes a receipt or Originator Conversation ID, is asynchronous, and may be deferred. Neither is interchangeable.
> - **Callback evidence (M1-C08):** persistence precedes interpretation; the event fingerprint is derived by Mavuno, not issued by Safaricom.
>
> No Daraja sandbox test has been performed.

**Project:** Mavuno Seedlings
**Document:** `M1_DARAJA_TECHNICAL_RESEARCH.md`
**Phase:** M1 — Research and Architecture Design
**Status:** DRAFT
**Date:** 17 December 2026
**Primary source:** https://developer.safaricom.co.ke/

## 1. Purpose and Method

This document records what Safaricom's official Daraja documentation establishes about M-Pesa Express (STK Push), callbacks, queries and reconciliation, and separates that from assumptions. No live request was made. No credential was used. No sandbox test was executed.

Daraja pages are partly JavaScript-rendered. Content that could not be retrieved directly is marked accordingly; no provider behaviour was invented.

## 2. Evidence Classification

| Label | Meaning |
|---|---|
| VERIFIED | Confirmed from official Safaricom documentation or page content |
| PARTIALLY VERIFIED | Official content exists but could not be fully retrieved/read |
| REPORTED | Stated by integrator documentation or Daraja mirrors; not confirmed on the official page in this research |
| UNVERIFIED | Requires sandbox testing or Safaricom confirmation |
| PROPOSED | Mavuno design choice, not provider behaviour |

## 3. Source Register

| Source | URL | Accessed | Establishes |
|---|---|---|---|
| Daraja Getting Started | https://developer.safaricom.co.ke/apis/GettingStarted | 2026-12-17 | Callback IP whitelisting, asynchronous callbacks, result discard when the listener is unavailable |
| M-Pesa Express (STK Push) | https://developer.safaricom.co.ke/apis/MpesaExpressSimulate | 2026-12-17 | Request fields, callback structure, amount whole numbers |
| M-Pesa Express Query | https://developer.safaricom.co.ke/apis/MpesaExpressQuery | 2026-12-17 | STK status query endpoint (page content PARTIALLY VERIFIED) |
| Transaction Status | https://developer.safaricom.co.ke/apis/TransactionStatus | 2026-12-17 | Asynchronous status query by receipt or conversation ID |
| Authorization | https://developer.safaricom.co.ke/apis/Authorization | 2026-12-17 | OAuth token acquisition (PARTIALLY VERIFIED) |
| Daraja portal | https://developer.safaricom.co.ke/ | 2026-12-17 | General API catalogue and environment separation |

## 4. Onboarding (A1)

| Topic | Finding | Status |
|---|---|---|
| Developer account | Required to create apps in the Daraja portal | DOCUMENTED |
| Sandbox app | Provides consumer key/secret and a test shortcode | DOCUMENTED |
| Production access | Requires a production app and a live PayBill/Till shortcode; Safaricom issues the production passkey | PARTIALLY VERIFIED |
| Credential types | Consumer key, consumer secret, shortcode, passkey, callback URL | DOCUMENTED |
| Credential rotation | Managed through the portal | UNVERIFIED process |
| Production approval | Go-live process through Safaricom | UNVERIFIED timeline |

## 5. Authentication (A2)

- OAuth endpoint: `GET /oauth/v1/generate?grant_type=client_credentials`.
- `Authorization: Basic base64(consumerKey:consumerSecret)`.
- The returned access token is used as `Authorization: Bearer <token>` on M-Pesa API calls.
- Token lifetime is commonly about one hour (3600 s); the exact value must be read from the response (`expires_in`) rather than assumed.
- Tokens must be cached and reused, refreshed on expiry or `401`, never sent to the browser, never logged, and never committed.
- Failure handling: distinguish `401/403` (credential/permission), network timeout, and provider `5xx`; do not retry indefinitely.

## 6. STK Push Initiation (A3)

`POST /mpesa/stkpush/v1/processrequest`

| Field | Meaning | Constraint |
|---|---|---|
| `BusinessShortCode` | PayBill or Till/head-office shortcode | Provider-configured |
| `Password` | base64(shortcode + passkey + timestamp) | Same timestamp as request |
| `Timestamp` | `YYYYMMDDHHmmss`, East Africa Time | Must match the password |
| `TransactionType` | `CustomerPayBillOnline` or `CustomerBuyGoodsOnline` | Must match shortcode type |
| `Amount` | Amount to charge | **Whole numbers only** (VERIFIED); the commonly cited KES 1–250,000 limit is REPORTED |
| `PartyA` | Customer MSISDN | `2547XXXXXXXX` format documented |
| `PartyB` | Receiving shortcode or Till | Provider-configured |
| `PhoneNumber` | Number receiving the prompt | Usually same as `PartyA` |
| `CallBackURL` | Public HTTPS callback | Must be reachable by Safaricom; banned words REPORTED |
| `AccountReference` | Shown to the customer | Max 12 characters (VERIFIED) |
| `TransactionDesc` | Description | Max 13 characters (VERIFIED) |

Successful submission response: `MerchantRequestID`, `CheckoutRequestID`, `ResponseCode` (`"0"`), `ResponseDescription`, `CustomerMessage`.

## 7. Lifecycle Distinctions (A3)

| Stage | What it means | What proves it |
|---|---|---|
| STK request submitted | Daraja accepted the request | `ResponseCode = 0` + CheckoutRequestID |
| Prompt delivered | Customer's phone received the prompt | NOT directly observable by Mavuno |
| Customer action | Customer entered PIN or cancelled | NOT directly observable |
| Provider outcome | M-Pesa reports success/failure | Callback `ResultCode` or STK Query |
| Payment accepted by Mavuno | Evidence policy satisfied | Mavuno's payment state, after verification |

These are not interchangeable. `ResponseCode = 0` never means paid.

## 8. Callback Behaviour (A4)

Documented shape:

```json
{
  "Body": {
    "stkCallback": {
      "MerchantRequestID": "...",
      "CheckoutRequestID": "ws_CO_...",
      "ResultCode": 0,
      "ResultDesc": "The service request is processed successfully.",
      "CallbackMetadata": {
        "Item": [
          { "Name": "Amount", "Value": 1.0 },
          { "Name": "MpesaReceiptNumber", "Value": "NLJ7RT61SV" },
          { "Name": "TransactionDate", "Value": 20191219102115 },
          { "Name": "PhoneNumber", "Value": 254708374149 }
        ]
      }
    }
  }
}
```

| Property | Finding | Status |
|---|---|---|
| Metadata only on success | Yes; failed callbacks have no `CallbackMetadata` | VERIFIED |
| Metadata order | Not guaranteed; read by `Name` | REPORTED |
| `Amount` type | Documented as Decimal (e.g. `1.0`, `10500.5`) | VERIFIED |
| `AccountReference` in callback | Not present | VERIFIED from the parameter table |
| Callback signature | None documented | VERIFIED by absence; IP allowlist is the documented control |
| Response body | Not established; conventional accepted JSON | UNVERIFIED |
| Retry on non-200 | Not clearly documented | UNVERIFIED |
| Lost callback | Gateway discards result if listener unavailable | VERIFIED |
| Duplicate/delayed callbacks | Possible in practice | NOT CONTRACTUALLY GUARANTEED |

## 9. Callback IP Allowlist

Safaricom publishes twelve gateway addresses (check the Getting Started page at implementation time). IP allowlisting restricts network origin. It is **not** cryptographic authentication: it depends on a correctly configured trusted proxy and on the provider's addresses remaining accurate.

## 10. STK Push Query (A5)

`POST /mpesa/stkpushquery/v1/query` with shortcode, password, timestamp and `CheckoutRequestID`.

- Returns `ResultCode` / `ResultDesc` for the prompt outcome.
- Does **not** return the amount, M-Pesa receipt or customer phone.
- Can return a "still processing" condition, which must be retried rather than treated as failure.
- Rate limits and exact response codes: UNVERIFIED.

## 11. Transaction Status (A5)

`POST /mpesa/transactionstatus/v1/query`

- Requires an M-Pesa receipt **or** an Originator Conversation ID, plus an initiator and SecurityCredential.
- Is asynchronous: the result is delivered to `ResultURL`; `QueueTimeOutURL` handles timeout.
- Can query C2B, B2C, B2B, IMT and reversal transactions.
- It is a secondary reconciliation mechanism, not an STK-request matcher: an STK attempt has no receipt until a callback or statement supplies one.

## 12. Sandbox and Production Differences (A6)

| Topic | Sandbox | Production |
|---|---|---|
| Credentials | Portal sandbox app | Production app + live shortcode/passkey |
| Shortcode | Safaricom test shortcode | Mavuno PayBill/Till |
| Callback URL | Public tunnel acceptable for testing | Public HTTPS domain required |
| Money | No real customer funds | Real funds |
| Approval | Immediate app access | Safaricom go-live process |
| Limits | Sandbox-specific | Shortcode/tariff-specific (UNVERIFIED) |

## 13. Unverified Assumptions and Documentation Gaps

1. Maximum STK amount for Mavuno's shortcode (KES 250,000 is REPORTED).
2. Required callback response body.
3. Retry behaviour after a non-200 response.
4. Exact STK Query error codes and rate limits.
5. Callback URL banned-word rules (REPORTED).
6. STK prompt timeout duration.
7. Production go-live timeline and requirements.
8. Reversal/refund API eligibility and timelines.
9. Whether callback `Amount` can carry fractional shillings for STK despite whole-shilling requests.

These require sandbox testing or Safaricom confirmation before claims are made.

## 14. Implications for Mavuno

- Store `CheckoutRequestID`/`MerchantRequestID` before any callback can race.
- Never mark an order paid from a callback alone.
- Treat callbacks as untrusted input; reconcile against Daraja queries and the M-Pesa statement.
- Use whole-shilling amounts at the M-Pesa boundary while storing exact minor units internally.
- Keep provider-specific behaviour behind an adapter.
