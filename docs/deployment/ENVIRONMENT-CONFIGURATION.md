# Environment Configuration

**Project:** ADCMS
**Status:** Stage 2A database configuration implemented locally; no production secrets or deployment.
**Related:** `DOCKER-ARCHITECTURE.md`, `DEPLOYMENT-GUIDE.md`, `../security/SECURITY-REQUIREMENTS.md`

---

## 1. Configuration layers

1. **Compiled defaults** — safe, non-secret, development-friendly.
2. **Environment variables** — per-deployment infrastructure settings and secrets.
3. **Database settings** (`system_settings`) — business policy that admins may change
   (fees, hold durations, hours), never secrets.

Precedence: database settings (policy) → environment (infra) → defaults. Secrets exist
only in the environment/secret store.

---

## 1.1 Implemented configuration (Stage 1A)

The safe template is [`.env.example`](../../.env.example). Actual variables read by
the implemented foundation:

| Variable | Default | Secret | Used by |
| --- | --- | --- | --- |
| `NODE_ENV` | `development` | No | Web, API, worker |
| `APP_NAME` | Alejandrino Dental Clinic Management System | No | API/config |
| `APP_VERSION` | `0.1.0` | No | API/config/worker |
| `APP_TIMEZONE` | `Asia/Manila` | No | API/config/worker |
| `LOG_LEVEL` | `info` | No | API/worker logging |
| `API_PORT` | `4000` | No | API |
| `WEB_PORT` | `3000` | No | Web |
| `CORS_ORIGINS` | `http://localhost:3000` | No | API CORS (comma-separated) |
| `DATABASE_URL` | unset | Yes | API/worker/migrator (runtime role in containers) |
| `REDIS_URL` | unset | Yes | Reserved for jobs (optional now) |

- Validation is performed by `@adcms/validation` (`serverEnvSchema`) and fails fast
  on invalid values. Future `DATABASE_URL`/`REDIS_URL` are optional and never block
  Stage 1A startup.
- Browser code imports only `@adcms/config` (public constants). Server code imports
  `@adcms/config/server`; Next.js client bundles never receive server env values.
- `APP_VERSION` is non-secret foundation version `0.1.0`; target release is `1.0.0`.
- No `.env` file is committed; copy `.env.example` locally only if needed.

## 1.2 Docker environment configuration (Stage 1B)

Safe templates:

| File | Purpose |
| --- | --- |
| `.env.development.example` | Docker development stack (loopback 3300/4300/4310) |
| `.env.test.example` | Isolated test stack (loopback 3100/4100/4110) |
| `.env.production.example` | Production-like local stack + proxy 8080 |

Required Docker variables (Compose fails if absent; no insecure fallback):

| Variable | Secret | Purpose |
| --- | --- | --- |
| `POSTGRES_USER` | No | Database user |
| `POSTGRES_PASSWORD` | **Yes** | Database password |
| `POSTGRES_DB` | No | Database name |
| `REDIS_PASSWORD` | **Yes** | Redis authentication |
| `APP_DB_USER` | No | Runtime role (`adcms_app`) |
| `APP_DB_PASSWORD` | **Yes** | Runtime role password |
| `MIGRATION_DB_USER` | No | Migration owner (`adcms_migrator`) |
| `MIGRATION_DB_PASSWORD` | **Yes** | Migration role password |
| `ADCMS_IMAGE_PREFIX` | No | `adcms` locally or `ghcr.io/OWNER/adcms` when authorized |
| `ADCMS_IMAGE_TAG` | No | e.g. `0.1.0-stage1b` |
| `APP_VERSION` | No | `0.1.0-stage1b` |
| `APP_TIMEZONE` | No | `Asia/Manila` |
| `LOG_LEVEL` | No | `info`/`debug` |
| `PUBLIC_ORIGIN` | No | Production-like CORS origin (e.g. `http://localhost:8080`) |
| `PROXY_PORT` | No | Production-like proxy host port (default 8080) |

The PostgreSQL container also receives `APP_DB_*`/`MIGRATION_DB_*` so
`postgres-init/02-roles.sh` can provision least-privilege roles on a fresh volume. These
values are required by Compose and must never be committed.

`DATABASE_URL` and `REDIS_URL` are constructed inside Compose from the required values;
they are not committed. The API/worker receive the `adcms_app` URL; the one-shot
`migrate` service receives the `adcms_migrator` URL. Passwords containing URL-reserved
characters must be URL-encoded or replaced with URL-safe generated values.

Docker secrets rules:

- `.env` files are ignored by Git; only `.example` templates are tracked.
- Test scripts generate random synthetic credentials in a mode-600 temp file.
- No secrets in Dockerfiles, build args, image layers, logs, Compose files, workflows or
  evidence.
- Production should use a secret store or Docker secret files in a future stage.

Docker ports:

| Environment | Web | API | Worker health | Proxy | DB/Redis |
| --- | --- | --- | --- | --- | --- |
| Development | 127.0.0.1:3300 | 127.0.0.1:4300 | 127.0.0.1:4310 | — | none |
| Test | 127.0.0.1:3100 | 127.0.0.1:4100 | 127.0.0.1:4110 | — | none |
| Production-like | — | — | — | 8080 | none |

Node runtime is `24.22.3`; see ADR-010.

## 2. Environments

| Environment | Purpose | Data | Secrets |
| --- | --- | --- | --- |
| Development | Local dev | Synthetic | Local `.env` (never committed) |
| Testing | CI/integration | Synthetic, ephemeral | CI secrets, isolated |
| Staging | UAT, drills | Synthetic | Environment-scoped secrets |
| Production | Live clinic | Real (sensitive) | Secret store; restricted access |

Environments never share credentials or data (NFR-022).

---

## 3. Variables (planned)

> Names are indicative; finalized in Stage 1A/1B. Values shown are placeholders.

### Application

| Variable | Secret? | Purpose | Notes |
| --- | --- | --- | --- |
| `NODE_ENV` | No | Runtime mode | `development`/`test`/`production` |
| `APP_URL` | No | Public base URL | HTTPS in staging/production |
| `APP_TIMEZONE` | No | Clinic timezone | `Asia/Manila` |
| `LOG_LEVEL` | No | Log verbosity | No PHI/secrets |
| `API_PORT` | No | API listen port | Internal |
| `WEB_PORT` | No | Web listen port | Internal |

### Database

| Variable | Secret? | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string |
| `POSTGRES_USER` | No | DB user (least privilege) |
| `POSTGRES_PASSWORD` | **Yes** | DB password |
| `POSTGRES_DB` | No | Database name |

### Redis / jobs

| Variable | Secret? | Purpose |
| --- | --- | --- |
| `REDIS_URL` | **Yes** | Redis connection |
| `WORKER_CONCURRENCY` | No | Job concurrency |

### Security

| Variable | Secret? | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | **Yes** | Session signing/opaque ID generation |
| `ENCRYPTION_KEY` | **Yes** | Field-level encryption (medical notes, MFA secrets) |
| `SESSION_IDLE_MINUTES` | No | Idle timeout |
| `SESSION_ABSOLUTE_HOURS` | No | Absolute timeout |
| `MFA_ISSUER` | No | TOTP issuer label |
| `CSRF_SECRET` | **Yes** | CSRF token signing |
| `RATE_LIMIT_*` | No | Rate limit parameters |

### Storage

| Variable | Secret? | Purpose |
| --- | --- | --- |
| `STORAGE_DRIVER` | No | `local` (1.0) or `s3` (future) |
| `STORAGE_LOCAL_PATH` | No | Upload root (outside web root) |
| `S3_*` | **Yes** | Future S3-compatible settings |

### Email/SMS (future — not implemented in 1.0)

| Variable | Secret? | Purpose |
| --- | --- | --- |
| `SMTP_*` | **Yes** | Future notifications |
| `SMS_*` | **Yes** | Future reminders (FR-036 not approved) |

---

## 4. Secret management

- Secrets are provided via environment files readable only by the service user
  (mode 0600) or a secret store, never committed.
- `.env.example` contains **placeholders only** and is safe to track.
- Rotate DB, session, encryption and token credentials on schedule and after
  compromise.
- Encryption key rotation requires a migration plan (re-encrypt affected fields).
- Never log secrets; redact known keys.

---

## 5. Policy settings (database, not env)

Configurable via `system_settings` (admin-only, audited, versioned):

- Reservation fee default, hold duration, confirmation window.
- Cancellation deadline, refund eligibility, no-show policy, rescheduling rules,
  cross-branch transfer.
- Travel buffers, booking window, default duration.
- Financial approval limits, discount rules, enabled payment methods.
- Retention periods (pending legal approval).

Defaults seeded for development are **not approved policy**.

---

## 6. Validation

- Typed env schema validated at boot; missing required values fail fast.
- Staging/production reject insecure defaults (e.g., `NODE_ENV=production` with a weak
  or missing secret).
- Health/readiness reflects configuration-dependent dependencies.

---

## 7. What is NOT configured yet

- No database or Redis connection is created; readiness accurately reports
  `not_configured` in Stage 1A.
- No live production environment files, secrets, TLS certificates, DNS, containers
  or CI/CD secrets.
- Domain (OQ-033) and hosting location (OQ-034) remain unresolved.
- Docker/infrastructure environment files are Stage 1B+.
