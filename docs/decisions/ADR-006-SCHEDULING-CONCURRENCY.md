# ADR-006: Scheduling Concurrency and Double-Booking Prevention

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../requirements/BUSINESS-RULES.md` §2, `../architecture/DATABASE-DESIGN.md` §7.1, ADR-002, FR-028, NFR-013

## Context

A dentist cannot have overlapping appointments across any branch (FR-028). Frontend
validation or a "check then insert" in application code is racy: two concurrent
requests can both observe a free slot and both insert. Pending reservations also hold
slots, and rescheduling must not lose history.

## Decision

1. Model time as **half-open** `tstzrange(start_at, end_at, '[)')`.
2. Enforce overlap prevention with a **PostgreSQL exclusion constraint**:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE appointments
  ADD CONSTRAINT appointments_dentist_no_overlap
  EXCLUDE USING gist (
    dentist_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
  )
  WHERE (status IN ('PENDING_PAYMENT','PENDING_CONFIRMATION','CONFIRMED',
                    'CHECKED_IN','IN_PROGRESS'));
```

3. Create/hold/reschedule operations run in transactions; the constraint is the final
   authority.
4. Map constraint violations to `409 SLOT_UNAVAILABLE` with alternatives.
5. Terminal statuses (`CANCELLED`, `REJECTED`, `EXPIRED`, `NO_SHOW`, `COMPLETED`) are
   excluded so their slots can be reused.
6. Rescheduling updates the appointment and appends `appointment_schedule_history`.
7. Expiry is performed by an idempotent worker that re-checks status before releasing.

## Rationale

- Correctness is guaranteed by the database under concurrency, not by timing.
- Half-open ranges allow back-to-back appointments without false conflicts.
- Partial predicate avoids blocking reuse of freed slots.
- Optional advisory locks can reduce retries but are not required for correctness.

## Consequences

Positive:

- No double booking even under concurrent requests or retries.
- Deterministic conflict detection across branches.
- History preserved on reschedule.

Negative / mitigations:

- PostgreSQL-specific → acceptable per ADR-002.
- Prisma doesn't express exclusion constraints → managed via reviewed SQL migration.
- Requires `btree_gist` → enabled in the appointments migration.
- Constraint violations surface as DB errors → central error mapper.

## Alternatives considered

| Alternative | Problem |
| --- | --- |
| Application-only check | Race condition; unsafe |
| `SERIALIZABLE` only | Contention/retries; less explicit invariant |
| Advisory locks only | Easy to bypass; not a data guarantee |
| Unique exact-start slot | Fails for different durations/overlaps |

## Verification

- TC-APPT-003 (concurrent), TC-APPT-004 (adjacency), TC-APPT-005 (cross-branch),
  TC-DENT-003. Must run against real PostgreSQL; never mock the database.
