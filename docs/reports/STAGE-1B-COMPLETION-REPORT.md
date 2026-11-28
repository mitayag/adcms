# Stage 1B Completion Report

**Project:** Alejandrino Dental Clinic Management System (ADCMS)
**Stage:** 1B — Docker Environment, GitHub Repository and CI/CD Foundation
**Date:** 2026-11-28
**Requirements baseline:** 0.3
**Foundation version:** 0.1.0-stage1b
**Related:** `../PROJECT-STATUS.md`, `../deployment/LOCAL-DOCKER-GUIDE.md`, `../security/CONTAINER-SECURITY-BASELINE.md`, ADR-010, ADR-011

---

## 1. Executive summary

Stage 1B is **locally complete**: Node 24 LTS remediation, production-capable Docker
images, PostgreSQL/Redis services, Compose development/test/production-like stacks,
real dependency readiness, worker health, container security scanning, SBOMs, and
CI/security/release workflows are implemented and verified.

- Node `24.22.3` LTS resolves the Prisma 7 compatibility advisory.
- **40 unit/API tests, 2 integration tests, 5 host E2E and 5 container E2E tests pass.**
- Docker smoke, outage/recovery, persistence, non-root, network isolation, port
  restrictions and graceful shutdown all pass.
- **Container scans: 0 vulnerabilities at all severities** for web/API/worker; Dockerfile
  config scan: 0 findings. SPDX SBOMs generated.
- Dependency audit: 0 critical/high; `--prod` graph is fully clean. Two moderate
  dev-only findings remain through Jest/Nest CLI.
- linux/amd64 images build and execute under emulation; no ARM64-only claim is made.
- **GitHub remote, Actions execution and GHCR publication are BLOCKED**: existing
  `mitayag/adcms` is a **public** repository. No push or visibility change was made.

**Final classification:** **STAGE 1B COMPLETE WITH ADVISORIES** (local infrastructure),
with remote GitHub/Actions/GHCR gates explicitly **BLOCKED**.

---

## 2. Stage 1A baseline verification

| Check | Result |
| --- | --- |
| Git history | `a11f7a6`, `636f355`, `2bb0af1`, `db8b8f3` present |
| Git status before work | Clean |
| Functional / non-functional requirements | 81 / 33 (114 preserved) |
| RTM coverage | 114/114 |
| Stage 1A tests | 33 unit/API, 2 integration, 5 E2E (historical) |
| Dependency audit before | 0 critical/high; 2 moderate dev-only |
| Branding checksums | Original PNG/JPG and served PNG matched |
| Docker daemon | Installed but stopped at discovery; started locally |
| GitHub | `gh` authenticated as `mitayag`; no local remote |

Historical results were not substituted for current runs; all suites were re-executed
under Node 24.22.3 and in containers.

---

## 3. Node.js compatibility remediation

- Prisma `7.10.1` engines: `^20.19 || ^22.12 || >=24.0` — Node 26.8.1 was outside the
  published support range.
- Selected Node `24.22.3` (Krypton LTS, 2026-11-10), downloaded from nodejs.org and
  SHA-256 verified. `.nvmrc` and engines `>=24.0.0 <25` updated.
- pnpm `11.24.0` requires Node >=22.13; compatible.
- Next 16.4.6 (`>=20.9`), NestJS 11.2.12 (`>=20`), TypeScript 5.9.3, Jest 30.5.2,
  Vitest 5.1.2 (`^24`), Playwright 1.65.1 (`>=20`) all compatible.
- Full suite under Node 24.22.3: format, lint, typecheck, 40 unit/API, 2 integration,
  5 host E2E, builds, Prisma validation, audit — all pass.
- ADR-010 supersedes the runtime portion of ADR-009.

---

## 4. Selected runtime versions

| Component | Version |
| --- | --- |
| Node.js | `24.22.3` |
| pnpm | `11.24.0` |
| TypeScript | `5.9.3` |
| Next.js / React | `16.4.6` / `19.3.1` |
| NestJS | `11.2.12` |
| Prisma | `7.10.1` |
| PostgreSQL | `17.12-bookworm` |
| Redis | `7.4.12-bookworm` |
| Nginx | `1.31.10-alpine` |
| Trivy | `0.76.2` |
| Gitleaks | `8.30.1` |
| actionlint | `1.7.12` |

---

## 5. PostgreSQL and Redis versions

- **PostgreSQL 17.12-bookworm**, pinned by digest; UTF8/C.UTF-8, UTC, `btree_gist`,
  empty application database. No business tables or migrations.
- **Redis 7.4.12-bookworm**, pinned by digest; password auth, AOF persistence, internal
  network. No BullMQ queues/jobs.
- Both have no published host ports and persistent named volumes.
- Version rationale: ADR-011.

---

## 6. Docker architecture

- Networks: `edge` (proxy/web/API; dev/test worker health) and `internal`
  (`internal: true`; PostgreSQL/Redis/API/worker).
- Only the proxy publishes a port (8080) in production-like mode.
- Dev/test publish loopback-only app/health ports; no DB/Redis ports.
- Volumes: PostgreSQL data and Redis AOF; persistence verified, not backup.
- App containers: non-root 1001:1001, read-only root FS, `cap_drop: ALL`,
  `no-new-privileges`, `init: true`, resource limits, liveness healthchecks.
- Nginx routes `/` and `/api/health` to web, `/api/v1/` to API, `/healthz` local.

---

## 7. Dockerfile implementation

- Build stages: `node:24.22.3-bookworm-slim` pinned by digest, pnpm 11.24.0,
  `pnpm install --frozen-lockfile`.
- Runtime stages: `node:24.22.3-alpine3.24` pinned by digest, npm/npx/corepack removed,
  `apk upgrade` applied, ca-certificates installed.
- Web: Next standalone + static + public assets.
- API/worker: `pnpm deploy --legacy --prod`; source/tests/tsconfigs removed.
- OCI labels: title, description, version, revision, license, vendor.
- PID-1 entrypoint forwards SIGTERM and exits 0 after child shutdown.
- Healthchecks for web/API/worker.
- No secrets, `.env`, tokens or patient files in images.

---

## 8. Docker Compose configurations

| File | Status |
| --- | --- |
| `compose.yaml` | Config valid; internal networks, volumes, limits, required secrets |
| `compose.development.yaml` | Valid; dev image, source mounts, non-root UID 1000, loopback ports |
| `compose.test.yaml` | Valid; isolated project/volumes, loopback 3100/4100/4110 |
| `compose.production.yaml` | Valid; prebuilt images, proxy 8080, no app ports |

Missing `POSTGRES_PASSWORD` fails interpolation with exit 1. No insecure fallback.

---

## 9. Container image sizes

| Image | Native arm64 | linux/amd64 |
| --- | --- | --- |
| web | 305 MB | 310 MB |
| api | 354 MB | 359 MB |
| worker | 261 MB | 266 MB |

Development image is ~2.5 GB (dev dependencies/toolchain) and is not a production image.

---

## 10. Container image architectures

- Native build: `linux/arm64`.
- `linux/amd64` images built with Buildx and executed under emulation; Node reported
  `linux x64 v24.22.3`.
- No multi-architecture claim beyond the actually built architectures.

---

## 11. Container runtime user verification

`docker run … id` and running-container checks:

- web: `uid=1001(adcms) gid=1001(adcms)`
- api: `uid=1001(adcms) gid=1001(adcms)`
- worker: `uid=1001(adcms) gid=1001(adcms)`
- dev: UID 1000 (node), non-root.

---

## 12. Network and port verification

- PostgreSQL/Redis: `HostConfig.PortBindings = {}`; only `internal` network.
- Production-like: only proxy 8080 published; web/API/worker/DB/Redis unpublised.
- Test: 3100/4100/4110 bound to 127.0.0.1 only.
- Dev: 3300/4300/4310 bound to 127.0.0.1 only.
- No privileged containers, host networking or Docker socket mounts.

---

## 13. Database connectivity results

- API readiness performs a real PostgreSQL `SELECT 1` via `pg`.
- With the test stack up, `/api/v1/health/ready` returns `200` and
  `database.status = "up"`.
- Stopping PostgreSQL makes readiness `503`; liveness stays `200`; restart recovers to
  `200`.

---

## 14. Redis connectivity results

- API readiness performs a real Redis `PING` via `ioredis`.
- `redis.status = "up"` with the stack up; stopping Redis makes readiness `503`;
  restart recovers to `200`.
- Worker reports Redis connectivity separately and never claims job processing.

---

## 15. Health and readiness results

| Service | Liveness | Readiness |
| --- | --- | --- |
| Web | `/api/health` 200 | no dependency claim |
| API | `/api/v1/health` 200 | 200 when DB+configured Redis up; 503 otherwise |
| Worker | `/health` 200 | `/ready` always 503; `jobProcessingReady:false`, `registeredJobs:0` |

Docker healthchecks use liveness; dependency failure does not restart-loop the API.

---

## 16. Dependency failure and recovery results

Executed against the isolated test project:

1. Initial readiness 200.
2. PostgreSQL stopped → readiness 503, liveness 200.
3. PostgreSQL started → readiness 200.
4. Redis stopped → readiness 503, liveness 200.
5. Redis started → readiness 200.

Result: PASS.

---

## 17. Persistence verification

- Created a temporary `stage1b_persistence_marker` table in the **test-only** database.
- Restarted PostgreSQL container without deleting its volume → marker present.
- Set a synthetic Redis key; restarted Redis → key present (AOF).
- Cleaned up the marker/key and re-verified API readiness.
- Result: PASS. Persistent volumes are explicitly **not** backups.

---

## 18. Test execution results

| Suite | Result |
| --- | --- |
| Unit/API (Node 24) | **40 passed** |
| Integration | **2 passed** |
| Host Playwright | **5 passed** |
| Container Playwright | **5 passed** |
| Docker smoke | PASS |
| Outage/recovery | PASS |
| Persistence | PASS |
| Graceful shutdown | PASS (web/API/worker exit 0) |
| Compose config (4 profiles) | PASS |
| Linux/amd64 build/run | PASS |

No tests were skipped or weakened.

---

## 19. Container security scan results

- Trivy 0.76.2, all severities:
  - web `{}` (0)
  - api `{}` (0)
  - worker `{}` (0)
- Critical/high: 0.
- Linux/amd64 critical/high: 0.
- Dockerfile config scan: 0 findings.
- Initial Debian-slim findings (1 critical `will_not_fix`, 44 high) and npm-bundled
  `undici`/`brace-expansion` findings were remediated by the Alpine runtime, npm removal
  and `apk upgrade`; no suppression was used.
- SBOMs: SPDX JSON for each image.

---

## 20. Dependency vulnerability results

| Graph | Critical | High | Moderate | Low | Info |
| --- | --- | --- | --- | --- | --- |
| Full | 0 | 0 | 2 | 0 | 0 |
| Production (`--prod`) | 0 | 0 | 0 | 0 | 0 |

The 2 moderate findings are dev-only Jest/Nest CLI transitives (`glob`, `minimatch`).

---

## 21. SBOM and image metadata

- SPDX SBOMs: `docs/evidence/stage-1b/sbom/{web,api,worker}.spdx.json`.
- OCI labels include version `0.1.0-stage1b`, revision `db8b8f3` (Git revision at build
  time), title/description/vendor/license.
- Local image IDs and architectures: `docs/evidence/stage-1b/image-inventory.txt`.
- No registry digest exists because no image was published.

---

## 22. GitHub repository status

| Item | Value |
| --- | --- |
| Authenticated account | `mitayag` (Marlon Tayag) |
| Proposed repo | `mitayag/adcms` |
| Existing visibility | **PUBLIC** |
| Contents | Empty |
| Local remotes | None |
| Push | **NOT PERFORMED** |
| Visibility change | **NOT PERFORMED** |

**BLOCKED:** Stage 1B requires a private repository. The existing public repository was
not created/configured by this work. Explicit owner authorization is required to make it
private and push, or to choose another private repository. Exact commands are in
`docs/deployment/GITHUB-REPOSITORY-SETUP.md`.

---

## 23. GitHub Actions execution results

- Workflows `ci.yml`, `security.yml`, `release.yml` implemented.
- `actionlint 1.7.12` passes locally.
- **No GitHub Actions run exists** because no remote was established.
- Local actionlint is **not** evidence of a successful GitHub run.

---

## 24. GHCR publication status

- Release workflow prepared with multi-arch builds, commit/foundation tags,
  SBOM/provenance and `packages: write`.
- **No GHCR login, image publication or digest exists.**
- Publication remains blocked until a private repository and explicit authorization
  exist. No URL or digest was fabricated.

---

## 25. Requirements traceability updates

- 114 requirements preserved; 114/114 RTM rows remain.
- NFR-016/017/022/024/027/030/031: implemented and verified locally.
- NFR-018/019/020/021/025/033: in progress/partial; remote/VM/rollback/DR not complete.
- NFR-023/028/029/032 and business requirements remain not started.
- No functional business requirement was marked implemented.
- Detailed statuses/evidence are in `docs/requirements/RTM.md`.

---

## 26. Documentation changes

Updated: README, AGENTS, CHANGELOG, PROJECT-STATUS, PROJECT-ROADMAP, RTM,
RISK-REGISTER, LOCAL-DEVELOPMENT-GUIDE, DEPENDENCY-INVENTORY, DEVELOPMENT-STANDARDS,
IMPLEMENTATION-PLAN, STAGE-ACCEPTANCE-CRITERIA, DOCKER-ARCHITECTURE, DEPLOYMENT-GUIDE,
CI-CD-DESIGN, ENVIRONMENT-CONFIGURATION, BACKUP-RESTORE-PLAN, TEST-CASE-INVENTORY.

Created: ADR-010, ADR-011, LOCAL-DOCKER-GUIDE, GITHUB-REPOSITORY-SETUP,
CONTAINER-REGISTRY-GUIDE, CONTAINER-SECURITY-BASELINE, this report and Stage 1B
evidence (including SBOMs/scans).

---

## 27. Git commit references

- **Stage 1B baseline commit:** `7f0b38c` (full hash
  `7f0b38c7f1ac54d15be347a84fec43836276c86f`), message:
  `feat: establish ADCMS Stage 1B Docker and GitHub CI foundation`
- The commit is local only; no remote push occurred.
- This hash was recorded in a small follow-up documentation commit so the baseline hash
  remains stable.

---

## 28. Remaining advisories

1. **GitHub remote/Actions/GHCR blocked** by the existing public repository and missing
   explicit visibility/push authorization.
2. **Prisma on Alpine/musl** must be validated at Stage 2A; Prisma is not in the Stage 1B
   runtime image. Fallback: minimal Debian API runtime with documented exceptions.
3. Image OCI revision label is the pre-Stage-1B Git revision (`db8b8f3`); release builds
   should pass the final commit SHA.
4. Two moderate dev-only audit findings remain (`glob`, `minimatch`).
5. No TLS, VM, DNS, backup, migration, rollback, monitoring or production secrets.
6. Business policy decisions and proposed requirements remain unresolved/unapproved.
7. Local Docker behavior on macOS does not fully prove production Linux host behavior.

---

## 29. Known defects

None known in the local Stage 1B scope. Worker `/ready` is intentionally 503 because no
jobs are registered; this is correct, not a defect. API readiness intentionally requires
a reachable database and configured Redis.

---

## 30. Acceptance blockers

| Blocker | Impact |
| --- | --- |
| Existing `mitayag/adcms` is public and empty; no explicit visibility/push authorization | GitHub remote, Actions execution and GHCR publication cannot be completed |
| Stage 2A Prisma/musl validation pending | Database runtime compatibility not yet proven on the Alpine API image |

All other local Stage 1B gates passed.

---

## 31. Stage 2A readiness assessment

**Ready to start Stage 2A after owner authorization, with advisories.** The repository,
database service, migration framework prerequisites, health/readiness model and CI
foundation are in place. Stage 2A must:

- add the Prisma schema/migration framework and controlled migration job;
- validate Prisma on the Alpine API runtime or switch to a minimal Debian API runtime;
- keep PostgreSQL internal-only and no business tables beyond authorized scope;
- not implement authentication/business modules;
- not deploy to a VM.

GitHub remote integration remains blocked independently of Stage 2A.

---

## 32. Confirmation of prohibited actions not performed

- No business modules, authentication, RBAC, business tables, migrations or patient data.
- No VM provisioning, staging/production deployment, TLS or production secrets.
- No remote GitHub repository creation/push, no visibility change, no force-push.
- No production SSH, self-hosted runner, Docker socket exposure or unrestricted credentials.
- No GHCR login, publication, v1.0.0 release or fabricated digest.
- No secrets, real patient data, dumps, uploads or build artifacts committed.
- No `docker system prune` or broad destructive cleanup; test stacks were removed with
  explicitly scoped project/volume cleanup.

---

## Consolidated validation table

| # | Gate | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Node 24 LTS compatibility | PASS | runtime-node24.txt |
| 2 | Frozen-lockfile install | PASS | command output |
| 3 | Documentation validation | PASS | 77/77 artifacts; 114/114 RTM; 41 links, 0 broken |
| 4 | Formatting | PASS | `pnpm format:check` |
| 5 | Lint | PASS | `pnpm lint` |
| 6 | Type checking | PASS | `pnpm typecheck` |
| 7 | Unit/API tests | PASS — 40 | test logs |
| 8 | Integration tests | PASS — 2 | test logs |
| 9 | Host E2E | PASS — 5 | Playwright |
| 10 | Web/API/worker builds | PASS | build logs |
| 11 | Prisma validation | PASS | `prisma validate` |
| 12 | Compose config (4 profiles) | PASS | compose-validation.txt |
| 13 | Web/API/worker image builds | PASS | build logs |
| 14 | Production-like startup | PASS | docker-test-suite.txt |
| 15 | HTTP health checks | PASS | docker-test-suite.txt |
| 16 | Actual PostgreSQL connectivity | PASS | readiness 200 |
| 17 | Actual Redis connectivity | PASS | readiness 200 |
| 18 | Outage/recovery | PASS | docker-test-suite.txt |
| 19 | Persistent volumes | PASS | docker-test-suite.txt |
| 20 | Internal network isolation | PASS | smoke evidence |
| 21 | No public DB/Redis ports | PASS | smoke evidence |
| 22 | Non-root execution | PASS — UID 1001 | smoke evidence |
| 23 | Graceful shutdown | PASS — exit 0 | docker-test-suite.txt |
| 24 | Branding preservation | PASS | branding-checksums.txt |
| 25 | Container E2E | PASS — 5 | docker-test-suite.txt |
| 26 | Secret scanning | PASS — 0 | scans/evidence |
| 27 | Dependency audit | PASS — 0 high/critical | dependency-audit.txt |
| 28 | Container scans | PASS — 0 all severities | container-scan-summary.txt |
| 29 | Dockerfile config scan | PASS — 0 | container-scan-summary.txt |
| 30 | SBOM generation | PASS | sbom/*.spdx.json |
| 31 | Image metadata/labels | PASS | image-inventory.txt |
| 32 | linux/amd64 build/run | PASS | amd64-build.txt |
| 33 | CI workflow validation | PASS (local) | ci-validation.txt |
| 34 | GitHub remote/push | **BLOCKED** | github-status.txt |
| 35 | GitHub Actions run | **BLOCKED** | no remote |
| 36 | GHCR publication/digest | **BLOCKED** | registry guide |
| 37 | VM staging/production deploy | NOT APPLICABLE/out of scope | — |
| 38 | Backup/restore, migration, rollback | NOT APPLICABLE/out of scope | future stages |

---

## Final classification

**STAGE 1B COMPLETE WITH ADVISORIES.**

Local Docker, PostgreSQL/Redis, container security, tests and CI foundation are complete.
GitHub remote push, GitHub Actions execution and GHCR publication are **BLOCKED** pending
explicit owner authorization for a private repository. This is not a claim of production
readiness.
