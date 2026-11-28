# Backup and Restore Plan

**Project:** ADCMS
**Status:** Design baseline; **Stage 1B did not implement backups**. No backups or restore drills exist yet.

> **Stage 1B note:** PostgreSQL/Redis persistent volumes were verified across container
> restarts. Persistent volumes are **not backups**: they do not protect against host
> loss, corruption, ransomware or accidental deletion, and no encrypted off-site copy or
> restore drill has been performed. Backup/restore scripts remain future work (Stage 11).
**Related:** `DISASTER-RECOVERY-PLAN.md`, `ENVIRONMENT-CONFIGURATION.md`, NFR-009/010/028, OQ-035/036

---

## 1. Scope

Back up everything required to restore the clinic system and prove recovered data:

| Asset | Method | Encrypted |
| --- | --- | --- |
| PostgreSQL database | Logical `pg_dump` (custom format) + periodic physical snapshot | Yes |
| Uploaded patient documents | Archive of `/var/lib/adcms/uploads/` | Yes |
| Configuration (non-secret) | Versioned copy of compose/env templates | N/A |
| Secrets | Handled by secret store/backup procedure, not in repo | Yes |
| Audit logs | Part of database; retained per policy | Yes |

Redis is treated as ephemeral (jobs can be re-driven); it is not a system of record.

---

## 2. Objectives (pending operational approval — OQ-036)

| Objective | Proposed target | Status |
| --- | --- | --- |
| RPO (max data loss) | ≤ 24 hours (daily full + consideration for WAL/PITR) | PENDING |
| RTO (max downtime) | ≤ 4 hours | PENDING |

These are proposals, not approved commitments. Higher assurance (e.g., WAL archiving /
PITR) may be required after operational review.

---

## 3. Schedule and retention (proposed — OQ-035)

| Backup | Frequency | Retention (proposed) |
| --- | --- | --- |
| Full DB + uploads | Daily | 30 daily |
| Weekly full | Weekly | 12 weekly/monthly |
| Monthly archive | Monthly | 12 months |
| Pre-deployment/pre-migration | On change | 30 days or until next successful release |

Retention is configurable policy, not hard-coded.

---

## 4. Encryption and storage

- Backups are encrypted at rest with a key managed outside the backup location
  (secret store/KMS).
- Archives are integrity-checked (checksums) and stored off-site (separate provider or
  location) to survive VM loss.
- Access to backups is least-privilege and audited.
- Backups must never be committed to Git or stored in the web root.

---

## 5. Backup procedure (planned)

```bash
# Illustrative; implemented in Stage 11.
set -euo pipefail
TS=$(date -u +%Y%m%dT%H%M%SZ)
# 1. Database dump
docker compose exec -T db pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > "/var/backups/adcms/db-$TS.dump"
# 2. Uploads archive
tar -C /var/lib/adcms -czf "/var/backups/adcms/uploads-$TS.tar.gz" uploads
# 3. Checksums
sha256sum /var/backups/adcms/*-$TS.* > "/var/backups/adcms/manifest-$TS.txt"
# 4. Encrypt
gpg --encrypt --recipient "$BACKUP_KEY" "/var/backups/adcms/db-$TS.dump" ...
# 5. Replicate off-site
rclone copy /var/backups/adcms/ remote:adcms-backups/ --include "*-$TS.*"
```

The `adcms-backup` container may run this on a schedule. Failures alert operations.

---

## 6. Restore procedure (planned)

```bash
# Illustrative; requires approval and a target environment.
# 1. Verify checksum and decrypt
gpg --decrypt db-$TS.dump.gpg > db-$TS.dump
sha256sum -c manifest-$TS.txt
# 2. Stop app/worker (keep proxy as appropriate)
docker compose -f docker-compose.prod.yml stop api worker
# 3. Restore database into a clean database
docker compose exec -T db pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists < db-$TS.dump
# 4. Restore uploads
tar -C /var/lib/adcms -xzf uploads-$TS.tar.gz
# 5. Start and verify
docker compose -f docker-compose.prod.yml up -d
./scripts/healthcheck.sh
```

Restores are performed to a clean environment first; production restore requires
approval and an incident/change record.

---

## 7. Verification

- Automated restore to a disposable environment on a schedule (e.g., monthly).
- Verify row counts/integrity checks and that a known synthetic record and document are
  retrievable.
- Record restore time and result; compare against RTO/RPO.
- A backup is not considered valid until a restore has been verified.

---

## 8. Pre-deployment backup

Before any migration or upgrade:

1. Take a full backup.
2. Verify checksum and restorability.
3. Proceed only if the backup is valid.
4. Keep the backup until the release is confirmed stable.

---

## 9. Roles and responsibilities

| Role | Responsibility |
| --- | --- |
| Operations Lead | Runs/automates backups; monitors failures |
| Security Lead | Key management/access review |
| Privacy Lead | Retention/erasure considerations |
| Owner | Approves retention and restore-to-production actions |

---

## 10. Failure handling

- Backup failure alerts operations; retry; escalate if persistent.
- Off-site replication failure is a high-priority incident.
- Missing/ corrupt backup blocks deployment.
- All backup/restore actions are logged (no secrets).

---

## 11. Testing link

Operational tests: TC-OPS-001/002/003/005/009/017. Restore drills are required in
Stage 10/11 acceptance.
