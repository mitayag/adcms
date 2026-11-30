# Project Status

**Project:** ADCMS
**As of:** 2026-11-30
**Current stage:** **Stage 2B — FORMALLY CLOSED WITH ADVISORIES; Stage 2C not authorized**
**Last accepted stage:** Stage 2B (Stage 1B/2A remain synchronized)
**Release target:** 1.0.0
**Requirements baseline:** 0.3
**Foundation version:** 0.1.0-stage1b

---

## 1. Snapshot

| Dimension | Status |
| --- | --- |
| Documentation baseline (Stage 0) | ✅ Complete |
| Requirements (81 FR + 33 NFR) | ✅ Preserved and traced |
| Monorepo / application foundations | ✅ Stage 1A |
| Node.js 24.22.3 / Prisma 7 compatibility | ✅ Resolved and verified |
| Docker images (web/API/worker/dev) | ✅ Built, non-root, scanned clean |
| Compose development/test/production-like | ✅ Validated locally |
| PostgreSQL 17.12 / Redis 7.4.12 | ✅ Pinned; internal; persistence verified |
| API dependency readiness/outage recovery | ✅ Verified |
| Worker lifecycle/health (no jobs) | ✅ Verified |
| Container tests/E2E/graceful shutdown | ✅ Pass |
| UI Design Baseline v1.0 | ✅ Dashboard visual baseline implemented at `/dashboard` (synthetic preview) |
| Container vulnerability scan | ✅ 0 at all severities |
| SBOMs | ✅ SPDX generated |
| CI/security/release workflows | ✅ Main CI and Security green on the closure baseline |
| GitHub remote synchronization | ✅ `mitayag/adcms` `main` pushed; no visibility change |
| GitHub Actions execution | ✅ CI and Security success |
| GHCR publication | ⛔ Not performed (no release authorization) |
| Database schema/migrations/roles | ✅ Stage 2A + 2B — 41 tables, 11 enums, 7 migrations; 84 regression tests |
| Business modules | ⛔ Not started (by design) |
| Stage 2B implementation | ✅ Authentication, MFA, RBAC, branch scope, audit, bootstrap and screens committed |
| Independent Stage 2B review | ✅ **ACCEPTED WITH ADVISORIES** |
| Stage 2B formal closure | ✅ **FORMALLY CLOSED WITH ADVISORIES** |
| Stage 2B GitHub synchronization | ✅ main pushed; CI and Security success |
| Stage 2B milestone tag | ✅ `stage-2b-v1.0.0` |
| Stage 2C / Stage 2P implementation | ⛔ Not authorized |
| VM/staging/production deployment | ⛔ Not performed |

---

## 2. Completed in Stage 1B

- Node 24 LTS remediation and full regression under Node 24.22.3.
- Multi-stage Dockerfiles for web, API, worker and development; OCI labels, pinned
  base images, non-root UID/GID 1001, healthchecks, signal-forwarding entrypoint.
- Compose base + development/test/production-like overlays; internal data network;
  no PostgreSQL/Redis public ports; resource limits; Nginx proxy.
- Real PostgreSQL `SELECT 1` and Redis `PING` readiness probes; liveness/readiness
  separation; no restart loops on dependency outage.
- Worker HTTP health with Redis status and explicit `jobProcessingReady:false`.
- Persistence, outage/recovery, network isolation, public-port, non-root, secret and
  graceful-shutdown tests.
- Trivy image scans (0 all severities), Dockerfile config scan (0), SBOM generation,
  dependency audits (0 high/critical, 0 production).
- Active CI, security and gated GHCR workflows; actionlint passes.
- ADR-010, ADR-011, local Docker/GitHub/registry/security docs, Stage 1B report and
  evidence.

---

## 2.1 UI Design Baseline v1.0

- Approved image preserved at `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`
  (1672×941; SHA-256 `5d6c967f…8876c6`).
- Source of truth: `docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md`.
- Design system/component standards/acceptance/traceability documents created.
- `/dashboard` implements the approved shell, header, sidebar, KPI row, appointment
  table, quick actions, pending reservations and weekly chart.
- Dashboard data is **synthetic/illustrative** and labelled. Stage 2B authentication,
  RBAC and branch enforcement now protect the dashboard; business data and modules remain
  unimplemented.
- Desktop metrics: sidebar 300px (0.1794 of 1672), header 67px, 6 KPI cards; mobile
  page has no horizontal overflow.
- Visual evidence: `docs/evidence/ui-baseline-v1/`.

## 2.2 Stage 2A/2B — database foundation

- Prisma schema: 41 models / 11 enums; seven migrations: init, updated_at defaults,
  remaining defaults, two Stage 2A acceptance-remediation migrations and two Stage 2B
  identity/re-authentication migrations. Stage 2A alone was 40 models / 5 migrations;
  Stage 2B adds the MFA recovery table and session/re-auth fields.
- PostgreSQL 17.12 applied; local schema up to date; drift check reports no difference.
- DB integrity: appointment GiST exclusion, composite branch FKs, financial checks,
  primary-branch partial uniques, NULL-safe setting uniqueness, case-insensitive keys,
  cross-branch/patient/provider guards, posted-refund and invoice-line immutability.
- Roles: `adcms_app` runtime (deny-by-default; no schema CREATE; no append-only
  UPDATE/DELETE), `adcms_migrator` DDL, `adcms_local` bootstrap-only superuser.
- Synthetic seed: 2 branches / 5 users / 3 patients / 3 appointments / 1 invoice /
  1 payment / 1 HMO claim; repeatable.
- API runs as `adcms_app`; worker has no DB URL. Migration image runs as a one-shot
  UID 1001 `tools` profile service and scans clean.
- Database suite: 84/84 tests passed (fresh migrate, repeat deploy, drift, constraints,
  branch rejection, decimal/timezone, transaction rollback, backup/restore, seed repeatability, privileges).
- Evidence: `docs/evidence/stage-2a-acceptance/`; report:
  `docs/reports/STAGE-2A-ACCEPTANCE-REVIEW.md` (completion report retained with addendum).

## 2.3 Stage 2B — authentication, authorization, RBAC and audit

- Formally closed with advisories; independent acceptance review retained at
  `docs/reports/STAGE-2B-ACCEPTANCE-REVIEW.md`.
- Argon2id passwords; opaque hashed sessions; idle/absolute expiry; CSRF; Redis-backed
  login/MFA rate limiting and lockout; TOTP MFA with encrypted secrets, hashed single-use
  recovery codes and replay rejection; password re-authentication for sensitive actions.
- 87 permission keys and five roles; deny-by-default guards; session-derived branch scope;
  cross-branch permission and object-level IDOR checks; append-only audit.
- Login, MFA, account, user/role/audit administration and 403 screens use the approved UI
  tokens; the dashboard is protected and logout is functional.
- Local synthetic administrator bootstrap is idempotent; no password is committed or
  printed; local admin MFA is disabled only for first-login enrollment.
- Security suite 42/42, database suite 84/84, host Playwright 12/12, authenticated
  external Playwright 11/12 with one documented host-specific visual skip.
- Closure evidence: `docs/evidence/stage-2b/`, `docs/evidence/stage-2b-acceptance/`,
  `docs/evidence/stage-2b-closure/`; formal report:
  `docs/reports/STAGE-2B-FORMAL-CLOSURE-REPORT.md`.
- Advisories remain for audit transactional outbox, production TLS/Secure cookies,
  session cleanup, password reset, accessible re-auth modal, complete Stage 2C navigation,
  key rotation/secret management and owner policy sign-off.

## 3. Verification highlights

| Check | Result |
| --- | --- |
| Node 24 unit/API tests | 44 passed |
| Integration tests | 2 passed |
| Stage 2B API security suite | 42/42 passed |
| Playwright host suite | 12/12 passed (incl. visual regression) |
| Authenticated external Playwright | 11 passed; 1 host-specific visual skip |
| Database suite | 84/84 passed (41 tables, 7 migrations) |
| Documentation validation | 99/99 artifacts; 0 broken links |
| Docker smoke/outage/persistence | Pass |
| Graceful shutdown (web/API/worker) | Exit code 0 |
| Image scans | 0 critical/high for web/API/worker/migrate |
| Dockerfile config scan | 0 findings |
| Dependency audit (full / prod) | 0 high/critical; 2 moderate dev-only / 0 |
| GitHub CI / Security | Success on the Stage 2B closure baseline |
| Branding checksum | Matches original |

Exact evidence: `evidence/stage-1b/`, `evidence/stage-2a/`,
`evidence/stage-2a-acceptance/`, `evidence/stage-2b/`,
`evidence/stage-2b-acceptance/`, `evidence/stage-2b-closure/`.

---

## 4. Blockers and advisories

1. **GitHub repository is public:** `mitayag/adcms` is synchronized but remains public.
   Do not change visibility, publish images or deploy without fresh owner authorization.
2. **Stage 2C is not authorized:** branding/shell/navigation remains the next stage only
   after explicit authorization.
3. **Stage 2P plan is proposed, not authorized:** `docs/plans/STAGE-2P-PRIVACY-FOUNDATION-PLAN.md`
   is a planning baseline; no privacy module or retention job is implemented.
4. **Stage 2B advisories:** transactional audit outbox; production TLS/Secure cookies;
   expired-session cleanup; password reset/self-service recovery; accessible re-auth
   modal; complete permission-aware navigation/branch selector (Stage 2C); encryption-key
   rotation/secret-manager integration; owner policy sign-off.
5. **Two moderate dev-only dependencies** (`glob`, `minimatch`) remain through Jest/Nest
   CLI; production dependency audit is clean.
6. Business policies (fees, holds, refunds, retention, RTO/RPO) remain unresolved.
7. Proposed requirements FR-036 and FR-076–FR-080 remain unapproved for 1.0.
8. Legal/privacy review remains required; no production readiness or legal compliance is
   claimed.
9. No TLS, VM hardening, production backups, production migration rehearsal or monitoring.

---

## 5. Next steps

1. Keep Stage 2B closed; do not reopen or roll into Stage 2C without authorization.
2. Address medium/low Stage 2B advisories in their scheduled stages.
3. Obtain owner/DPO/legal decisions for the proposed Stage 2P privacy foundation before
   any Stage 3B patient data collection.
4. Do not start Stage 2C or implement Stage 2P without explicit authorization.

---

## 6. Documentation health

| Check | Status |
| --- | --- |
| Stage 0/1A/1B/2A/2B required files | ✅ 99/99 validated by `pnpm docs:validate` |
| 114 requirements / RTM coverage | ✅ Preserved |
| Roadmap/deferrals | ✅ Updated |
| No secrets or real patient data | ✅ Scans clean |
| Branding preserved | ✅ Checksums match |
| CI workflows valid | ✅ actionlint and GitHub CI/Security green |

---

## 7. Change control

Status is updated at each stage boundary. Remote GitHub actions require explicit owner
authorization. Requirements, scope and architecture changes follow
`requirements/REQUIREMENTS-CHANGE-LOG.md`, `AGENTS.md`, and ADR supersession.
