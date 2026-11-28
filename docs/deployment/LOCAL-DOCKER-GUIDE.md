# Local Docker Guide

**Project:** ADCMS
**Stage:** 1B
**Related:** `DOCKER-ARCHITECTURE.md`, `ENVIRONMENT-CONFIGURATION.md`, `../decisions/ADR-010-NODE-LTS-AND-CONTAINER-RUNTIME.md`, `../decisions/ADR-011-DATABASE-AND-REDIS-CONTAINER-VERSIONS.md`

This guide covers the implemented local Docker workflows. No staging/production VM is
provisioned or deployed in Stage 1B.

---

## 1. Prerequisites

| Tool | Version |
| --- | --- |
| Docker Engine | 29.7.2 (tested) |
| Docker Compose | v5.5.0 (tested) |
| Docker Buildx | v0.36.1 (tested) |
| Node.js | 24.22.3 (for host-side scripts/tests) |
| pnpm | 11.24.0 |
| Playwright Chromium | `pnpm exec playwright install chromium` |

No Docker socket is mounted into application containers. No privileged containers or
host networking are used.

---

## 2. Compose files

| File | Purpose |
| --- | --- |
| `compose.yaml` | Base services, networks, volumes, healthchecks, resource limits |
| `compose.development.yaml` | Dev image, source mounts, loopback ports 3300/4300/4310 |
| `compose.test.yaml` | Isolated test stack, loopback ports 3100/4100/4110 |
| `compose.production.yaml` | Production images + Nginx proxy on 8080; no source mounts |

Always pass an env file. Examples are placeholders only:

```bash
cp .env.development.example .env.development   # set dev-only values; never commit
cp .env.test.example .env.test                 # or let scripts/test-docker.sh generate one
cp .env.production.example .env.production     # replace placeholders; never commit
```

Compose fails if `POSTGRES_PASSWORD`/`POSTGRES_USER`/`POSTGRES_DB`/`REDIS_PASSWORD`
are missing. There is no insecure production fallback.

---

## 3. Build images

```bash
# Native architecture (linux/arm64 on this host)
scripts/docker-build.sh

# Production Linux AMD64 validation
DOCKER_PLATFORM=linux/amd64 ADCMS_IMAGE_TAG=0.1.0-stage1b-amd64 scripts/docker-build.sh
```

Images: `adcms-web:0.1.0-stage1b`, `adcms-api:0.1.0-stage1b`,
`adcms-worker:0.1.0-stage1b`. All run as UID/GID 1001.

---

## 4. Development stack

```bash
scripts/dev-up.sh
# then: http://127.0.0.1:3300
# API: http://127.0.0.1:4300/api/v1/health
# Worker: http://127.0.0.1:4310/health
scripts/dev-down.sh   # preserves named volumes
```

The dev overlay uses `Dockerfile.dev`, non-root UID 1000, source mounts for
`apps/web/app`, `apps/web/public`, `apps/*/src` and package `src` directories. It does
not publish database or Redis ports. `dev-down.sh` does not delete volumes.

---

## 5. Isolated test stack (recommended for validation)

```bash
scripts/test-docker.sh
```

This script:

1. generates a temporary env file with random synthetic credentials (mode 600) unless
   `ADCMS_ENV_FILE` is supplied;
2. builds images;
3. starts project `adcms-stage1b-test`;
4. runs smoke checks (HTTP, logo checksum, headers, non-root, network/port isolation,
   image metadata, OpenAPI);
5. runs PostgreSQL/Redis outage and recovery;
6. verifies persistence across container restarts with synthetic markers;
7. runs Playwright against the containerized app;
8. verifies graceful shutdown exits 0;
9. removes the isolated project and its volumes.

The test project uses separate volumes and loopback ports. It never targets production
data. `KEEP_STACK=1` keeps the stack for debugging; `KEEP_ENV=1` keeps the temp env.

Individual checks:

```bash
ADCMS_ENV_FILE=/tmp/adcms-stage1b.env scripts/docker-smoke-test.sh
ADCMS_ENV_FILE=/tmp/adcms-stage1b.env scripts/docker-outage-test.sh
ADCMS_ENV_FILE=/tmp/adcms-stage1b.env scripts/docker-persistence-test.sh
```

---

## 6. Production-like stack (local only)

```bash
docker compose --env-file .env.production \
  -f compose.yaml -f compose.production.yaml up -d
# http://localhost:8080
# API via proxy: http://localhost:8080/api/v1/health
# Web health via proxy: http://localhost:8080/api/health
# Proxy health: http://localhost:8080/healthz
docker compose --env-file .env.production \
  -f compose.yaml -f compose.production.yaml down
```

Only port 8080 (proxy) is published. Web/API/worker/PostgreSQL/Redis have no host
ports. TLS is terminated by an external proxy in a future deployment; local
production-like validation uses HTTP.

---

## 7. Health endpoints

| Service | Liveness | Readiness |
| --- | --- | --- |
| Web | `GET /api/health` | Same endpoint; no dependency claims |
| API | `GET /api/v1/health` | `GET /api/v1/health/ready` (real PostgreSQL `SELECT 1` + Redis `PING`) |
| Worker | `GET /health` (port 4100 internal) | `GET /ready` — always `503`, `jobProcessingReady:false`, `registeredJobs:0` |

API readiness returns `503` when the database is down or when configured Redis is down.
API liveness remains `200`. Docker healthchecks use **liveness**, so dependency outages
do not cause restart loops. Readiness is not a substitute for business/schema readiness.

---

## 8. Security scans and SBOMs

```bash
scripts/container-scan.sh
```

Writes critical/high JSON, all-severity JSON and SPDX SBOMs to
`docs/evidence/stage-1b/`. Tool: Trivy 0.76.2 pinned by digest. Current result:
0 vulnerabilities at all severities for web/API/worker.

---

## 9. Cleanup

```bash
# Development: stop, preserve volumes
scripts/dev-down.sh

# Isolated test: explicit scoped cleanup only
docker compose -p adcms-stage1b-test \
  --env-file /tmp/adcms-stage1b.env \
  -f compose.yaml -f compose.test.yaml down --volumes --remove-orphans
```

Never run `docker system prune` or broad cleanup. Never delete production volumes.
Persistence is not backup; see `BACKUP-RESTORE-PLAN.md`.

---

## 10. Troubleshooting

| Symptom | Fix |
| --- | --- |
| Port 3000 busy | Use the provided dev/test ports (3300/3100) or override `DEV_WEB_PORT`/`TEST_WEB_PORT` |
| Compose fails: required variable | Set `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `REDIS_PASSWORD` in the env file |
| Worker health unreachable | Dev/test overlays attach the worker to `edge` for the loopback health port; production keeps it internal-only |
| API readiness 503 | Check PostgreSQL/Redis containers and logs; verify `DATABASE_URL`/`REDIS_URL` |
| Dev web EACCES `.next` | Ensure the dev overlay resets base tmpfs (`tmpfs: !reset []`) and runs as UID 1000 |
| Buildx not found | Enable Docker Buildx (`docker buildx version`) |
| Playwright missing browser | `pnpm exec playwright install chromium` |
| Image tags overwritten by dev build | Dev images are `adcms-dev-*`; production tags are `adcms-*` |
