# Stage 2A — Database Foundation Completion Report

**Project:** ADCMS
**Stage:** 2A — Database foundation and migration framework
**Date:** 2026-11-29
**Status:** Implementation complete; independent review and owner acceptance pending
**Classification:** **STAGE 2A COMPLETE WITH ADVISORIES** (not formally accepted)

---

## 1. Objective

Establish a secure, migration-controlled PostgreSQL database foundation for ADCMS using
the approved 40-entity design, least-privilege roles and repeatable synthetic fixtures,
without adding business APIs, authentication, UI modules or starting Stage 2B.

## 2. Authorized scope

Authorized: Prisma schema, versioned migrations, integrity constraints, role
provisioning, synthetic seeds, migration tooling/Compose service, database tests and
documentation/evidence.

Explicitly not authorized or not performed: commit, push, tag, PR, deployment, image
publication, production data, authentication/RBAC enforcement, business modules, Stage
2B, approved UI baseline changes, or changing the GitHub repository.

## 3. Requirement IDs

- **FR-002** — centralized database foundation (`IN_PROGRESS`; authorization pending).
- **NFR-026** — automated migrations (`VERIFIED`; acceptance pending).
- **NFR-013** — database-level double-booking exclusion (`IN_PROGRESS`; scheduling API
  pending).
- Supporting foundations: NFR-002/003 (schema/ownership only), NFR-007/008 (audit
  table and privilege), NFR-014 (financial constraints), NFR-024 (persistence),
  NFR-030/031 (secrets/scans).

## 4. Deliverables

| Deliverable | Location |
| --- | --- |
| Prisma schema (40 tables, 11 enums) | `packages/database/prisma/schema.prisma` |
| Migrations (3) | `packages/database/prisma/migrations/` |
| Synthetic seed | `packages/database/prisma/seed.sql` |
| Seed runner | `scripts/seed-dev.sh` |
| Database test suite (48 checks) | `scripts/test-database.sh` |
| Role provisioning | `infrastructure/docker/postgres-init/02-roles.sh` |
| One-shot migration image | `infrastructure/docker/Dockerfile.migrate` |
| Compose migration service | `compose.yaml` / `compose.production.yaml` |
| Data dictionary | `docs/architecture/DATA-DICTIONARY.md` |
| Database traceability | `docs/architecture/DATABASE-REQUIREMENTS-TRACEABILITY.md` |
| Migration/seed/security docs | `docs/development/DATABASE-MIGRATIONS.md`, `DATABASE-SEEDING.md`, `docs/security/DATABASE-SECURITY.md` |
| Evidence | `docs/evidence/stage-2a/` |

## 5. Schema and migrations

- 40 application tables, 11 enums, 87 foreign keys, 33 check constraints, 146 indexes,
  1 GiST exclusion constraint (plus `_prisma_migrations`, giving 41 PKs).
- Migrations:
  1. `20261129000100_init`
  2. `20261129000200_updated_at_defaults`
  3. `20261129000300_updated_at_defaults_remaining`
- Local database `adcms_local` is at 3 applied migrations; `migrate status` reports
  “Database schema is up to date”.
- Drift check (`migrate diff --from-migrations … --to-config-datasource --exit-code`)
  exits 0 on the isolated test database and local database.
- `prisma validate` and `prisma generate` succeed with Prisma 7.10.1.

## 6. Rollback and recovery

- **Backup/restore rollback path tested:** the 48-test suite takes a custom-format
  `pg_dump`, restores into a separate isolated database, and verifies 40 tables and the
  synthetic patient count.
- Transaction rollback is also tested (insert + `ROLLBACK` leaves no row).
- Prisma is forward-only: there is **no destructive down migration** for the initial
  baseline. Recovery for a failed structural change is restore from the pre-migration
  backup, or a reviewed compensating migration. This is an advisory, not a hidden gap.
- Pre-migration local dump: `/tmp/adcms-stage2a-pre-migration.dump` (temporary, not
  committed).

## 7. Roles and privileges

| Role | Result |
| --- | --- |
| `adcms_app` | Runtime; no superuser/createdb/createrole/replication/bypassrls; no schema CREATE; no UPDATE/DELETE on payments/audit/settlements; no DELETE on key financial/clinical tables. Hardening is applied automatically by the migration job after every deploy. |
| `adcms_migrator` | Non-superuser schema owner; can create/drop tables for migrations |
| `adcms_local` | Bootstrap superuser only; not used by API/worker |

API and worker were recreated with the `adcms_app` URL; readiness returns 200.

## 8. Synthetic seed

`scripts/seed-dev.sh` is guarded to local/test-like databases and refuses production
unless explicitly overridden. Verified counts:

| Entity | Count |
| --- | --- |
| Branches | 2 |
| Roles | 5 |
| Permissions | 11 |
| Users | 5 |
| Dentists | 2 |
| Patients | 3 |
| Services | 6 |
| Appointments | 3 |
| Invoices | 1 |
| Payments | 1 |
| HMO claims | 1 |

A repeated run leaves counts unchanged. No real patient data or usable credentials are
included.

## 9. Tests and results

| Check | Result |
| --- | --- |
| `scripts/test-database.sh` | **48/48 passed** (fresh migrate, repeat deploy, drift, 13 integrity checks, decimals, UTC, transaction rollback, backup/restore, seed repeatability, privileges, role attributes) |
| `prisma validate` / `generate` | Pass |
| Local migration status | Up to date (3/3) |
| Local schema drift | No difference detected |
| API readiness as `adcms_app` | 200 |
| App image scan (critical/high) | 0 |
| Migration image scan (critical/high) | 0 after Alpine minimisation + `effect` override |
| `pnpm verify` | PASS (93/93 docs, secret scan 0, 44 unit/API + 2 integration, build) |
| Dependency audit (`--audit-level high`) | PASS; 0 high/critical, 2 moderate dev-only |
| Playwright E2E | 10/10 passed (incl. visual regression) |

## 10. Evidence

`docs/evidence/stage-2a/`:

- `database-tests.txt` — full 48-test output.
- `migration-history.txt` — applied migrations + status.
- `local-schema-drift.txt` — no difference.
- `schema-inventory.txt` — table/enum/constraint/index counts.
- `role-privileges.txt` — attributes, privilege checks, app memberships.
- `seed-repeatability.txt` — repeated seed counts.
- `runtime-connectivity.txt` — app role/runtime probes.
- `container-scan.txt` — final clean scans + remediation note.
- `prisma-validate-generate.txt`.
- `ui-baseline.txt`, `regression.txt`, `verify.log`, `e2e.log`,
  `dependency-audit.txt`, `diff-check.txt`.

## 11. Security

- Runtime role cannot create schema objects, create/set roles, or mutate append-only
  financial/audit records.
- No secrets committed; runtime/migration passwords live in ignored local files.
- Migration image reduced to Alpine, runs as UID 1001 with npm removed, applies
  privilege hardening after deploy, and scans clean (0 critical/high).
- PostgreSQL/Redis remain internal-only; no host database port.
- Residual risk: no row-level security or request-level RBAC yet; production TLS,
  backup encryption and retention are later stages.

## 12. UI baseline

No UI code, design tokens or approved mock-up was changed. The dashboard remains the
synthetic Stage 1B preview. Checksum matches `5d6c967f…8876c6`; 10/10 Playwright tests including visual regression
passed; no UI code diff from the baseline commit.

## 13. Deviations, advisories and limitations

1. **No down migrations.** Prisma uses forward-only migrations; the documented and
   tested rollback path is backup/restore plus compensating migrations. Any destructive
   down migration would require explicit approval.
2. **Stage 2A is not accepted.** Independent review and owner sign-off are pending.
3. **No production migration rehearsal.** Tests use local Docker/PostgreSQL only.
4. **Dentist specialization catalog** remains free-text; a separate catalog requires a
   future approved migration.
5. **Reporting tables** are intentionally absent; reports will query transactional
   tables in Stage 7.
6. **Migration image runs as root.** It is a one-shot local tool profile, not an
   application runtime; production hardening is required before any deployment use.
7. **GitHub remote remains blocked** because `mitayag/adcms` is public; nothing was
   pushed.

## 14. Classification and approval

**Classification:** `STAGE 2A COMPLETE WITH ADVISORIES`.

The implementation, 48 database tests, full regression, scans and documentation gates
are complete. Formal acceptance is **not** claimed:
independent review and project-owner acceptance are required. Stage 2B must not start
until that approval is recorded.

**Owner decision requested:** accept Stage 2A with the advisories above, or direct
remediation before acceptance.


---

## 15. Post-review acceptance remediation (2026-11-29)

Independent acceptance review added two remediation migrations after the original
completion evidence:

- `20261129000400_stage2a_integrity_guards` — case-insensitive identity keys, missing
  checks, posted-refund approval/immutability, cross-branch financial guards and
  invoice-line state guard.
- `20261129000500_stage2a_cross_entity_guards` — patient consistency for payment/fee
  allocations and HMO claims, plus HMO authorization/membership and settlement/provider
  consistency.

Runtime privileges are now deny-by-default; append-only history/allocation/adjustment
tables have no UPDATE/DELETE grant. The migration image runs as UID 1001 (the earlier
“runs as root” advisory is superseded). The database suite is 84/84. See
`docs/reports/STAGE-2A-ACCEPTANCE-REVIEW.md`.
