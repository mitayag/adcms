# Container Security Baseline

**Project:** ADCMS
**Stage:** 1B/2A
**Related:** `SECURITY-REQUIREMENTS.md`, `THREAT-MODEL.md`, ADR-010, ADR-011, `../deployment/DOCKER-ARCHITECTURE.md`

---

## 1. Image hardening (implemented)

| Control | Implementation |
| --- | --- |
| Pinned base images | Node/Postgres/Redis/Nginx pinned by tag + digest |
| Multi-stage builds | Build toolchain not shipped in runtime |
| Frozen dependencies | `pnpm install --frozen-lockfile` |
| Minimal runtime | Alpine Node, npm/npx/corepack removed, `apk upgrade` applied |
| Non-root execution | UID/GID `1001:1001` for web/API/worker |
| Read-only root FS | `read_only: true` + `/tmp` tmpfs for app containers |
| Dropped capabilities | `cap_drop: ALL` on app containers |
| No privilege escalation | `no-new-privileges:true` |
| PID 1 signal handling | `init: true` + signal-forwarding entrypoint |
| No Docker socket | Not mounted into any application container |
| No host networking | Bridge networks only |
| Internal data plane | PostgreSQL/Redis on `internal: true` network, no published ports |
| Secret injection | Environment from protected env files/secret store; no secrets in images |
| Health checks | Dockerfile + Compose healthchecks, liveness vs readiness separated |

---

## 2. Network boundaries

- `edge`: proxy, web, API (dev/test: worker also edge for loopback health).
- `internal`: PostgreSQL, Redis, API, worker; `internal: true` blocks external access.
- PostgreSQL/Redis publish **no** host ports.
- Only the proxy (production-like) publishes a host port.
- No privileged mode, no Docker socket, no host network.

---

## 3. Application runtime behavior

- Web: Next.js standalone, non-root, liveness `/api/health`.
- API: NestJS compiled output, validated env, structured JSON logs, request IDs,
  restricted CORS, error envelope, liveness and real dependency readiness.
- Worker: lifecycle + health server; no jobs; readiness always false; Redis connectivity
  reported separately.
- Dependency outages degrade readiness, not liveness; healthchecks use liveness to avoid
  restart loops.

---

## 4. Secrets

- `.env` files are ignored; only `.example` templates are tracked.
- Compose requires `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`,
  `REDIS_PASSWORD`; missing values fail interpolation.
- Test scripts generate random synthetic credentials in a mode-600 temp file.
- No secrets in Dockerfiles, build args, image layers, logs, workflow files, docs or
  evidence. Secret scans (local + gitleaks CI workflow) pass.
- Future production should use a secret store or Docker secret files; no production
  secret exists in Stage 1B.

---

## 5. Scanning and SBOM (actual)

| Check | Result |
| --- | --- |
| Trivy image scan (all severities) | 0 findings for web/API/worker |
| Trivy critical/high | 0 |
| Trivy Dockerfile config | 0 findings |
| Dependency audit (full) | 0 critical/high; 2 moderate dev-only |
| Dependency audit (`--prod`) | 0 findings |
| SBOM | SPDX JSON generated per image |
| Secret scans | 0 findings |

Initial Debian-slim runtime findings (1 critical `zlib` `will_not_fix`, 44 high base OS,
plus npm `undici`/`brace-expansion`) were remediated by switching to the minimal Alpine
runtime, removing npm and applying `apk upgrade`. No vulnerabilities were suppressed.

---

## 6. Residual risks

- Prisma 7.10.1 is validated with the pinned toolchain. The one-shot migration image
  runs the Prisma CLI on Alpine as UID 1001 and scans clean; it is not an application
  runtime.
- `apk upgrade` uses package state at build time; rebuilds must remain pinned by base
  digest and scanned in CI.
- Redis password is visible in the container process list; network exposure is internal
  only. A future stage may move to a config/secret file.
- Images are not published/signed yet; provenance and digest pinning take effect when
  GHCR publishing is authorized.
- Persistent volumes are not backups; backup/restore and DR remain future stages.
- No production host, TLS, VM hardening or runtime monitoring has been validated.
