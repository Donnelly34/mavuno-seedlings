# M1 Changelog

**Project:** Mavuno Seedlings
**Document:** `M1_CHANGELOG.md`
**Status:** DRAFT
**Date:** 17 December 2026

Every change made during the independent M1 audit is recorded below with its reasoning. No source code, schema, migration or dependency was changed.

---

## M1A-01 — Delivery quote contract contradiction

- **Finding:** M1-C06.
- **File/section:** `M1_COMMERCE_DEPENDENCY_CONTRACTS.md` §6.
- **Original condition:** The historical `DeliveryQuote` interface used `serviceable: boolean` with optional `feeMinor`, `surchargeMinor`, `zoneCode` and `rateVersion`. The reconciliation block at the top defined a different discriminated union with `quoteId`.
- **Root cause:** The contract was written before quote identity was required, and the top-block correction did not remove the older definition.
- **Correction:** Replaced the old interface with a reference to the authoritative union; retained `DeliveryQuoteRequest` and `DeliveryService`.
- **Alternatives considered:** Rewrite the whole section; delete the section; leave a warning comment.
- **Why selected:** It removes the implementable wrong contract while preserving the useful request/service definitions and the document's history. A warning alone would still leave a copy-pasteable wrong type.
- **Architectural significance:** An order can no longer be implemented against a fee without a quote identity or against an unserviceable quote carrying a payable amount.
- **Risks:** None; the authoritative union is more precise.
- **Verification:** Section re-read; stale-term search shows no `feeMinor` or optional `DeliveryQuote` fields.
- **Remaining limitations:** Other historical sections in the M1 set remain for provenance.

## M1A-02 — Active attempt list

- **Finding:** M1-C02.
- **File/section:** `M1_PAYMENT_ARCHITECTURE.md` §8.
- **Original condition:** "Only one attempt may be active (`pending`, `submitted`, `paid_unconfirmed`, `paid`, `manual_review`)".
- **Root cause:** A one-dimensional status list was used after the design moved to three dimensions.
- **Correction:** The section now refers to the blocking predicate in the state-machine document and states that `manual_review` blocks retry.
- **Alternatives:** Repeat the predicate in this document; delete the paragraph.
- **Why selected:** One authoritative predicate avoids two definitions drifting apart; the paragraph still explains the attempt model.
- **Significance:** Prevents an implementation from treating `manual_review` as non-blocking and sending a second prompt while a duplicate charge is possible.
- **Risks:** None.
- **Verification:** Re-read.
- **Limitations:** The predicate is still enforced only by design, not code.

## M1A-03 — Order consistency table

- **Finding:** M1-C02 / M1-C07.
- **File/section:** `M1_PAYMENT_STATE_MACHINE.md` §7.
- **Original condition:** `manual_review` appeared in the "allowed payment states" column.
- **Root cause:** Reconciliation status leaked into a payment-status summary.
- **Correction:** Marked it explicitly as a reconciliation status in both rows.
- **Alternatives:** Remove the rows; add a new table.
- **Why selected:** Preserves the useful order/payment mapping while removing the dimension error with minimal edit.
- **Significance:** Avoids two incompatible state models in one document.
- **Risks:** None.
- **Verification:** Re-read.
- **Limitations:** Broader historical text remains governed by the top block.

## M1A-04 — Money cross-reference

- **Finding:** M1-C01.
- **File/section:** `M1_PAYMENT_STATE_MACHINE.md` top block.
- **Original condition:** The state-machine document used money concepts without pointing to the single money definition.
- **Root cause:** The definition was added only in the commerce document.
- **Correction:** Added a cross-reference to M1-C01.
- **Alternatives:** Duplicate the definition.
- **Why selected:** One definition prevents drift.
- **Significance:** Any implementer reading only the state-machine document is sent to the exact money semantics.
- **Risks:** None.
- **Verification:** Cross-reference check.
- **Limitations:** Documentation only.

---

## Documents Created or Updated in This Audit

| Document | Change |
|---|---|
| `M1_CORRECTIVE_AUDIT_REPORT.md` | Created: independent verification matrix, stress tests, authority findings, Daraja register |
| `M1_CORRECTION_PLAN.md` | Created: 12 corrections with severity, status and reasoning |
| `M1_CHANGELOG.md` | Created: this record |
| `M1_CORRECTION_TRACEABILITY.md` | Updated: independent verification table appended |
| `M1_COMMERCE_DEPENDENCY_CONTRACTS.md` | Corrected §6 |
| `M1_PAYMENT_ARCHITECTURE.md` | Corrected §8 |
| `M1_PAYMENT_STATE_MACHINE.md` | Corrected §7 and the top block |

No existing reasoning was deleted.
