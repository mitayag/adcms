# Deployment Guide

**Project:** ADCMS
**Status:** Design baseline (Stage 0). **Do not execute any step in Stage 0.**
**Related:** `DOCKER-ARCHITECTURE.md`, `CI-CD-DESIGN.md`, `BACKUP-RESTORE-PLAN.md`, `DISASTER-RECOVERY-PLAN.md`, `ENVIRONMENT-CONFIGURATION.md`, ADR-004

> This guide is a procedural design. No VM, containers, images, databases, secrets or
> remote repositories exist yet. Production deployment requires explicit owner approval
> (NFR-029). All commands are illustrative and must be validated in staging first.

---

## 0. Stage 1B implemented local procedures

- Build: `scripts/docker-build.sh` (Node 24.22.3; images `adcms-*:0.1.0-stage1b`).
- Development: `scripts/dev-up.sh` / `scripts/dev-down.sh` (3300/4300/4310).
- Isolated test: `scripts/test-docker.sh` (smoke, outage/recovery, persistence, E2E,
  graceful shutdown, scoped cleanup).
- Production-like local: `compose.yaml` + `compose.production.yaml` (proxy 8080;
  PostgreSQL/Redis internal only).
- Scans/SBOM: `scripts/container-scan.sh`.
- Runtime: Node `24.22.3`; PostgreSQL `17.12`; Redis `7.4.12`.

These are **local** validations. No VM, DNS, TLS certificate, production secret,
staging/production deployment, backup/restore or migration job was created. The
production procedures below remain future-stage designs. GitHub remote/CI/GHCR is
blocked because `mitayag/adcms` is public; see `GITHUB-REPOSITORY-SETUP.md`.

## 1. Prerequisites

- Ubuntu Server 24.04 LTS VM (initial assumption: 4 vCPU / 8 GB / 150 GB SSD).
- Domain name and DNS (OQ-033), TLS certificate (Let's Encrypt or clinic-provided).
- Outbound access to GHCR; inbound 443 (and 80 for redirect/ACME).
- A non-root deploy user with limited sudo.
- Access to the secret store for environment files.
- Owner approval to deploy.

---

## 2. Initial VM preparation (planned)

```bash
# Illustrative only — not executed in Stage 0.
sudo apt update && sudo apt upgrade -y
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG sudo deploy
# SSH: key-only auth, disable root login and password auth
sudo sed -i 's/^#*PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sudo sed -i 's/^#*PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart ssh
# Firewall
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
# Time sync
sudo timedatectl set-timezone UTC
```

Create directories per `DOCKER-ARCHITECTURE.md` §6 with least-privilege ownership.

---

## 3. Docker installation (planned)

```bash
# Install Docker Engine + Compose plugin from the official repository.
# Pin versions; verify checksums; enable the service.
sudo systemctl enable --now docker
sudo usermod -aG docker deploy   # or use rootless Docker (preferred)
docker version && docker compose version
```

Prefer rootless Docker for the deploy user where practical.

---

## 4. Secrets provisioning (planned)

- Store environment files under `/etc/adcms/` with mode `0600`, owned by root:adcms.
- Generate strong values for DB password, session secret, encryption keys, SMTP/other
  provider credentials (future).
- Never commit secrets; never log them.
- Rotate on schedule and after suspected compromise.

Required at minimum: `POSTGRES_PASSWORD`, `DATABASE_URL`, `SESSION_SECRET`,
`ENCRYPTION_KEY`, `APP_URL`, `NODE_ENV`, plus Redis connection and storage config.
See `ENVIRONMENT-CONFIGURATION.md`.

---

## 5. GHCR authentication (planned)

```bash
echo "$GHCR_READ_TOKEN" | docker login ghcr.io -u <service-account> --password-stdin
```

Use a read-only package token scoped to the ADCMS images. The token is stored in the
secret store, never in the repo.

---

## 6. Database initialization (planned)

```bash
# Start DB/Redis only, then run the one-shot migration job.
docker compose -f docker-compose.prod.yml up -d db redis
docker compose -f docker-compose.prod.yml run --rm migrate
```

Migrations run via `adcms-migrate` (Prisma `migrate deploy`). The app never
auto-migrates on startup. A pre-migration backup is taken for upgrades.

---

## 7. Application installation (planned)

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d --remove-orphans
docker compose -f docker-compose.prod.yml ps
```

Scale is single-instance per service initially. Verify health and readiness.

---

## 8. Administrator initialization (planned)

- Create the initial Super Administrator through a controlled, one-time CLI/seed step
  (not a public endpoint).
- Require MFA enrollment at first login.
- Record the initialization event in the audit log.
- Never ship default credentials.

---

## 9. Health checks (planned)

```bash
docker compose -f docker-compose.prod.yml ps
curl -fsS https://<domain>/api/v1/health/live
curl -fsS https://<domain>/api/v1/health/ready
# Verify TLS, headers, and that DB/Redis ports are not publicly reachable.
```

Post-deployment verification is mandatory (NFR-032); failure triggers rollback.

---

## 10. Version upgrades (planned)

1. Take a pre-upgrade backup.
2. Review migration notes and rollback path.
3. Pull the approved image digest.
4. Run migrations (one-shot).
5. Roll out new containers.
6. Run post-deployment verification.
7. Monitor; if failure, roll back (Section 13).

---

## 11. Database migration (planned)

- Migrations are versioned, additive-first, reviewed, and tested in staging.
- Run `adcms-migrate` before app rollout.
- Each migration has a documented rollback; destructive changes require approval.
- Never run ad-hoc SQL against production.

---

## 12. Backup (planned)

```bash
# Encrypted pg_dump + uploads archive, then off-site replication.
/opt/adcms/scripts/backup.sh
```

See `BACKUP-RESTORE-PLAN.md`. Verify integrity and retention; store off-site.

---

## 13. Rollback (planned)

```bash
# Restore previous approved image digest, then verify.
docker compose -f docker-compose.prod.yml pull
# Set ADCMS_IMAGE_TAG/DIGEST to the previous version in the env file.
docker compose -f docker-compose.prod.yml up -d
./scripts/healthcheck.sh
```

Database rollback follows the migration's documented path; restore from backup only if
necessary and approved. Prior images remain in GHCR.

---

## 14. Planned scripts (not implemented in Stage 0)

| Script | Purpose |
| --- | --- |
| `scripts/install.sh` | Prepare host, install Docker, create dirs, install config |
| `scripts/deploy.sh` | Pull approved images, migrate, start, verify |
| `scripts/update.sh` | Pre-backup, pull, migrate, roll out, verify |
| `scripts/backup.sh` | Encrypted DB + uploads backup, off-site copy |
| `scripts/restore.sh` | Restore DB + files, verify |
| `scripts/rollback.sh` | Revert to previous image/digest, verify |
| `scripts/healthcheck.sh` | Health/readiness/TLS/port checks |

Scripts must be idempotent, fail fast, log to the structured logger, and never embed
secrets.

---

## 15. Disaster recovery

See `DISASTER-RECOVERY-PLAN.md`. RTO/RPO remain pending operational approval (OQ-036).

---

## 16. Deployment checklist

- [ ] Owner approval recorded (NFR-029).
- [ ] Approved immutable image digests selected.
- [ ] Secrets present in secret store; files mode 0600.
- [ ] Pre-deployment backup completed and verified.
- [ ] Migrations reviewed with rollback path.
- [ ] HTTPS configured; headers verified.
- [ ] DB/Redis not publicly exposed.
- [ ] Health/readiness pass.
- [ ] Post-deployment smoke tests pass.
- [ ] Monitoring/alerts active.
- [ ] Rollback plan and prior images available.
