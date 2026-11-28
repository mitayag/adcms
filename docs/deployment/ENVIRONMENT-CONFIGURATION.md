# Environment Configuration

**Project:** ADCMS
**Status:** Design baseline (Stage 0). **No live configuration or secrets exist.**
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
| `DATABASE_URL` | unset | Yes | Reserved for Stage 2A (optional now) |
| `REDIS_URL` | unset | Yes | Reserved for jobs (optional now) |

- Validation is performed by `@adcms/validation` (`serverEnvSchema`) and fails fast
  on invalid values. Future `DATABASE_URL`/`REDIS_URL` are optional and never block
  Stage 1A startup.
- Browser code imports only `@adcms/config` (public constants). Server code imports
  `@adcms/config/server`; Next.js client bundles never receive server env values.
- `APP_VERSION` is non-secret foundation version `0.1.0`; target release is `1.0.0`.
- No `.env` file is committed; copy `.env.example` locally only if needed.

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
