# ADR-002: PostgreSQL as the System of Record

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../architecture/DATABASE-DESIGN.md`, ADR-006, ADR-007

## Context

ADCMS needs strong transactional guarantees, exact decimal money, rich constraints,
concurrency-safe scheduling, and reliable backups. Candidate databases: PostgreSQL,
MySQL, SQLite, a document store.

## Decision

Use **PostgreSQL 16+** with Prisma as the ORM/migration tool. Use PostgreSQL-specific
capabilities where they enforce invariants:

- `NUMERIC(14,2)` for money.
- `timestamptz` for time.
- **Exclusion constraints** with `tstzrange` + `btree_gist` for appointment overlap.
- Unique/check/FK constraints for financial and referential integrity.
- Rich indexing (B-tree, GiST, trigram) for search and reporting.

## Rationale

- Native exclusion constraints make double-booking prevention a database guarantee,
  not just application logic (NFR-013, FR-028).
- Exact numeric types and transactional DDL suit financial data.
- Mature backup/restore, replication and tooling.
- Prisma supports it well with typed access and migrations.

## Consequences

Positive:

- Correct concurrency and integrity close to the data.
- Portable, well-understood operations and backups.
- Strong query capability for reporting.

Negative / mitigations:

- PostgreSQL-specific features reduce portability → acceptable; portability is not a
  requirement.
- Requires `btree_gist` extension → enabled in the appointments migration (Stage 4A).
- Prisma doesn't model exclusion constraints natively → add via a reviewed SQL
  migration; document in `DATABASE-DESIGN.md`.

## Alternatives considered

| Alternative | Why rejected |
| --- | --- |
| MySQL | Weaker exclusion/range support; constraint ergonomics |
| SQLite | Not suitable for multi-user production/concurrency |
| Document store | Poor fit for relational financial and scheduling invariants |

## Compliance

- ADR-006 depends on this decision.
- NFR-013/014 and money rules are enforced at the database boundary.
