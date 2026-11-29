# Database Seeding

**Project:** ADCMS
**Stage:** 2A
**Fixture:** `packages/database/prisma/seed.sql`
**Runner:** `scripts/seed-dev.sh`

---

## 1. Purpose and scope

The Stage 2A seed provides **synthetic** local-development fixtures only. It exists to
exercise constraints, relationships, indexes and read-only UI expectations. It is not
operational data and must never be loaded into production.

No real patient data, real staff names, real contact details, credentials or secrets are
included. All names, emails, phone numbers and clinical text are fictional.

## 2. Fixed random UUIDs

The seed uses fixed UUIDs so re-running is idempotent and references remain stable:

| Namespace prefix | Entity |
| --- | --- |
| `10000000-…` | Branches |
| `20000000-…` | Roles, users, permissions |
| `30000000-…` | Dentists, patients, services |
| `40000000-…` | Appointments |
| `50000000-…` | Invoices, payments, HMO claims |

## 3. Fixture inventory

| Entity | Expected count |
| --- | --- |
| Branches | 2 |
| Roles | 5 |
| Permissions | 11 |
| Users | 5 |
| User roles | 5 |
| User branch assignments | 6 |
| Dentists | 2 |
| Patients | 3 |
| Services | 6 |
| Appointments | 3 |
| Invoices | 1 |
| Payments | 1 |
| HMO claims | 1 |

The two patients are linked to the two branches; one is intentionally shared across
branches. Seeded password values are a clearly non-login placeholder (no usable
credentials are created).

## 4. Running the seed

```bash
# Local only; refuses production unless SEED_ALLOW_NONLOCAL=1 is explicitly set
scripts/seed-dev.sh
```

The runner:

1. Requires the local env file and a running `postgres` service.
2. Resolves `POSTGRES_USER`, `POSTGRES_DB` from the local env (`adcms_local` by default).
3. Refuses databases whose name does not contain `local`/`dev`/`test`, unless
   `SEED_ALLOW_NONLOCAL=1` is set.
4. Executes the SQL inside a transaction with `ON CONFLICT DO NOTHING`/idempotent
   updates.
5. Prints the expected fixture counts.

Apply twice; counts must not change and `INSERT 0 0` is expected on the second run.
Verified locally and in `scripts/test-database.sh`.

## 5. Reset behavior

There is no destructive reset in the seed. To start from a clean **test** database, the
test script drops and recreates the isolated database. For local development, use a
backup or an explicit, owner-approved reset; never truncate production data.

## 6. Production separation

- The seed is never mounted into the production app images.
- Production migration execution does not invoke the seed.
- The guard rejects non-local database names.
- Future modules may add their own synthetic seeds, but must keep this isolation.
