# Database Security Baseline

**Project:** ADCMS
**Stage:** 2A
**Scope:** PostgreSQL runtime/migration roles, privileges, network exposure, secrets and
sensitive-data controls. Request-level RBAC enforcement is Stage 2B.

---

## 1. Role model

| Role | Use | Attributes | Schema access |
| --- | --- | --- | --- |
| `adcms_app` | API and worker runtime | LOGIN, NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION, NOBYPASSRLS | `USAGE` public; no `CREATE`; DML on application tables |
| `adcms_migrator` | Migration/DDL owner | LOGIN, same non-superuser restrictions | Owns schema/tables; can run migrations |
| `adcms_local` | Container bootstrap/admin | Superuser | Never used by application processes |

The application and worker containers use `adcms_app`. The migration tool uses
`adcms_migrator`. The superuser is limited to local container administration.

## 2. Runtime privilege restrictions

`adcms_app` is explicitly denied (the migration job applies
`prisma/harden.sql` after every deploy, including fresh databases):

- `CREATE` on schema `public`
- `UPDATE`/`DELETE` on `payments`, `audit_logs`, `hmo_settlements`
- `DELETE` on `invoices`, `invoice_items`, `invoice_adjustments`, `refunds`,
  `payment_allocations`, `hmo_settlement_allocations`
- DDL and role-management capabilities

These controls protect append-only audit/financial records and prevent runtime schema
drift. Verified with direct `has_table_privilege`/`has_schema_privilege` checks.

## 3. Network and container controls

- PostgreSQL and Redis are not published on host ports in the production-like compose.
- Database access is limited to the internal Docker network.
- Containers run as non-root; read-only filesystems/capability drops are retained from
  Stage 1B where compatible.
- The migration container is a one-shot tool profile, not long-running.
- The database volume is named and excluded from source control.

## 4. Secrets

- Runtime/migration passwords are generated into ignored `secrets/local-runtime.env`.
- No passwords, connection strings or tokens are committed.
- `.env.example` uses placeholders only.
- Secret scanning (local patterns and Gitleaks) is part of verification.
- Production must inject secrets from an approved secret store, not from the repo.

## 5. Sensitive data controls

- Medical notes and MFA secrets are `bytea` fields intended for application-level
  encryption.
- Patient documents store metadata and protected storage keys, not public URLs.
- Audit logs must not contain full PHI/PII payloads or secrets.
- Branch ownership is recorded on branch-scoped tables; authorization still derives
  from the authenticated session, never client-supplied branch IDs.
- Money is decimal and financial records are append-only by privilege and by service
  rules (service enforcement follows in Stage 5).

## 6. Backup and retention

- Pre-migration `pg_dump` backups are required; local files are not off-site backups.
- Retention/archival periods require clinic/legal approval and are not finalized in
  Stage 2A.
- Backups must be encrypted and access-controlled when the deployment stage is reached.

## 7. Known residual risks

- No row-level security; branch authorization is application-layer in Stage 2B+.
- Superuser `adcms_local` exists locally for bootstrap; it must not be used by runtime.
- The migration image contains the Prisma schema and CLI tooling; it is not deployed as
  an application service.
- Database TLS is not enabled in local compose; production TLS is a Stage 11 control.
