# Local Development Guide

**Project:** ADCMS
**Stage:** 1A (development foundation)
**Related:** `../decisions/ADR-009-DEVELOPMENT-TOOLCHAIN.md`, `../deployment/ENVIRONMENT-CONFIGURATION.md`, `../../AGENTS.md`

This guide describes the actual implemented workspace. Stage 1A has no business
features, authentication or database connection; commands that require those are
marked as future.

---

## 1. Required tools

| Tool | Version | Verify |
| --- | --- | --- |
| Node.js | `24.22.3` pinned in `.nvmrc`; engines `>=24.0.0 <25` | `node -v` |
| pnpm | `11.24.0` pinned via `packageManager` | `pnpm -v` |
| Git | 2.x | `git --version` |
| Chromium (Playwright) | Installed by `pnpm exec playwright install chromium` | `pnpm exec playwright --version` |

Docker is optional for host-only development and required for the Docker workflows. A local PostgreSQL/Redis is not required for host-only unit/build work.

---

## 2. Install

```bash
git clone <repository>   # not created in Stage 1A; use the local checkout
cd "Dental Clinic Management System"
pnpm install --frozen-lockfile
```

If the lockfile is out of date because you intentionally changed dependencies, run
`pnpm install` and commit the updated `pnpm-lock.yaml`. Do not use `npm` or `yarn`.

---

## 3. Environment

```bash
cp .env.example .env   # optional; never commit .env
```

All values have safe defaults. The implemented apps validate configuration at
startup and fail fast on invalid values.

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`/`test`/`production` |
| `WEB_PORT` | `3000` | Next.js dev/start |
| `API_PORT` | `4000` | NestJS |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins |
| `LOG_LEVEL` | `info` | API/worker structured logs |
| `APP_TIMEZONE` | `Asia/Manila` | Display/policy time zone |
| `DATABASE_URL` | unset | Reserved for Stage 2A; optional now |
| `WORKER_HEALTH_PORT` | `4100` | Worker health server |
| `WORKER_HEALTH_HOST` | `127.0.0.1` | Worker health bind (containers set `0.0.0.0`) |
| `REDIS_URL` | unset | Reserved for jobs; optional now |

**Never** put server secrets in `NEXT_PUBLIC_*` variables. Browser code imports only
`@adcms/config`; server code imports `@adcms/config/server`.

---

## 4. Start the applications

```bash
pnpm dev
```

This builds shared packages, then runs:

| App | URL | Command |
| --- | --- | --- |
| Web | http://localhost:3000 | `next dev` |
| Web health | http://localhost:3000/api/health | Next route handler |
| API | http://localhost:4000/api/v1 | `nest start --watch` |
| API health | http://localhost:4000/api/v1/health | liveness |
| API readiness | http://localhost:4000/api/v1/health/ready | `503` while DB/Redis unconfigured |
| OpenAPI UI | http://localhost:4000/api/v1/docs | Swagger UI |
| Worker | — | `tsx watch src/main.ts` (no jobs) |

Change ports with `WEB_PORT=3100 API_PORT=4100 CORS_ORIGINS=http://localhost:3100 pnpm dev`.

The API dev runner must remain `nest start --watch` (tsc). `tsx`/esbuild does not emit
decorator metadata and will break NestJS dependency injection.

---

## 5. Workspace structure

```text
apps/
  web/        Next.js App Router, landing page, /api/health
  api/        NestJS /api/v1, health, errors, OpenAPI
  worker/     lifecycle + config validation, no jobs
packages/
  shared/     identity constants, API types, utilities
  validation/ Zod env/config schemas + tests
  config/     public (.) and server-only (./server) entries
  ui/         brand tokens, minimal Badge
  database/   Prisma 7 schema, migrations, seed and database tests
tests/
  integration/ workspace package resolution
  e2e/         Playwright browser smoke tests
scripts/      docs validation, secret scan
docs/         requirements, architecture, security, reports, evidence
```

Packages compile to `dist`; apps resolve workspace packages through package exports.
Build packages before running apps/tests (`pnpm build:packages`, done automatically by
the root scripts).

---

## 6. Validation commands

```bash
pnpm format:check      # Prettier
pnpm lint              # ESLint (flat config)
pnpm typecheck         # strict TypeScript, all workspaces
pnpm test:unit         # Jest (API/worker) + Vitest (web/packages)
pnpm test:integration  # workspace package resolution
pnpm test:e2e          # builds apps, starts web:3200 + API:4200, runs Chromium
pnpm docs:validate     # artifact/requirement/RTM/link checks
pnpm security:secrets  # secret scan over tracked files
pnpm security:audit    # dependency audit
pnpm verify            # docs + secrets + format + lint + types + unit + integration + build
```

Playwright first run:

```bash
pnpm exec playwright install chromium
```

---

## 7. Build

```bash
pnpm build             # packages then web/api/worker
```

Outputs: `packages/*/dist`, `apps/api/dist`, `apps/worker/dist`, `apps/web/.next`.
Start production builds locally with `pnpm --filter @adcms/web start` and
`pnpm --filter @adcms/api start`.

---

## 8. Tests

| Suite | Tool | Location |
| --- | --- | --- |
| Shared/validation/config/UI | Vitest | `packages/*/src/*.test.ts` |
| Web page/health route | Vitest + Testing Library | `apps/web/test` |
| API health/errors/CORS/docs | Jest + Supertest | `apps/api/src/**/*.spec.ts` |
| Worker lifecycle/config | Jest | `apps/worker/src/*.spec.ts` |
| Workspace resolution | Vitest | `tests/integration` |
| Browser smoke/responsive | Playwright | `tests/e2e` |

All tests use synthetic data only. Stage 1A/1B tests cover foundation and container
behavior; business tests are planned in `../testing/TEST-CASE-INVENTORY.md`.

---

## 9. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `EADDRINUSE` on 3000/4000 | Another dev server is running: `lsof -ti tcp:3000 tcp:4000` then stop it, or set `WEB_PORT`/`API_PORT` |
| Nest DI error: `argument Function at index [0]` / dependency undefined | API was started with `tsx`/esbuild or a class was imported as `import type`; use `nest start --watch` and runtime imports for injected classes |
| `Cannot find module '@adcms/config/server'` | Packages not built or `moduleResolution` not `Node16`; run `pnpm build:packages`, do not switch to legacy `Node` resolution |
| Vitest JSX parse error | Ensure `apps/web/vitest.config.mts` uses `@vitejs/plugin-react` |
| Docker web EACCES `.next` | Dev overlay must reset base tmpfs and run as UID 1000 |
| Docker worker health unreachable | Dev/test overlays attach worker to edge for the loopback health port |
| `prisma validate` complains about datasource `url` | Prisma 7 uses `packages/database/prisma.config.ts`; set `DATABASE_URL` in the environment |
| Database migrations/seed | `docker compose ... --profile tools run --rm migrate`; `scripts/seed-dev.sh`; `scripts/test-database.sh` |
| Prisma Node support | Resolved: Node 24.22.3 is within Prisma 7.10.1's supported range |
| Playwright: executable not found | `pnpm exec playwright install chromium` |
| `pnpm format:check` fails after editing docs | Docs are intentionally ignored by Prettier; format code only |
| Frozen install fails after dependency change | Run `pnpm install`, review `pnpm-lock.yaml`, commit it |

---

## 9.1 Docker workflows

```bash
cp .env.development.example .env.development   # dev-only values; never commit
scripts/dev-up.sh                               # web 3300, API 4300, worker 4310
scripts/dev-down.sh
scripts/docker-build.sh
scripts/test-docker.sh                          # isolated test + smoke + outage + persistence + E2E
scripts/container-scan.sh
```

See [Local Docker Guide](../deployment/LOCAL-DOCKER-GUIDE.md). Production-like local
proxy runs on `http://localhost:8080`; it is not a production deployment.

## 10. Evidence

Stage 1A verification evidence is stored under
[`docs/evidence/stage-1a/`](../evidence/stage-1a/):

- `local-smoke-test.txt` — concurrent dev server smoke results
- `landing-desktop.png`, `landing-mobile.png` — responsive screenshots (synthetic)
- `worker-startup.txt` — worker lifecycle log
- `e2e-results.txt` — Playwright summary
- `dependency-audit.txt` — audit counts
- `branding-checksums.txt` — original vs served checksums

No secrets, machine-specific sensitive paths, or real patient data are stored in
evidence.
