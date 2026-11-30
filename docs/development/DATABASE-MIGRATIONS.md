# Database Migrations and Initialization

**Project:** ADCMS
**Stage:** 2A
**Database:** PostgreSQL 17.12
**ORM/CLI:** Prisma 7.10.1
**Related:** `../architecture/DATABASE-DESIGN.md`, `../security/DATABASE-SECURITY.md`, `../deployment/ENVIRONMENT-CONFIGURATION.md`

---

## 1. Migration inventory

| Migration | Purpose |
| --- | --- |
| `20261129000100_init` | 40 application tables, 11 enums, FKs, unique/indexes, raw Stage 2A integrity constraints |
| `20261129000200_updated_at_defaults` | Database-side `updated_at` defaults for 14 models |
| `20261129000300_updated_at_defaults_remaining` | Remaining `updated_at` defaults (`patients`, `patient_medical_histories`, `appointments`, `reservation_fees`) |
| `20261129000400_stage2a_integrity_guards` | Acceptance review remediation: case-insensitive identity indexes, missing checks, posted-refund/approval guards, cross-branch allocation/refund guards, invoice-line state guard, unavailability GiST index |
| `20261129000500_stage2a_cross_entity_guards` | Acceptance review remediation: patient consistency for payment/fee allocations and HMO claims; HMO authorization/membership and settlement/provider consistency |
| `20261129000600_stage2b_identity_audit` | Session token hashes/MFA state, password-change timestamp, hashed MFA recovery codes and supporting indexes |
| `20261129000700_stage2b_reauth` | Per-session re-authentication timestamp for sensitive MFA/role/branch/account operations |

`migration_lock.toml` pins the provider to `postgresql`.

The raw integrity SQL includes the appointment exclusion constraint, composite
branch-consistency FKs, financial check constraints, primary-branch partial unique
indexes and NULL-safe setting uniqueness.

---

## 2. Roles

| Role | Purpose | Attributes |
| --- | --- | --- |
| `adcms_migrator` | Owns schema/tables, runs migrations | LOGIN, NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION, NOBYPASSRLS |
| `adcms_app` | API/worker runtime DML | LOGIN, same restrictions; no schema CREATE; no payment/audit/settlement UPDATE/DELETE |
| `adcms_local` | Local container bootstrap/admin only | Superuser (not used by application runtime) |

Roles are created on a fresh volume by
`infrastructure/docker/postgres-init/02-roles.sh`. Compose passes `APP_DB_*` and
`MIGRATION_DB_*` to the PostgreSQL container so the init script can create the roles.
For an existing volume, run the same script manually with the same environment
variables; it is idempotent.

After a successful `prisma migrate deploy`, the migration entrypoint executes
`packages/database/prisma/harden.sql` as the migration owner. It applies a deny-by-default
policy: schema CREATE, UPDATE and DELETE are removed from every table, then a small,
explicit allowlist restores lifecycle updates/deletes. Append-only history, payment,
allocation, adjustment, settlement and audit tables receive no UPDATE/DELETE. New objects
created by future migrations default to SELECT/INSERT only. `APP_DB_USER` is required by
the `migrate` service. This makes a fresh database hardened without a manual step. Any new
append-only table must be added to `harden.sql` in the same migration change.

Required environment variables (never commit values): `APP_DB_USER`,
`APP_DB_PASSWORD`, `MIGRATION_DB_USER`, `MIGRATION_DB_PASSWORD`.

---

## 3. Fresh database initialization

Prerequisites:

1. PostgreSQL is running and the `btree_gist` extension exists (the init job creates it).
2. The migration role owns the database/public schema (init script or manual bootstrap).
3. `DATABASE_URL` points at the target database.

```bash
# Apply all migrations (one-shot migration container)
docker compose -p adcms-local --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml --profile tools run --rm -e \
  APP_DB_USER="$APP_DB_USER" migrate

# Verify status
docker compose ... --profile tools run --rm migrate migrate status
```

A fresh isolated test database is exercised by `scripts/test-database.sh` (creates the
DB, extension, schema ownership, applies migrations twice, checks drift, runs
constraint/privilege tests, then drops the test DB).

---

## 4. Schema drift detection

`prisma migrate diff --from-migrations ... --to-config-datasource` requires a shadow
database. The test script creates a persistent `extensions` schema with `btree_gist` in
the shadow DB so Prisma's schema reset does not remove the extension.

```bash
SHADOW_DATABASE_URL=postgresql://.../<shadow_test_db> \
DATABASE_URL=postgresql://.../<target_db> \
docker compose ... --profile tools run --rm \
  -e DATABASE_URL -e SHADOW_DATABASE_URL migrate \
  migrate diff --from-migrations prisma/migrations --to-config-datasource --exit-code
```

Exit `0` = no difference; `2` = drift. Verified for both the isolated fresh DB and the
local `adcms_local` database.

---

## 5. Applying migrations to the existing local baseline

The local database was empty before Stage 2A. A pre-migration `pg_dump` was taken to
`/tmp/adcms-stage2a-pre-migration.dump`. The migration role was bootstrapped, migrations
applied, and runtime roles granted/restricted. No destructive reset was used.

Repeated `migrate deploy` returns “No pending migrations to apply.”

---

## 6. Failure recovery

1. Read the failed migration output; do not modify applied migration files.
2. If a migration partially applied, restore the pre-migration backup into a clean
   database or use Prisma's documented recovery (`migrate resolve`) only after review.
3. Correct the migration in a **new** migration; never hand-edit a migration already
   applied in a shared environment.
4. Re-run `migrate status` and `migrate diff`; verify no drift.
5. Record the incident and recovery steps.

Never run `prisma migrate reset` or `db push` against a non-test database.

---

## 7. Backup and restore

Before structural migrations:

```bash
docker compose ... exec -T postgres pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc \
  > /tmp/adcms-pre-migration.dump
```

Restore into an isolated database, then verify with the Stage 2A test suite. Persistent
volumes are not backups; encrypted off-site backups and recovery drills remain Stage 11.

---

## 8. Test and production separation

- `compose.yaml` + `compose.production.yaml` use the production-like local DB.
- `scripts/test-database.sh` creates and drops an isolated `*_test` database.
- `SHADOW_DATABASE_URL` is used only for diff tests.
- `prisma db push` is prohibited for production.
- Production initialization runs migrations only; it does **not** run the synthetic seed.
