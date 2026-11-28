# Docker Architecture

**Project:** ADCMS
**Status:** Design baseline (Stage 0). **No containers, images or infrastructure were
created or run.**
**Related:** `DEPLOYMENT-GUIDE.md`, `CI-CD-DESIGN.md`, ADR-004, `../architecture/SYSTEM-ARCHITECTURE.md`

---

## 1. Target topology

A single Linux VM (Ubuntu Server 24.04 LTS) runs Docker Compose. Only the reverse proxy
exposes public ports; the database and Redis are on an internal network.

```mermaid
flowchart TB
    I[Internet] -->|443/80| PX[adcms-proxy<br/>Nginx + TLS]
    PX --> WEB[adcms-web]
    PX --> API[adcms-api]
    WEB --> API
    API --> DB[(adcms-db)]
    API --> RD[(adcms-redis)]
    API --> ST[(uploads volume)]
    WK[adcms-worker] --> DB
    WK --> RD
    WK --> ST
    MG[adcms-migrate<br/>one-shot] --> DB
    BK[adcms-backup<br/>scheduled] --> DB
    BK --> ST
    BK --> OFF[(encrypted off-site)]
```

### Networks

| Network | Members | Exposure |
| --- | --- | --- |
| `edge` | proxy, web, api | proxy publishes 80/443 |
| `internal` | api, worker, db, redis, migrate, backup | `internal: true`; no external access |
| `storage` (optional) | api, worker, backup | volume-only, if separating |

- Database and Redis have **no published ports** (NFR-017).
- Only the proxy is internet-facing.

### Volumes

| Volume | Contents | Backup |
| --- | --- | --- |
| `adcms_pgdata` | PostgreSQL data | Yes (pg_dump + physical snapshot) |
| `adcms_redisdata` | Redis persistence (optional) | No (ephemeral jobs) |
| `adcms_uploads` | Protected patient documents | Yes |
| `adcms_backups` | Local staging of backups | Replicated off-site |

Data survives container recreation (NFR-024).

---

## 2. Containers

| Container | Image | User | Purpose | Healthcheck |
| --- | --- | --- | --- | --- |
| `adcms-web` | built from `apps/web` | non-root | Next.js UI | HTTP `/` or health route |
| `adcms-api` | built from `apps/api` | non-root | NestJS API | `GET /api/v1/health/ready` |
| `adcms-worker` | built from `apps/worker` | non-root | BullMQ jobs | process/heartbeat check |
| `adcms-db` | `postgres:16` (pinned digest) | postgres | Database | `pg_isready` |
| `adcms-redis` | `redis:7` (pinned digest) | redis | Job queue | `redis-cli ping` |
| `adcms-migrate` | API image | non-root | One-shot `prisma migrate deploy` | exit code |
| `adcms-backup` | backup image | non-root | Scheduled dump + uploads archive | exit code/manifest |
| `adcms-proxy` | `nginx` (pinned digest) | root→worker | TLS/routing (optional if external proxy) | HTTP check |

Containers are introduced only in the stage that needs them.

---

## 3. Compose configurations

| File | Purpose | Notes |
| --- | --- | --- |
| `infrastructure/docker/docker-compose.dev.yml` | Local development | Hot reload, dev DB, exposed dev ports on localhost only, synthetic data |
| `docker-compose.test.yml` | CI/integration tests | Ephemeral DB, real PostgreSQL for constraint tests, no public exposure |
| `docker-compose.staging.yml` | Staging | Production-like, TLS, restricted access, synthetic data |
| `docker-compose.prod.yml` | Production | TLS, internal DB/Redis, resource limits, restart policies, secrets |

All files pin image tags/digests. No `latest` in staging/production.

---

## 4. Production hardening

- **Non-root** application containers; read-only root filesystem where feasible;
  `no-new-privileges`.
- **Restart policies:** `unless-stopped` for long-running services.
- **Resource limits:** CPU/memory for each service; DB tuned separately.
- **Healthchecks** and readiness probes; dependent `depends_on` with conditions.
- **Secrets** injected via environment/secret files from `/etc/adcms/` (mode 0600) or a
  secret store; never baked into images.
- **Logging:** structured JSON to stdout with rotation (`json-file` max-size/max-file)
  or a log driver; no PHI/secrets.
- **Migrations** run as a one-shot job before app rollout, not on app startup.
- **Backups** run on a schedule and write encrypted archives off-site.
- **Time** synchronized via NTP; container timezone UTC with app display in Asia/Manila.
- **No public DB/Redis**; no Docker socket mounted into app containers.

---

## 5. Image strategy

- Multi-stage builds; production images contain only runtime artifacts.
- One image per app (web, api, worker may share a base or be separate).
- Images tagged with semantic version and commit SHA; pushed to GHCR.
- Production references immutable digests (NFR-021/025).
- Vulnerability scan before publication (NFR-031).

---

## 6. Host directories (production)

| Path | Purpose | Owner/permissions |
| --- | --- | --- |
| `/opt/adcms/` | Compose files, deployment metadata | deploy user; 0750 |
| `/etc/adcms/` | Environment/secret files | root:adcms; 0640/0600 |
| `/var/lib/adcms/` | Persistent app data | adcms; 0750 |
| `/var/lib/adcms/uploads/` | Patient documents | adcms; 0700 |
| `/var/backups/adcms/` | Local backup staging | adcms; 0700 |

These are **planned**; nothing is provisioned in Stage 0.

---

## 7. Initial sizing (assumption, not verified capacity)

| Resource | Initial assumption |
| --- | --- |
| vCPU | 4 |
| RAM | 8 GB |
| Disk | 150 GB SSD |
| OS | Ubuntu Server 24.04 LTS |

Sizing must be validated with load/performance testing before production; it is an
architectural assumption, not a capacity guarantee.

---

## 8. Compose skeleton (illustrative, not active)

```yaml
# Illustrative only. Not created/run in Stage 0.
services:
  db:
    image: postgres:16@sha256:<pinned>
    networks: [internal]
    volumes: [adcms_pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB"]
      interval: 10s
      timeout: 5s
      retries: 5
  redis:
    image: redis:7@sha256:<pinned>
    networks: [internal]
    command: ["redis-server", "--appendonly", "no"]
  api:
    build: { context: ../.., dockerfile: apps/api/Dockerfile }
    networks: [edge, internal]
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
    env_file: [/etc/adcms/api.env]
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/api/v1/health/ready"]
    read_only: true
    security_opt: ["no-new-privileges:true"]
```

Values (images, ports, limits) are finalized in Stage 1B/11.
