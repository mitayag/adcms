# Stage 2A — Formal Closure Report

**Project:** ADCMS
**Stage:** 2A — Database Foundation and Migration Framework
**Closure date:** 2026-11-29
**Repository:** https://github.com/mitayag/adcms
**Branch:** `main`
**Previous accepted commit:** `c08aa2b44e3c3125fd7f65141b11f9a69c416b91`
**Final acceptance classification:** **STAGE 2A ACCEPTED WITH ADVISORIES**
**Formal project-owner approval:** Recorded by this closure authorization
**Production deployment:** **None**

---

## 1. Final acceptance classification

Stage 2A is formally closed as **STAGE 2A ACCEPTED WITH ADVISORIES**. The independent
review recommendation and the project-owner closure authorization are recorded; no
Critical or High finding remains open.

All implementation, remediation, evidence, validation, repository synchronization and
Stage 2B planning tasks were completed. No production deployment, repository visibility
change, unauthorized business module or Stage 2B implementation occurred.

## 2. Final database schema inventory

| Metric | Actual |
| --- | --- |
| Application tables | **40** (plus `_prisma_migrations`) |
| Prisma models | **40** |
| Enums | **11** |
| Foreign keys | **87** |
| Check constraints | **43** |
| Primary keys | **41** including metadata |
| Indexes | **149** |
| Exclusion constraints | **1** (appointment dentist/time GiST) |
| User triggers | **10** (branch/patient/provider consistency, refund/line immutability) |

The 40 application entities match the approved database design and data dictionary. The
database contains no patient data, production data or unauthorized business entities.

Evidence: `docs/evidence/stage-2a-acceptance/schema-inventory-final.txt`,
`trigger-inventory.txt`, `docs/evidence/stage-2a-closure/`.

## 3. Migration inventory

| Migration | Purpose |
| --- | --- |
| `20261129000100_init` | 40 tables, 11 enums, FKs, indexes and baseline integrity SQL |
| `20261129000200_updated_at_defaults` | Database-side `updated_at` defaults (first set) |
| `20261129000300_updated_at_defaults_remaining` | Remaining `updated_at` defaults |
| `20261129000400_stage2a_integrity_guards` | Identity/date/document/refund checks, branch guards, invoice-line guard, GiST index |
| `20261129000500_stage2a_cross_entity_guards` | Patient, HMO membership/authorization and settlement/provider consistency guards |

Local status: **5 migrations, up to date**. Fresh initialization, repeat deployment and
schema drift detection pass. The migration list is committed and synchronized to GitHub.

## 4. Database integrity and security verification

- Runtime `adcms_app`: NOSUPERUSER, NOCREATEDB, NOCREATEROLE, NOREPLICATION,
  NOBYPASSRLS; no role memberships; USAGE but no CREATE on `public`.
- Runtime privileges are deny-by-default; SELECT/INSERT plus an explicit lifecycle
  UPDATE allowlist and assignment/config DELETE allowlist.
- Append-only audit, payment, settlement, allocation, adjustment and appointment-history
  tables have no runtime UPDATE/DELETE grant.
- Posted refunds are immutable by trigger; issued invoice lines cannot be edited.
- Cross-branch, cross-patient and cross-provider financial links are rejected.
- `PUBLIC` has no database CONNECT/TEMP or table privileges.
- API runs as `adcms_app`; worker has no database identity. PostgreSQL/Redis are
  internal-only; only the proxy publishes port 8080.
- Fresh PostgreSQL volumes now receive `APP_DB_*`/`MIGRATION_DB_*` and create the
  runtime/migration roles correctly. This closure-blocking defect was fixed and verified
  on a clean isolated stack.
- The migration image is UID 1001, uses a committed npm lockfile and allow-listed Prisma
  install scripts, bundles the matching engine, and scans with **0 critical/high** findings.

Evidence: `docs/evidence/stage-2a-acceptance/privilege-matrix-final.txt`,
`docs/evidence/stage-2a-closure/migration-image-lock.txt`,
`fresh-stack-role-init.txt`, `container-scan-summary.txt`.

## 5. Advisory remediation and disposition

| Item | Disposition |
| --- | --- |
| `/api/v1` redirected through the web fallback and dropped port 8080 | **FIXED** — exact API location proxies to NestJS; returns API 404 with no redirect; health/docs remain 200 |
| Migration image npm install was not lockfile-controlled | **FIXED** — committed lockfile, multi-stage build, strict allow-listed scripts, no npm/corepack, engine bundled |
| Fresh Docker volume did not create app/migration roles | **FIXED** — Compose passes role variables to PostgreSQL init; clean-stack verification passed |
| Forward-only migrations | **ACCEPTED ADVISORY** — backup/restore and compensating migrations tested; no destructive down migration required |
| Service-layer financial rules deferred | **ACCEPTED ADVISORY** — invoice/ledger/refund/HMO state rules remain scheduled for Stages 5B/5C/6 |
| Lower-expression indexes instead of citext | **ACCEPTED ADVISORY** — uniqueness enforced; lookups must normalize or migrate later |
| Two moderate dev-only vulnerabilities | **ACCEPTED ADVISORY** — 0 high/critical; production audit clean |
| Approved UI contrast advisory | **ACCEPTED** — no UI changes; approved baseline preserved |
| Gitleaks false positive on redacted UI evidence hash | **FIXED** — evidence hash removed and historical fingerprint narrowly ignored |

No unresolved Critical or High finding remains.

## 6. Complete final validation results

Executed under pinned **Node 24.22.3** unless the command is container-only.

| Check | Result |
| --- | --- |
| Frozen install | PASS |
| Documentation validation | PASS — 96/96 artifacts, 114 requirements, 0 broken links |
| Formatting | PASS |
| Linting | PASS |
| Type checking | PASS |
| Prisma schema validation | PASS |
| Prisma client generation | PASS (7.10.1) |
| Migration status / drift | PASS — 5 up to date; no difference |
| Database integration/security suite | **PASS — 84/84** |
| Unit/API tests | **PASS — 44** |
| Integration tests | **PASS — 2** |
| Playwright / visual regression | **PASS — 10** |
| Production build | PASS — web, API, worker, packages |
| Secret scan (local) | PASS — 0 findings |
| Gitleaks | PASS — 0 leaks |
| Dependency audit (high threshold) | PASS — 0 high/critical; 2 moderate dev-only |
| Production dependency audit | PASS — no known vulnerabilities |
| Container scans | PASS — 0 critical/high for web, API, worker and migration images |
| Container health | PASS — 6/6 services healthy |
| API readiness | PASS — database and Redis up |
| Fresh-volume role initialization | PASS — app/migration roles created and API connected as `adcms_app_test` |

Evidence: `docs/evidence/stage-2a-closure/database-tests.txt`, `verify.log`,
`e2e.log`, `dependency-audit.txt`, `gitleaks.txt`, `container-scan-summary.txt`,
`final-validation.txt`.

## 7. Approved UI checksum and visual regression

- Reference image SHA-256:
  `5d6c967f1024004dfeb8f40a983e0e773a1efb1d3faf491a02551ab3508876c6`
- UI code/design-token/reference-image diff since `c08aa2b`: **none**.
- Dashboard layout, navigation, palette and synthetic-preview labelling: unchanged.
- Playwright visual regression: **10/10 passed**.
- No unauthorized screens or business UI were added.

Evidence: `docs/evidence/stage-2a-closure/ui-baseline.txt`,
`docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`.

## 8. Repository branch and implementation commits

**Branch:** `main`

| Commit | Purpose |
| --- | --- |
| `283296c` | `feat(db): implement Stage 2A database foundation and migrations` |
| `643994f` | `fix(db): enforce least-privilege hardening and integrity guards` |
| `7c3b441` | `fix(ops): preserve API base routing and container role wiring` |
| `e4457e4` | `docs(db): complete Stage 2A acceptance, evidence and Stage 2B plan` |
| `d04683f` | `fix(docs): remove false-positive evidence hash from secret scan` |
| `c4b75ca` | `fix(security): ignore redacted evidence hash false positive` |
| `041125c` | `docs(db): formally close Stage 2A database foundation` |
| Final evidence commit | Docs-only commit recording the final clean repository state; current `main` tip |

No force push, history rewrite, repository visibility change or unrelated work override
was performed. The prior rejected review is preserved at
`docs/reports/STAGE-2A-INDEPENDENT-REVIEW.md`.

## 9. Remote commit URLs

- `https://github.com/mitayag/adcms/commit/283296c`
- `https://github.com/mitayag/adcms/commit/643994f`
- `https://github.com/mitayag/adcms/commit/7c3b441`
- `https://github.com/mitayag/adcms/commit/e4457e4`
- `https://github.com/mitayag/adcms/commit/d04683f`
- `https://github.com/mitayag/adcms/commit/c4b75ca`
- `https://github.com/mitayag/adcms/commit/041125c`
- Main branch: `https://github.com/mitayag/adcms/tree/main`
- Closure report: current `main` commit containing this file

## 10. Milestone tag

Annotated milestone tag: **`stage-2a-v1.0.0`**

This tag represents the accepted Stage 2A database-foundation milestone, not a
production release. It is created after the final closure commit and pushed to origin.

Tag view: `https://github.com/mitayag/adcms/tree/stage-2a-v1.0.0`

## 11. GitHub CI and Security workflow results

| Workflow | SHA | Result | URL |
| --- | --- | --- | --- |
| CI (quality + Docker tests) | `041125c` | **success** | https://github.com/mitayag/adcms/actions/runs/46326795442 |
| Security (secrets, audit, container scan/SBOM) | `041125c` | **success** | https://github.com/mitayag/adcms/actions/runs/46326795268 |

The CI run includes the Docker build, container test suite, vulnerability scans and
SBOM generation job. An earlier CI/Security run failed only on a Gitleaks false positive
against a redacted UI evidence hash; that evidence was corrected and the single historical
fingerprint was narrowly ignored. Final runs are green. The closure-report commit is
docs-only and is checked by the same workflows after push.

## 12. Local container health

| Service | State | Health |
| --- | --- | --- |
| `adcms-local-web` | running | healthy |
| `adcms-local-api` | running | healthy |
| `adcms-local-worker` | running | healthy |
| `adcms-local-postgres` | running | healthy |
| `adcms-local-redis` | running | healthy |
| `adcms-local-proxy` | running | healthy |

Runtime: `/` 200, `/dashboard` 200, `/api/health` 200, `/api/v1` 404 (no redirect),
`/api/v1/health` 200, `/api/v1/health/ready` 200, `/api/v1/docs` 200.

Evidence: `docs/evidence/stage-2a-closure/container-health.txt`, `runtime-http.txt`.

## 13. Working tree status

After the closure-report commit and tag push, the intended final state is:

- branch `main`, synchronized with `origin/main`;
- no uncommitted Stage 2A or closure files;
- historical rejected review and acceptance evidence retained;
- no secrets, dumps, patient data or generated build artifacts tracked;
- no migration, seed or hardening SQL ignored by Git (the `.gitignore` exception was added).

Evidence: `docs/evidence/stage-2a-closure/git-status.txt`.

## 14. Exact Stage 2B scope

Stage 2B is **planned only** in `docs/plans/STAGE-2B-IMPLEMENTATION-PLAN.md`.

**Requirements:** NFR-002–NFR-008, NFR-011; FR-008, FR-016. NFR-015 is touched only for
audit/privacy-safe logging; full retention policy remains later.

**Backend:** `IdentityModule` (users, passwords, sessions, MFA, recovery codes, roles,
permissions, branch assignments), `AuditModule`, authentication/permission/branch
guards, rate limiting, CSRF, audit service, login/logout/MFA/me/password endpoints,
admin user/role/audit endpoints.

**Database:** existing Stage 2A identity/audit tables plus a Stage 2B migration for
session MFA state and hashed recovery codes; permission/role seeding from the RBAC
matrix. No business tables.

**Frontend:** `/login`, `/login/mfa`, `/account`, `/account/mfa`, `/admin/users`,
`/admin/roles`, `/admin/audit`, `/403`; dashboard remains the approved synthetic preview
until Stage 2C/7. Every screen follows ADCMS UI Design Baseline v1.0.

**Security:** Argon2id, opaque server sessions, HttpOnly/Secure/SameSite cookies,
idle/absolute expiry, revocation, TOTP MFA for privileged roles, hashed recovery codes,
CSRF, rate limiting, deny-by-default permissions, session-derived branch scope,
cross-branch permissions, safe logging and append-only audit.

**Testing:** TC-AUTH-001…005, TC-RBAC-001…004, TC-BRANCH-003/004,
TC-AUD-001/003/004, TC-SEC-001/004/006, integration/security/E2E/visual tests.

**Deferred:** all business modules; dashboard real data; complete Stage 2C navigation;
financial/approval rules in 5C; HMO workflows in 6; password reset by email/external IdP/
SMS MFA.

## 15. GO/NO-GO recommendation for Stage 2B

**GO for Stage 2B only after explicit implementation authorization.**

Stage 2A has no unresolved Critical or High finding, is synchronized to GitHub, has
successful CI and Security workflows, a passing local container environment and an
approved implementation plan. The recommendation does not authorize Stage 2B
implementation by itself.

## 16. Confirmation of no production deployment

No production deployment, production migration, production data access, image
publication, repository visibility change or release occurred. The milestone tag is a
development milestone only. All database operations were against local/test databases,
with synthetic fixtures only.
