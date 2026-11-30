# Docker Architecture

**Project:** ADCMS
**Stage:** 1B/2A — implemented locally
**Status:** Development/test/production-like stacks validated; database foundation and migration job implemented; **no VM deployment**
**Related:** `LOCAL-DOCKER-GUIDE.md`, `CI-CD-DESIGN.md`, ADR-004, ADR-010, ADR-011

---

## 1. Runtime topology

```mermaid
flowchart TB
    U[Local browser] -->|8080 HTTP| PX[adcms-proxy<br/>Nginx]
    PX -->|/| WEB[adcms-web<br/>Next.js standalone]
    PX -->|/api/v1/*| API[adcms-api<br/>NestJS]
    PX -->|/api/health| WEB
    API --> DB[(adcms-postgres<br/>17.12)]
    API --> RD[(adcms-redis<br/>7.4.12)]
    WK[adcms-worker] --> RD
    WK -->|health 4100 internal| WK
    WEB -->|edge network| API
    MJ[adcms-migrate<br/>one-shot tools profile] -->|migrations| DB
```

Only the proxy publishes a port (production-like). PostgreSQL and Redis are on an
internal Docker network with **no published ports**. The worker is internal-only in
production-like mode; development/test publish only its health port on loopback.

---

## 2. Images

| Image | Dockerfile | Build base | Runtime base | User | Size |
| --- | --- | --- | --- | --- | --- |
| `adcms-web:0.1.0-stage1b` | `infrastructure/docker/Dockerfile.web` | Node 24.22.3 bookworm-slim | Node 24.22.3 alpine3.24 | 1001:1001 | ~305 MB |
| `adcms-api:0.1.0-stage1b` | `Dockerfile.api` | Node 24.22.3 bookworm-slim | Node 24.22.3 alpine3.24 | 1001:1001 | ~354 MB |
| `adcms-worker:0.1.0-stage1b` | `Dockerfile.worker` | Node 24.22.3 bookworm-slim | Node 24.22.3 alpine3.24 | 1001:1001 | ~261 MB |
| `adcms-migrate:0.1.0-stage2a` | `Dockerfile.migrate` | Node 24.22.3 • deps stage | Node 24.22.3 alpine3.24 | 1001:1001 | ~132 MB |
| `adcms-dev-*:dev` | `Dockerfile.dev` | Node 24.22.3 bookworm-slim | same | 1000:1000 | dev-only |

- Build stages install pnpm 11.24.0 and use `pnpm install --frozen-lockfile`.
- Runtime stages remove npm/npx/corepack and apply `apk upgrade`; final Trivy scans show
  **0 vulnerabilities at all severities**.
- Runtime images include OCI labels (title, description, version, revision, license,
  vendor) and a PID-1 signal-forwarding entrypoint.
- Web uses Next.js `standalone` output (enabled only for Docker builds) plus static and
  public assets (including the preserved logo).
- API/worker use `pnpm deploy --legacy --prod` staging and exclude source, tests,
  tsconfig and dev dependencies.
- The migration image contains only the Prisma CLI, schema, migrations and hardening
  SQL; it runs once under the `tools` profile, not as a long-running service, as UID
  1001, and scans clean. It uses a committed npm lockfile with allow-listed Prisma
  install scripts and applies runtime privilege hardening after deploy.
- No secrets, `.env` files or Git tokens are copied into images.

---

## 3. Compose strategy

| File | Purpose |
| --- | --- |
| `compose.yaml` | Base services, networks, volumes, healthchecks, resource limits, required env |
| `compose.development.yaml` | Dev image, source mounts, loopback 3300/4300/4310 |
| `compose.test.yaml` | Isolated test stack, loopback 3100/4100/4110 |
| `compose.production.yaml` | Prebuilt images + Nginx proxy on 8080; no source mounts |
| `compose*.yaml` `migrate` | One-shot migration service, profile `tools`, migration role |

- Development and test publish loopback-only ports.
- Production-like publishes only the proxy.
- PostgreSQL/Redis never publish ports.
- Required variables (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`,
  `REDIS_PASSWORD`) fail interpolation when missing; no insecure fallback.
- App containers: `read_only: true`, `/tmp` tmpfs, `cap_drop: ALL`,
  `no-new-privileges`, `init: true`, `stop_grace_period: 20s`, resource limits.
- Healthchecks use liveness for restart decisions; readiness is separate.

---

## 4. Networks and volumes

| Network | Members | Exposure |
| --- | --- | --- |
| `edge` | proxy, web, API (dev/test: worker health) | only proxy publishes |
| `internal` (`internal: true`) | PostgreSQL, Redis, API, worker | no external access |

| Volume | Purpose | Backup? |
| --- | --- | --- |
| `postgres-data` | PostgreSQL data | Not a backup; future backup/DR |
| `redis-data` | Redis AOF | Not a backup; job queue is reconstructible |

Persistence was verified across container restarts with synthetic markers. This does
**not** establish backup, restore, RPO or RTO capability.

---

## 5. Health model

| Service | Liveness | Readiness |
| --- | --- | --- |
| Web | `/api/health` | No dependency claims |
| API | `/api/v1/health` | `/api/v1/health/ready` — real `SELECT 1` + Redis `PING` |
| Worker | `/health` (4100 internal) | `/ready` — always 503; `jobProcessingReady:false`, `registeredJobs:0`; Redis status separate |

- Database/Redis outage: API liveness 200, readiness 503; recovery restores readiness.
- Compose healthchecks target liveness, so dependency outages do not cause restart loops.
- Readiness does not establish business schema or module readiness.

---

## 6. PostgreSQL

- Image `postgres:17.12-bookworm` pinned by digest.
- UTF8 / `C.UTF-8`, UTC server timezone, `btree_gist` extension.
- Stage 2A/2B schema applied: 41 tables/11 enums/7 migrations; runtime role `adcms_app`;
  migration role `adcms_migrator`; synthetic local fixtures only. The PostgreSQL init
  script receives the role variables and provisions roles on a fresh volume.
- One-shot `migrate` service under the `tools` profile; no published DB port.
- Internal network only; no host port; persistent volume.
- ADR-011 documents the version rationale.

---

## 7. Redis

- Image `redis:7.4.12-bookworm` pinned by digest; BSD-licensed 7.4 line.
- Password authentication; AOF persistence; internal network; no host port.
- Real `PING` probe. No BullMQ queues/jobs exist in Stage 1B.
- Worker readiness never claims job processing.

---

## 8. Reverse proxy

- Nginx `1.31.10-alpine` pinned by digest.
- `/` → web; `/api/v1/` → API; `/api/health` → web; `/healthz` → proxy health.
- Security headers and `X-Request-Id` forwarding.
- TLS is **not** configured locally; production TLS termination is future work.

---

## 9. Environment limitations

- Host is macOS arm64; native arm64 and linux/amd64 images were built and executed under
  emulation. No ARM64-only claim is made.
- No production Linux VM, DNS, TLS, external proxy, monitoring or backup was provisioned.
- Host port 3000 was occupied by an unrelated service; ADCMS uses configurable ports.
- Prisma 7.10.1 was validated with the pinned Node/TypeScript toolchain; the one-shot
  migration image runs the Prisma CLI on Alpine and scans clean. Prisma client is not
  loaded by the Stage 2A API/worker runtime because no business endpoints exist yet.
- Docker Desktop is used locally; production Linux Docker behavior is not fully verified.
