# Local Runtime Verification Report

**Project:** Alejandrino Dental Clinic Management System (ADCMS)
**Date:** 2026-11-28
**Scope:** Start and verify the existing Stage 1B implementation only
**Status:** **RUNNING WITH ADVISORIES**
**Stage boundary:** Stage 2 development was **not** performed.

---

## 1. Executive summary

The implemented Stage 1B system is running locally in detached Docker Compose mode:

- Frontend: **`http://localhost:8080`**
- API: **`http://localhost:8080/api/v1`**
- OpenAPI: **`http://localhost:8080/api/v1/docs`**
- Health: **`http://localhost:8080/api/v1/health`**
- Local network (optional): **`http://10.56.45.191:8080`**

All six containers are **healthy** with `restart: unless-stopped`. PostgreSQL and Redis
are internal-only. The API readiness probe confirms live PostgreSQL and Redis
connections.

**Browser verification passed for the implemented surface** (landing page, logo,
responsive layout, health/readiness, OpenAPI, CORS, same-origin API fetch, worker
health). However, the task's administrator/login/dashboard/business-module acceptance
criteria **cannot be met**: Stage 1B does not implement authentication, users, a
dashboard, business database models, migrations, seeds or business modules. No such
functionality was fabricated.

---

## 2. Repository and runtime

| Item | Value |
| --- | --- |
| Branch | `main` |
| HEAD at verification | `50bfd23` — `docs: record Stage 1B baseline commit reference` |
| Working tree | Clean before runtime remediation; runtime remediation/report changes now uncommitted |
| Remotes | None (GitHub remote remains blocked by the existing public repo) |
| Host | macOS 27.0.1, Apple Silicon arm64 |
| Docker Engine | `29.7.2` |
| Docker Compose | `v5.5.0` |
| Docker Buildx | `v0.36.1-desktop.1` |
| Container runtime Node | `24.22.3` |
| Host Node (installed) | `26.8.1`; project commands were run with a local Node `24.22.3` binary to match `.nvmrc` |
| pnpm | `11.24.0` |

### Stage 1B advisories relevant to local execution

1. Port `3000` is occupied by an unrelated Docker Desktop-owned service. It was **not**
   stopped or modified. ADCMS uses the existing production-like proxy port **8080**.
2. Authentication, RBAC, users and the dashboard are not implemented until Stage 2B.
3. No migrations, seeds or business tables exist until Stage 2A/3.
4. GitHub remote push/Actions/GHCR remain blocked by the existing public
   `mitayag/adcms` repository.
5. Local Docker validation does not prove production Linux VM/TLS/backup readiness.

---

## 3. Environment configuration

Secure local files (ignored by Git, mode 0600):

- `secrets/local-runtime.env` — PostgreSQL/Redis passwords, image tags, proxy/CORS origin.
- `secrets/local-runtime-credentials.txt` — infrastructure credentials and an explicit
  statement that **no administrator account exists**.

Configuration source:

- `compose.yaml` + `compose.production.yaml`
- `.env.production.example` as the template
- `PUBLIC_ORIGIN=http://localhost:8080`
- Project name: `adcms-local`

No production credentials or real patient data were used. Secrets are not tracked by
Git.

---

## 4. Startup sequence performed

1. Validated Compose configuration:
   `docker compose -p adcms-local --env-file secrets/local-runtime.env -f compose.yaml -f compose.production.yaml config`
2. Checked host ports. **3000 occupied** by an unrelated service; **8080 free**.
3. Reused the existing Stage 1B images (`adcms-*:0.1.0-stage1b`).
4. Started PostgreSQL and Redis; waited for health.
5. Started API, web, worker and proxy.
6. Verified all containers healthy.
7. **Database migrations:** none exist (no migrations directory; model-free Prisma
   schema). Nothing was applied.
8. **Seed/reference data:** no seed procedure or business models exist. Nothing was
   created.
9. Verified readiness, browser UI, worker, and security scans.

No destructive database reset, volume deletion, overwrite or migration was performed.

---

## 5. Docker service status

| Service | Image | Status | Health | Published port |
| --- | --- | --- | --- | --- |
| `adcms-local-postgres-1` | `postgres:17.12-bookworm` (digest pinned) | Running | healthy | none |
| `adcms-local-redis-1` | `redis:7.4.12-bookworm` (digest pinned) | Running | healthy | none |
| `adcms-local-api-1` | `adcms-api:0.1.0-stage1b` | Running | healthy | none |
| `adcms-local-web-1` | `adcms-web:0.1.0-stage1b` | Running | healthy | none |
| `adcms-local-worker-1` | `adcms-worker:0.1.0-stage1b` | Running | healthy | none |
| `adcms-local-proxy-1` | `nginx:1.31.10-alpine` (digest pinned) | Running | healthy | `0.0.0.0:8080` |

All services use `restart: unless-stopped`. The stack runs detached and remains
available after the terminal/session ends as long as Docker Desktop is running.

Persistent volumes:

- `adcms-local_postgres-data`
- `adcms-local_redis-data`

Evidence: `docs/evidence/local-runtime-verification/docker-status.txt`,
`volumes.txt`.

---

## 6. Application URLs

| Purpose | URL | Status |
| --- | --- | --- |
| Frontend | `http://localhost:8080` | 200 |
| Local network (optional, unauthenticated) | `http://10.56.45.191:8080` | Bind on all interfaces |
| Web health | `http://localhost:8080/api/health` | 200 |
| API base | `http://localhost:8080/api/v1` | — |
| API liveness | `http://localhost:8080/api/v1/health` | 200 |
| API readiness | `http://localhost:8080/api/v1/health/ready` | 200 |
| OpenAPI UI | `http://localhost:8080/api/v1/docs` | 200 |
| OpenAPI JSON | `http://localhost:8080/api/v1/docs-json` | 200 |
| Proxy health | `http://localhost:8080/healthz` | 200 |

`http://localhost:3000` was **not used** because it is occupied by an unrelated local
service. No database, Redis or worker port is exposed.

Evidence: `runtime-urls.txt`, `browser-verification.json`.

---

## 7. Database migration and schema status

| Check | Result |
| --- | --- |
| PostgreSQL connection | PASS — API readiness `database.status = "up"`; `psql` works |
| Redis connection | PASS — API readiness `redis.status = "up"`; worker `PING` up |
| Extensions | `btree_gist 1.7`, `plpgsql 1.0` |
| Business tables | **None** (`Did not find any relations`) |
| Migrations | **None exist** (`packages/database/prisma/migrations` absent) |
| Seed/demo data | **None** (no seed procedure, no business models) |
| Schema | Prisma schema is intentionally model-free for Stage 1B |

No migration was applied and no table/data was created. Stage 2A is required for the
database foundation and controlled migration job.

Evidence: `database-status.txt`, `migrations-seeds-status.txt`.

---

## 8. Administrator account availability

**No administrator account exists.**

- Authentication, RBAC, sessions and user management are **not implemented in Stage 1B**.
- `/login` returns **404** (custom “Page not found”).
- No `users` table exists (`to_regclass('public.users')` is null).
- No password was created or reset.
- `secrets/local-runtime-credentials.txt` contains only PostgreSQL/Redis infrastructure
  credentials and explicitly states the administrator gap.

Creating an administrator would require Stage 2B authentication/user work, which is
outside this task and explicitly excluded.

Evidence: `admin-status.txt`, `login-not-implemented.png`.

---

## 9. Implemented and accessible modules

### Implemented and working

- Branded responsive landing page.
- Original clinic logo (checksum verified).
- Web liveness `/api/health`.
- API liveness `/api/v1/health`.
- API readiness with real PostgreSQL `SELECT 1` + Redis `PING`.
- OpenAPI UI and JSON.
- Same-origin browser-to-API communication through the proxy.
- CORS for `http://localhost:8080`.
- Worker process health (internal) with no jobs.
- PostgreSQL/Redis health, persistence and internal-only networking.
- Security headers; no `X-Powered-By`.

### Not yet implemented

Login, administrator authentication, dashboard, navigation/sidebar, patients,
appointments, reservation queue, services, billing, HMO, reports, user management,
settings, account, logout, protected pages, and all database-backed business operations.

These routes return **404** and are intentionally absent in Stage 1B.

---

## 10. Functional test results

| Area | Result |
| --- | --- |
| Frontend loads | PASS — 200 |
| Heading/title | PASS — “Alejandrino Dental Clinic Management System” |
| Logo renders | PASS — 1730×831, accessible alt text, checksum matches |
| Responsive mobile | PASS — 375px width, no horizontal overflow |
| Web health | PASS — 200 |
| API liveness | PASS — 200 |
| API readiness | PASS — 200, DB/Redis `up` |
| OpenAPI | PASS — 200 |
| Browser same-origin API fetch | PASS — 200, `status: ok` |
| CORS | PASS — allow-origin `http://localhost:8080`, credentials true |
| Worker liveness | PASS — 200 internal |
| Worker readiness | PASS as designed — 503, `registeredJobs:0`, `jobProcessingReady:false` |
| Login page | **NOT IMPLEMENTED** — 404 |
| Admin authentication | **NOT IMPLEMENTED** |
| Dashboard | **NOT IMPLEMENTED** — 404 |
| Navigation/modules | **NOT IMPLEMENTED** — 404 |
| Logout | **NOT IMPLEMENTED** |
| Protected pages | **NOT APPLICABLE** — no auth |
| Database-backed operations | **NOT IMPLEMENTED** — no schema/endpoints |

Evidence: `functional-matrix.txt`, `browser-verification.json`.

---

## 11. Browser verification results

Performed with Playwright Chromium against `http://127.0.0.1:8080`.

| Check | Result |
| --- | --- |
| Landing page HTTP | PASS 200 |
| H1 identity | PASS |
| Original logo | PASS |
| Desktop screenshot | Captured |
| Mobile screenshot | Captured |
| Landing console errors | **0** |
| Page errors | **0** |
| HTTP 5xx responses | **0** |
| Route-probe console 404s | 13 — expected 404s from probing unimplemented modules |
| API docs screenshot | Captured |
| Login-not-implemented screenshot | Captured |
| Browser verification (implemented surface) | **PASS** |

**Not captured:** dashboard/module screenshots, because those pages do not exist.
No passing result is claimed for them.

Screenshots:

- `docs/evidence/local-runtime-verification/landing-desktop.png`
- `docs/evidence/local-runtime-verification/landing-mobile.png`
- `docs/evidence/local-runtime-verification/api-docs.png`
- `docs/evidence/local-runtime-verification/login-not-implemented.png`

---

## 12. Issues encountered and resolutions

| Issue | Resolution |
| --- | --- |
| Host port 3000 occupied by an unrelated service | Used the existing production-like proxy on **8080**; unrelated service untouched |
| Landing page displayed `http://localhost:4000/api/v1/health` | Changed to same-origin `/api/v1/health`; rebuilt/redeployed web |
| Landing page/not-found labels said Stage 1A | Updated to Stage 1B; updated the web test |
| Running API/worker containers predated final rebuilt images | Recreated application containers on current image IDs |
| No administrator/login/dashboard/modules | **Not implemented**, not a runtime defect; not fabricated |
| No migrations/seeds | **No migrations/models exist**; Stage 2A required |
| GitHub remote blocked | Existing public repository; not pushed |

---

## 13. Modified files during runtime remediation

Tracked source changes (uncommitted):

- `packages/shared/src/constants.ts` — Stage 1B label.
- `apps/web/app/page.tsx` — same-origin API URL and Stage 1B text.
- `apps/web/app/not-found.tsx` — Stage 1B text.
- `apps/web/test/page.test.tsx` — Stage 1B expectation.
- `scripts/verify-local-runtime.mjs` — new browser verification script.

New verification artifacts (uncommitted):

- `docs/reports/LOCAL-RUNTIME-VERIFICATION-REPORT.md`
- `docs/evidence/local-runtime-verification/*` (screenshots, JSON, logs)
- Regenerated `docs/evidence/stage-1b/scans/*` and `sbom/*`; updated
  `docs/evidence/stage-1b/image-inventory.txt`.

Ignored local files (never committed):

- `secrets/local-runtime.env`
- `secrets/local-runtime-credentials.txt`

No secrets or patient data are in tracked files.

---

## 14. Outstanding advisories and limitations

1. **No authentication, administrator, dashboard or business modules.** Stage 2B and
   later stages are required. Acceptance criteria 5 and 6 are **not met** by design.
2. **No migrations, seed data or business tables.** Stage 2A/3 required.
3. **GitHub remote/Actions/GHCR remain blocked** by the existing public `mitayag/adcms`
   repository; no push was performed.
4. **HTTP only locally**; no TLS. Production HTTPS is future work.
5. **LAN exposure** (`10.56.45.191:8080`) is optional and unauthenticated. Do not use
   with sensitive data; the application currently has no patient data.
6. Host Node is 26.8.1; project runtime is 24.22.3. Project commands were executed with
   Node 24.22.3. Stage 2A must confirm Prisma/musl support.
7. Images were built with OCI revision `db8b8f3` (pre-Stage-1B commit); release builds
   should pass the final commit SHA.
8. Persistent volumes are not backups; no backup/restore/DR was implemented.

---

## 15. Startup and shutdown commands

Project name: `adcms-local`; env file: `secrets/local-runtime.env`.

### Start

```bash
docker compose -p adcms-local \
  --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml up -d
```

### Stop (preserves volumes)

```bash
docker compose -p adcms-local \
  --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml stop
```

### Restart

```bash
docker compose -p adcms-local \
  --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml restart
```

### Status

```bash
docker compose -p adcms-local \
  --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml ps
```

### Logs

```bash
docker compose -p adcms-local \
  --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml logs -f --tail=100 api
# replace api with web|worker|postgres|redis|proxy
```

### Full removal (destructive; not executed)

```bash
# Only if intentionally discarding local data:
docker compose -p adcms-local \
  --env-file secrets/local-runtime.env \
  -f compose.yaml -f compose.production.yaml down --volumes
```

The system is intentionally **left running** in detached mode.

---

## 16. Acceptance criteria assessment

| # | Criterion | Status |
| --- | --- | --- |
| 1 | Application is running | **MET** |
| 2 | Frontend accessible in browser | **MET** — `http://localhost:8080` |
| 3 | Backend API responds | **MET** |
| 4 | Database connected and migrations applied | **PARTIAL** — connected and healthy; **no migrations/schema exist** |
| 5 | Administrator can authenticate | **NOT MET** — authentication not implemented |
| 6 | Implemented modules accessible | **PARTIAL** — landing/health/OpenAPI accessible; business modules not implemented |
| 7 | Browser verification performed | **MET** — implemented surface PASS |
| 8 | Application remains running | **MET** |

---

## 17. Final classification

**System Status:** **RUNNING WITH ADVISORIES**

The implemented Stage 1B containers are healthy and browser-accessible at
`http://localhost:8080`. Browser verification of the implemented surface passed with no
console/page/5xx errors. Administrator authentication, login, dashboard and business
modules are **not implemented** in Stage 1B, so those requested acceptance criteria
remain unmet and require Stage 2B/3+ authorization. No Stage 2 work was performed.
