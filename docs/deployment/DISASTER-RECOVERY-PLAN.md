# Disaster Recovery Plan

**Project:** ADCMS
**Status:** Design baseline (Stage 0). **No infrastructure exists; no drills performed.**
**Related:** `BACKUP-RESTORE-PLAN.md`, `INCIDENT-RESPONSE-PLAN.md`, `DEPLOYMENT-GUIDE.md`, NFR-010/025/028/033, OQ-035/036

---

## 1. Purpose

Define how ADCMS recovers from major failures while protecting patient data and
restoring clinic operations. RTO/RPO are **pending operational approval** (OQ-036) and
are shown as proposals only.

---

## 2. Scope and scenarios

| Scenario | Impact | Primary recovery |
| --- | --- | --- |
| VM/host loss | Full outage | Rebuild VM, restore data, redeploy images |
| Database corruption | Data/outage | Restore verified DB backup; replay if PITR available |
| Ransomware | Encrypted data/host | Isolate, restore from offline backups, rebuild |
| Accidental destructive change | Data loss | Restore from backup; controlled corrections |
| Failed deployment/migration | Partial outage | Roll back image; restore DB if migration destructive |
| Storage loss (uploads) | Missing documents | Restore uploads archive |
| Secret compromise | Security risk | Rotate secrets, revoke sessions, redeploy |
| Network/DNS/TLS failure | Inaccessible | Fix proxy/DNS/cert; failover if available |
| Dependency/registry outage | Cannot deploy | Use cached/previous images; retry |

---

## 3. Objectives (proposed, not approved)

| Metric | Proposed |
| --- | --- |
| RPO | ≤ 24 hours (improve with WAL/PITR if required) |
| RTO | ≤ 4 hours |
| Backup verification | Monthly restore drill |
| DR test | Before production and annually |

---

## 4. Prerequisites

- Encrypted off-site backups with verified restores.
- Documented deployment and environment configuration.
- Versioned, immutable images available in GHCR.
- Secret store access and recovery procedure.
- Contact list and escalation (see incident response plan).
- A clean, reproducible host build procedure.

---

## 5. Recovery procedures

### 5.1 Rebuild host
1. Provision a new Ubuntu 24.04 LTS VM (same or improved sizing).
2. Harden (SSH keys, firewall, NTP, Docker).
3. Create `/opt/adcms`, `/etc/adcms`, `/var/lib/adcms`, `/var/backups/adcms`.
4. Restore secrets from the secret store.
5. Authenticate to GHCR with a read-only token.

### 5.2 Restore data
1. Retrieve the latest verified encrypted backup off-site.
2. Verify checksum/decrypt.
3. Restore PostgreSQL and uploads per `BACKUP-RESTORE-PLAN.md`.
4. Validate integrity and a known synthetic record/document.

### 5.3 Redeploy application
1. Pull the last known-good image digests.
2. Run migrations only if required and reviewed; otherwise deploy matching schema.
3. Start services; verify health/readiness.
4. Run post-deployment verification and smoke tests.

### 5.4 Restore operations
1. Notify stakeholders.
2. Confirm patient-facing operations, then financial reconciliation.
3. Monitor closely; document timeline and actions.
4. Conduct a post-incident review.

---

## 6. Failover and availability

- Initial deployment is single-VM; there is no automatic high availability.
- Recovery relies on backups, reproducible deployment and immutable images.
- If availability requirements increase, evaluate a standby VM/DB replication via ADR
  (not in 1.0).

---

## 7. Data integrity after recovery

- Reconcile financial records against the last verified ledger/backup.
- Identify transactions after the RPO window; document gaps per approved procedure.
- Do not silently recreate or guess lost financial data.
- Re-run critical invariant checks (duplicate payments, deposit applications, HMO
  allocations).

---

## 8. Communications

- Follow `INCIDENT-RESPONSE-PLAN.md` roles (IC, Privacy Lead/DPO, Operations,
  Communications).
- Notify the clinic of downtime, expected recovery and any data impact.
- Assess breach notification obligations if data exposure is suspected.

---

## 9. Testing and maintenance

- Restore drill monthly to a disposable environment; measure RTO.
- Full DR exercise before production and annually.
- Update this plan after drills, incidents, or architecture changes.
- Keep contact and dependency lists current.

---

## 10. Known limitations (Stage 0)

- No infrastructure, backups or drills exist yet.
- RTO/RPO are unapproved proposals.
- Single-VM design means manual recovery; no automatic failover.
- Cross-border/hosting location decisions remain open (OQ-034).
