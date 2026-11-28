# ADR-007: Financial Transaction Integrity

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../requirements/BUSINESS-RULES.md` §4–5, `../architecture/DATABASE-DESIGN.md` §7, ADR-002, NFR-014

## Context

ADCMS handles reservation fees, invoices, split/partial payments, refunds, discounts,
adjustments and HMO receivables/settlements. Risks include floating-point errors,
duplicate posting on retries, double-applied deposits, over-refunds, and tampering with
posted transactions.

## Decision

1. **Exact money:** store `NUMERIC(14,2)`; compute with `Decimal`/decimal strings or
   integer minor units; never JavaScript floats.
2. **Append-only ledger:** posted payments, refunds and settlements are immutable.
   Corrections are new linked reversal/refund/adjustment records; no silent update or
   delete.
3. **Idempotency:** externally-triggered writes carry a unique `idempotency_key`
   (`payments`, `refunds`, `hmo_settlements`, `invoices`). Replays return the original.
4. **Single-use deposit application:** `reservation_fee_applications.reservation_fee_id`
   is UNIQUE, so a deposit applies to at most one invoice ever; refunded deposits are
   ineligible.
5. **Bounded allocations/refunds:** transactions with row locks (`SELECT … FOR UPDATE`)
   plus CHECK constraints/triggers ensure allocations never exceed balances and refunds
   never exceed the eligible refundable balance.
6. **Attribution:** branch and employee are derived from the session, never client
   input (FR-053).
7. **Snapshotting:** invoice lines store service description and price snapshots so
   catalog changes don't alter history.
8. **HMO separation:** coverage is a receivable, not cash, until settlement;
   settlement allocations reconcile to claims.
9. **Authorization:** refunds, voids, adjustments require specific permissions and
   approval; separation of duties is configurable and audited.

## Rationale

- ACID transactions + database constraints make integrity enforceable at the data
  boundary.
- Idempotency eliminates double-posting from retries/double-clicks.
- Append-only ledger enables audit and dispute resolution.
- Bounded allocations prevent over-refund/over-allocation.

## Consequences

Positive:

- Auditable, reconcilable financial history.
- No duplicate payments, double-applied deposits, or over-refunds.
- Deterministic totals.

Negative / mitigations:

- More records (reversals) rather than edits → intended; reporting must account for
  reversals.
- Requires careful transaction design and tests → mandated integration tests with real
  PostgreSQL.
- Money handling discipline → shared `Money` value object and lint/review.

## Alternatives considered

| Alternative | Problem |
| --- | --- |
| Mutable balances only | Loss of history; tampering risk |
| Float/decimal as JS number | Rounding errors; unacceptable |
| Trusting client totals | Fraud/inconsistency |
| No idempotency | Duplicate payments on retry |

## Verification

- TC-PAY-003 (idempotency), TC-PAY-004 (immutability/reversal), TC-PAY-008 (exact
  decimal), TC-RES-005/006 (deposit once), TC-RES-008/009 (refund bounds/auth),
  TC-HMO-003/004/005 (receivable/settlement), TC-BILL-003 (snapshot).
