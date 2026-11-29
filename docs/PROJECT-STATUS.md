# Project Status

**Project:** ADCMS
**As of:** 2026-11-28
**Current stage:** **Stage 1B — local implementation complete; GitHub remote blocked**
**Last accepted stage:** Stage 1A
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
| CI/security/release workflows | ✅ Local actionlint pass |
| GitHub remote push | ⛔ **BLOCKED** (existing repo is public) |
| GitHub Actions execution | ⛔ **BLOCKED** (no remote) |
| GHCR publication | ⛔ **BLOCKED** (no private remote) |
| Business modules / auth / DB models | ⛔ Not started (by design) |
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
- Dashboard data is **synthetic/illustrative** and labelled; authentication, RBAC,
  branch enforcement and all business modules remain unimplemented.
- Desktop metrics: sidebar 300px (0.1794 of 1672), header 67px, 6 KPI cards; mobile
  page has no horizontal overflow.
- Visual evidence: `docs/evidence/ui-baseline-v1/`.

## 3. Verification highlights

| Check | Result |
| --- | --- |
| Node 24 unit/API tests | 40 passed |
| Integration tests | 2 passed |
| Playwright (host + containers) | 5 + 5 passed |
| Docker smoke/outage/persistence | Pass |
| Graceful shutdown (web/API/worker) | Exit code 0 |
| Image scans (all severities) | 0 findings |
| Dockerfile config scan | 0 findings |
| Dependency audit (full / prod) | 0 high/critical; 2 moderate dev-only / 0 |
| linux/amd64 images | Built and executed under emulation |
| Branding checksum | Matches original |

Exact evidence: `evidence/stage-1b/`.

---

## 4. Blockers and advisories

1. **GitHub remote blocked:** `mitayag/adcms` exists but is **public** and empty.
   Pushing or changing visibility requires explicit owner authorization. See
   `deployment/GITHUB-REPOSITORY-SETUP.md`. No remote, Actions run or GHCR image exists.
2. **Stage 2A Prisma/Alpine validation:** runtime images use Alpine (musl). Prisma is not
   in the Stage 1B runtime image; Stage 2A must verify Prisma musl/OpenSSL support or
   switch the API runtime to a minimal Debian image with documented exceptions.
3. **Two moderate dev-only dependencies** (`glob`, `minimatch`) remain through Jest/Nest
   CLI; production dependency audit is clean.
4. Business policies (fees, holds, refunds, retention, RTO/RPO) remain unresolved.
5. Proposed requirements FR-036 and FR-076–FR-080 remain unapproved for 1.0.
6. Legal/privacy review remains required; no production readiness is claimed.
7. No TLS, VM hardening, backups, migrations, rollback or production monitoring.

---

## 5. Next steps

1. Owner authorizes or declines making `mitayag/adcms` private and pushing Stage 1B.
2. Owner authorizes **Stage 2A** only after the Stage 1B decision.
3. Stage 2A adds the database schema/migration framework and the controlled migration
   job; it must not add business tables beyond the authorized Stage 2A scope.

---

## 6. Documentation health

| Check | Status |
| --- | --- |
| Stage 0/1A/1B required files | ✅ (validated by `pnpm docs:validate` after updates) |
| 114 requirements / RTM coverage | ✅ Preserved |
| Roadmap/deferrals | ✅ Updated |
| No secrets or real patient data | ✅ Scans clean |
| Branding preserved | ✅ Checksums match |
| CI workflows valid | ✅ actionlint |

---

## 7. Change control

Status is updated at each stage boundary. Remote GitHub actions require explicit owner
authorization. Requirements, scope and architecture changes follow
`requirements/REQUIREMENTS-CHANGE-LOG.md`, `AGENTS.md`, and ADR supersession.
