# Stage 2A — Independent Acceptance Review

**Project:** ADCMS
**Review date:** 2026-11-29
**Reviewer:** Independent acceptance review (OpenCode)
**Repository:** https://github.com/mitayag/adcms
**Branch:** `main`
**Reviewed baseline:** `c08aa2b44e3c3125fd7f65141b11f9a69c416b91`
**Working tree:** Stage 2A implementation plus review remediation, uncommitted
**Final classification:** **STAGE 2A ACCEPTED WITH ADVISORIES**
**Formal project-owner approval:** Still required

---

## 1. Executive summary

The Stage 2A database foundation is present and independently testable. I verified the
actual Prisma schema, the running PostgreSQL database, migrations, roles, privileges,
hardening path, fixtures, UI-protection controls and the full regression suite rather
than relying on the completion report.

The initial implementation was **not acceptable as submitted**: the runtime role could
update/delete append-only appointment history, payment allocations and invoice
adjustments, and could mutate posted refunds. It could delete users/roles/permissions
and other retention-controlled records. It also accepted cross-branch, cross-patient and
cross-provider financial links. These were confirmed with live database probes and are
**acceptance blockers if left unresolved**.

I remediated the confirmed defects within Stage 2A scope with two additional migrations
and a deny-by-default hardening policy:

- `20261129000400_stage2a_integrity_guards`
- `20261129000500_stage2a_cross_entity_guards`

After remediation, the independent database suite passes **84/84**, the full regression
passes, all four container images have **0 critical/high** findings, and the approved UI
baseline is unchanged. No unresolved Critical or High finding remains. The remaining
items are medium/low advisories or controls intentionally deferred to later authorized
stages.

**Recommendation: GO for formal Stage 2A closure with advisories**, subject to project
owner approval. Stage 2B must not start until that approval is recorded.

---

## 2. Requirements compliance matrix

| Requirement | Review result | Evidence / limitation |
| --- | --- | --- |
| FR-002 centralized database shared by authorized branches | **PARTIAL / IN PROGRESS** | 40-table centralized schema and branch-owned data exist; request authorization is Stage 2B |
| NFR-026 automated database migrations | **VERIFIED** | 5 migrations; fresh, repeat, status, drift, backup and failure tests pass |
| NFR-003 branch-level access restrictions | **PARTIAL** | Branch ownership plus new cross-branch DB guards; request-level enforcement is Stage 2B |
| NFR-007/008 audit and financial audit | **PARTIAL** | Audit table exists and append-only history/audit privileges are enforced; audit-writing services are later stages |
| NFR-013 database-level double-booking prevention | **PARTIAL / VERIFIED DB CONTROL** | GiST exclusion constraint tested; scheduling service is Stage 4A |
| NFR-014 financial transaction integrity | **PARTIAL** | Exact decimals, checks, append-only privileges and cross-entity guards; ledger/refund-sum logic is Stage 5C |
| NFR-024 data independent of containers | **VERIFIED (Stage 1B)** | Named PostgreSQL volume; persistence evidence retained |
| NFR-030 credentials outside source control | **VERIFIED** | No tracked secrets; ignored local credentials; secret scans clean |
| NFR-031 dependency/container scanning | **VERIFIED for reviewed images** | App and migration images: 0 critical/high; full audit has 2 moderate dev-only findings |
| FR-003–FR-081 business behavior | **NOT IMPLEMENTED / NOT CLAIMED** | Schema foundation only; no business APIs, authentication, UI modules or reports |
| Stage 2A scope discipline | **PASS** | No business modules, auth functionality, UI changes, deployment, commit or push |

**Conclusion:** Stage 2A’s database-foundation requirements are met. Functional
requirements whose workflows belong to later stages remain not started and are not
claimed as implemented.

---

## 3. Actual schema inventory

Verified from `packages/database/prisma/schema.prisma` and the running database:

| Metric | Actual |
| --- | --- |
| Prisma models | **40** |
| Application tables | **40** (plus `_prisma_migrations`) |
| Enums | **11** |
| Migration directories | **5** |
| Foreign keys | **87** |
| Check constraints | **43** |
| Primary keys | **41** including `_prisma_migrations` |
| Indexes | **149** |
| Exclusion constraints | **1** (appointment dentist/time GiST) |
| User triggers | **10** (financial consistency/immutability guards) |

The 40 application tables match all 40 entity sections in
`docs/architecture/DATABASE-DESIGN.md`; no unauthorized business table was found. Table
families include branch/user/RBAC, patients/documents/medical history, dentists/
schedules/unavailability, services/pricing/eligibility, appointments/status/schedule
history, reservation fees/applications, invoices/items/adjustments, payments/allocations/
refunds, HMO providers/memberships/authorizations/claims/settlements/allocations, audit
logs and system settings.

Verified controls include:

- UUID primary keys, explicit FKs, RESTRICT on business/financial/audit records and
  CASCADE only on identity join/config relationships.
- `NUMERIC(14,2)` for money; no floating-point financial columns.
- `timestamptz(6)` for timestamps; date/time types used where appropriate; database
  timezone UTC.
- Branch ownership columns on branch-owned records; composite FKs for invoice source
  appointment, reservation fee source appointment and HMO claim source invoice.
- Appointment overlap exclusion using half-open `[start,end)` ranges.
- Primary-branch partial unique indexes; NULL-safe system-setting uniqueness.
- Case-insensitive unique identity keys (`branches.code`, `users.email`) and nonblank
  checks after remediation.
- Patient sex/birth-date validity, document size, HMO validity dates, schedule-history
  ranges and posted-refund approval checks.
- Cross-branch guards for payment allocations, reservation-fee applications, HMO
  settlement allocations and refunds; cross-patient guards for payment/fee allocations
  and HMO claims; HMO membership/authorization and settlement/provider consistency.
- Posted refunds are immutable by trigger; invoice lines are editable only while the
  parent invoice is DRAFT.

Evidence: `docs/evidence/stage-2a-acceptance/schema-inventory-final.txt`,
`trigger-inventory.txt`, `schema-counts.txt`.

---

## 4. Migration verification results

| Check | Result |
| --- | --- |
| Fresh database creation | PASS — isolated `adcms_stage2a_test` created |
| Apply all migrations | PASS — 5 applied |
| Apply to previously empty baseline | PASS — fresh isolated DB, no prior schema |
| Repeated deployment | PASS — no pending migrations |
| Pending migrations after deploy | PASS — zero |
| Migration status | PASS — “Database schema is up to date” |
| Schema drift | PASS — `migrate diff` exit 0, “No difference detected” |
| One-shot migration container | PASS — exits 0; no migrate container left running |
| Missing database failure | PASS — non-zero exit |
| Invalid/missing runtime role hardening failure | PASS — non-zero exit |
| Backup and restore | PASS — custom dump restored into isolated DB; 40 tables and 3 patients verified |
| Forward-only/rollback documentation | PASS WITH ADVISORY — no destructive down migration; backup/restore and compensating migrations documented |
| Destructive production shortcuts | PASS — no `db push`/`migrate reset` in production procedures; prohibited in docs |

Local database migration history shows all five migrations applied. The migration image
is UID 1001 and is a one-shot `tools` profile container, not a long-running service.
Evidence: `docs/evidence/stage-2a-acceptance/database-tests.txt`,
`migration-and-security-tests.txt`, `backup-restore.txt`, `one-shot-migration.txt`,
`failure-handling.txt`, `hardening-failure.txt`, `local-schema-drift.txt`.

---

## 5. Database privilege matrix

| Principal | Attributes | Memberships | Database/schema | Effective table posture |
| --- | --- | --- | --- | --- |
| `adcms_local` | Superuser (local bootstrap/admin only) | none | Owner/admin | Not used by API/worker |
| `adcms_migrator` | NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION, NOBYPASSRLS | none | DB owner; CREATE/USAGE public; owns 41 tables | Migration DDL; not runtime |
| `adcms_app` | Same non-superuser attributes | none | CONNECT; USAGE public; no CREATE | SELECT/INSERT on tables; UPDATE only on explicit lifecycle allowlist; DELETE only on assignments/config/session tables |
| Worker | n/a | none | No `DATABASE_URL` | No database identity currently required |
| `PUBLIC` | n/a | n/a | No CONNECT/TEMP after hardening | No table grants |

Positive/negative tests confirm:

- API actually connects as `adcms_app` (container environment and `pg_stat_activity`).
- Worker has no database URL; no overclaim of worker DB access.
- `adcms_app` cannot create/drop tables, create roles, set role, or create schema
  objects.
- `adcms_app` can read/insert/update/delete its authorized operational rows and can
  archive a patient and insert an audit record.
- `adcms_app` cannot UPDATE/DELETE `payments`, `audit_logs`, `hmo_settlements`,
  payment/fee/settlement allocations, invoice adjustments or appointment
  status/schedule history.
- `adcms_app` cannot DELETE users/roles/permissions or retention-controlled HMO/config
  records.
- Posted refunds cannot be updated; issued invoice lines cannot be updated; DRAFT invoice
  lines remain editable.
- PostgreSQL 5432 and Redis 6379 have no published host ports.

Evidence: `docs/evidence/stage-2a-acceptance/privilege-matrix-final.txt`,
`privilege-after-remediation.txt`, `privilege-probe.txt`, `runtime-identities.txt`,
`database-acl-final.txt`.

---

## 6. Automatic hardening verification

`packages/database/prisma/harden.sql` is integrated into
`infrastructure/docker/migrate-entrypoint.sh` and executes after a successful
`prisma migrate deploy`. Verified:

1. **Automatic execution** — every successful deploy executes the hardening script.
2. **Failure propagation** — a missing/invalid runtime role causes a non-zero exit; the
   workflow does not report success after a hardening failure.
3. **Deny-by-default** — schema CREATE and all table/sequence privileges are revoked,
   then only the runtime allowlist is granted.
4. **Idempotency** — repeated deploy/hardening runs leave the same privilege state.
5. **Schema-create restriction** — `adcms_app` has USAGE but not CREATE on `public`.
6. **Append-only denial** — runtime cannot mutate audit, payment, allocation,
   adjustment, settlement, refund-posted or appointment-history records.
7. **New objects** — a representative table created after hardening inherits only
   SELECT/INSERT; UPDATE/DELETE are absent by default.
8. **Existing operations** — authorized reads, inserts, patient archival and audit
   insertion still succeed.
9. **Direct command path** — the supported Compose migration entrypoint applies
   hardening; the documented workflow does not silently skip it.

Evidence: `docs/evidence/stage-2a-acceptance/privilege-matrix-final.txt`,
`remediation-probes.txt`, `new-object-privileges.txt`, `hardening-failure.txt`,
`database-tests.txt`.

---

## 7. Backup and restore verification

The database suite creates a custom-format `pg_dump` of the isolated test database,
restores it into a separate isolated database with `--no-owner --no-privileges`, and
verifies:

- 40 application tables restored.
- Synthetic patient count restored (3).
- Transaction insert/rollback leaves no row.
- No destructive reset is used for the recovery test.

A pre-migration local dump was taken during implementation. Backup encryption, off-site
retention, RTO/RPO and production restore rehearsal remain later-stage controls.
Evidence: `docs/evidence/stage-2a-acceptance/backup-restore.txt`.

---

## 8. Synthetic fixture verification

- All fixture rows are explicitly synthetic: names contain “Synthetic”, emails use
  `@example.invalid`, and passwords use `STAGE2A_SYNTHETIC_NO_LOGIN`.
- Local counts after review probes: 2 branches, 5 users, 3 patients, 3 appointments,
  1 invoice, 1 payment, 0 refunds and 1 HMO claim. No probe rows remain.
- Seed execution is repeatable; counts remain stable (`INSERT 0 0` on repeat).
- The seed guard refuses `NODE_ENV=production`/`APP_ENV=production`.
- Production Compose images do not mount or execute the seed.
- No repository secret files are tracked; `secrets/local-runtime.env` is ignored.
- Local secret scan: 0 findings. Gitleaks: 0 leaks.

Evidence: `docs/evidence/stage-2a-acceptance/seed-repeatability.txt`,
`synthetic-privacy.txt`, `secret-scan.txt`, `gitleaks.txt`,
`local-fixture-counts.txt`.

---

## 9. Previous critical finding dispositions

| Previous finding | Disposition | Evidence |
| --- | --- | --- |
| F-01 Missing database schema | **RESOLVED** | 40 Prisma models/tables; actual DB counts match |
| F-02 Missing migration framework | **RESOLVED** | 5 migrations, fresh/repeat/status/drift/one-shot/backup/failure tests |
| F-03 Missing requirements traceability | **RESOLVED** | `DATABASE-REQUIREMENTS-TRACEABILITY.md` and updated RTM |
| F-04 Runtime superuser privileges | **RESOLVED** | API uses `adcms_app`; worker has no DB URL; least-privilege roles verified |
| F-05 No branch/user/patient/service/financial tables | **RESOLVED** | 40 authorized tables; no unauthorized entities |
| F-06 No synthetic fixture procedure | **RESOLVED** | Synthetic repeatable seed, guard, 84/84 suite |
| F-07 No completion report/evidence | **RESOLVED** | Completion report plus acceptance evidence |
| F-08/F-09 Truncated prompts (info) | **RESOLVED** | Complete implementation and acceptance-review prompts present |

The prior rejected review is preserved unchanged at
`docs/reports/STAGE-2A-INDEPENDENT-REVIEW.md`.

---

## 10. New findings and remediation

Findings are classified against the reviewed implementation. Remediated findings are
retained for traceability.

| ID | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| R-01 | **High** | Runtime role could UPDATE/DELETE append-only appointment history, payment allocations, invoice adjustments and posted refunds | **RESOLVED** — migrations 4/5 + deny-by-default hardening; tests 84/84 |
| R-02 | **High** | Runtime role could DELETE users, roles, permissions and retention-controlled HMO/config records | **RESOLVED** — DELETE allowlist; negative tests pass |
| R-03 | **High** | Cross-branch, cross-patient and cross-provider financial links were accepted | **RESOLVED** — branch/patient/provider triggers; negative tests pass |
| R-04 | **Medium** | Missing design checks: case-insensitive/blank identity keys, sex/birth date, document size, HMO validity dates, schedule-history ranges, posted-refund approval, invoice-line post-issue edit | **RESOLVED** — migration 4/5 checks and trigger |
| R-05 | **Medium** | New objects inherited broad DML from default privileges | **RESOLVED** — new objects default to SELECT/INSERT; representative probe verified |
| R-06 | **Medium** | PUBLIC retained database CONNECT/TEMP | **RESOLVED** — revoked from PUBLIC; explicit role grants remain |
| R-07 | **Low** | Completion report still described the migration image as root | **RESOLVED** — addendum; actual image UID 1001 |
| R-08 | **Low** | `/api/v1` returns 301 to `http://localhost/api/v1/` (drops port 8080) | **OPEN ADVISORY** — pre-existing proxy fallback; `/api/v1/health`, readiness and docs work; outside Stage 2A DB scope |
| R-09 | **Advisory** | Prisma is forward-only; no destructive down migration | **ACCEPTED** — backup/restore + compensating migration documented and tested |
| R-10 | **Medium** | State-specific financial rules (issued invoice amounts, submitted claim amounts, reservation-fee amount, permission-checked refund approval) remain service-layer controls | **OPEN ADVISORY** — scheduled for Stage 5B/5C/6; not a Stage 2A blocker |
| R-11 | **Low** | Identity uniqueness uses lower-expression indexes, not `citext` | **OPEN ADVISORY** — uniqueness enforced; lookups must normalize or migrate to citext later |
| R-12 | **Low** | Migration image uses `npm install` without a committed npm lockfile | **OPEN ADVISORY** — top-level pins + `effect` override; image scans clean, but reproducibility should be improved |
| R-13 | **Low** | `hmo_settlements.status` is free text | **OPEN ADVISORY** — matches design; service/Stage 6 should constrain values |
| R-14 | **Low** | `PaymentMethod` includes `E_WALLET`/`BANK_TRANSFER`, marked proposed in business rules | **OPEN ADVISORY** — no UI/service use; keep disabled until policy approval |
| R-15 | **Info** | API reports version `0.1.0-stage1b` | **ADVISORY** — Stage 2A is database-only; version bump is a release decision |

No Critical or High finding remains open.

---

## 11. Independently executed test results

Executed under pinned **Node 24.22.3** (the interactive shell defaults to Node 26, so
the pinned runtime path was used explicitly).

| Check | Result |
| --- | --- |
| Frozen dependency install | PASS |
| Documentation validation | PASS — 94/94 required artifacts, 114 requirements, 0 broken links |
| Formatting | PASS |
| Linting | PASS |
| Type checking | PASS |
| Prisma schema validation | PASS |
| Prisma client generation | PASS (7.10.1) |
| Database suite | **PASS — 84/84** |
| Unit/API tests | **PASS — 44** |
| Integration tests | **PASS — 2** |
| Playwright | **PASS — 10**, including visual regression |
| Production builds | PASS — web, API, worker, packages |
| Secret scan (local) | PASS — 0 findings |
| Gitleaks | PASS — 0 leaks |
| Dependency audit (high threshold) | PASS — 0 high/critical; 2 moderate dev-only |
| Production dependency audit | PASS — no known vulnerabilities |
| Container scans | PASS — 0 critical/high for web/API/worker/migrate |
| Container health | PASS — all six services healthy |
| API readiness | PASS — database and Redis up |
| Migration one-shot/status | PASS — exits 0; no migrate container running |

Evidence: `docs/evidence/stage-2a-acceptance/verify.log`, `e2e.log`,
`database-tests.txt`, `dependency-audit.txt`, `secret-scan.txt`, `gitleaks.txt`,
`container-scan-summary.txt`, `container-health.txt`.

---

## 12. Approved UI baseline integrity

| Check | Result |
| --- | --- |
| Approved image SHA-256 | **PASS** — `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6` |
| UI code/tokens diff since `c08aa2b` | **PASS** — none |
| Dashboard layout/navigation | **PASS** — no changes |
| Visual regression | **PASS** — 10/10 Playwright, including snapshot |
| Synthetic preview identification | **PASS** — dashboard explicitly labels data synthetic/illustrative |
| Unauthorized screens | **PASS** — no new dashboard/UI routes |
| Teal palette | **PASS** — no token changes |

Evidence: `docs/evidence/stage-2a-acceptance/ui-integrity.txt`,
`docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`.

---

## 13. Runtime and container status

| Check | Actual result |
| --- | --- |
| `http://localhost:8080` | 200 |
| `http://localhost:8080/dashboard` | 200 |
| `http://localhost:8080/api/health` | 200 |
| `http://localhost:8080/api/v1` | 301 to `http://localhost/api/v1/` (advisory R-08) |
| `http://localhost:8080/api/v1/health` | 200 |
| `http://localhost:8080/api/v1/health/ready` | 200; database and Redis up |
| `http://localhost:8080/api/v1/docs` | 200 |
| API database identity | `adcms_app` |
| Worker database identity | No `DATABASE_URL`; not applicable |
| Container health | 6/6 healthy |
| Published ports | Proxy 8080 only; DB/Redis internal only |
| Migration container after run | Exited; no running migrate container |

Evidence: `docs/evidence/stage-2a-acceptance/runtime-http.txt`,
`runtime-identities.txt`, `container-health.txt`, `one-shot-migration.txt`.

---

## 14. Outstanding advisories

1. **A-01 (Low, R-08):** `/api/v1` proxy fallback redirects to port 80. Health and
   documentation endpoints work; correct the proxy location in a later authorized
   infrastructure change.
2. **A-02 (Advisory, R-09):** Forward-only migrations; no destructive down migration.
   Recovery is backup/restore plus compensating migrations, tested.
3. **A-03 (Medium, R-10):** Transaction/state-specific financial rules must be
   implemented in Stage 5B/5C/6: invoice totals, allocation sums, refund limits,
   reservation-fee amounts and permission-checked approvals.
4. **A-04 (Low, R-11):** Lower-expression uniqueness is not a full `citext` replacement;
   normalize lookups or add citext in a future migration.
5. **A-05 (Low, R-12):** Add a committed lockfile for the migration image’s npm dependency
   graph.
6. **A-06 (Low, R-13):** Constrain `hmo_settlements.status` to approved values when the
   HMO workflow is implemented.
7. **A-07 (Low, R-14):** Keep proposed payment methods disabled until business approval.
8. **A-08 (Info, R-15):** API version remains Stage 1B; bump as part of release
   management.

None of these is a remaining Critical/High acceptance blocker.

---

## 15. Git working tree status

| Item | Result |
| --- | --- |
| HEAD | `c08aa2b44e3c3125fd7f65141b11f9a69c416b91` |
| Branch | `main` |
| Commits created by review | **None** |
| Pushes/tags/PRs | **None** |
| Production deployment | **None** |
| UI code/approved image changes | **None** |
| Prior rejected review | Preserved unmodified |
| Stage 2A implementation | Present and uncommitted |
| Review remediation | Present and uncommitted |
| Diff whitespace check | PASS |
| Secret files tracked | 0 |

The working tree is intentionally uncommitted for owner inspection. No repository
visibility change was made.

---

## 16. Next authorized stage

According to `docs/PROJECT-ROADMAP.md`, the next stage is **Stage 2B — Authentication,
authorization, RBAC and audit foundation**. It is **not authorized** by this review and
was not started. Stage 2B may begin only after the project owner records formal
acceptance of Stage 2A.

---

## 17. GO/NO-GO recommendation

**GO** — recommend formal Stage 2A closure with the advisories above.

The implementation, migration framework, least-privilege database controls, automatic
hardening, synthetic fixtures, previous critical-finding resolutions, UI-baseline
protection and independent regression results meet the Stage 2A acceptance bar. The
confirmed High-severity defects found during this review were remediated and retested.

**Final classification: `STAGE 2A ACCEPTED WITH ADVISORIES`.**

Formal project-owner approval remains required. This recommendation does not authorize
Stage 2B, production deployment, a Git commit, or a GitHub push.
