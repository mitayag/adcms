# Incident Response Plan

**Project:** ADCMS
**Status:** Baseline (Stage 0). Operational contacts and escalation details are placeholders
to be completed before production (OQ-030).
**Related:** `DATA-PRIVACY.md`, `THREAT-MODEL.md`, `SECURITY-REQUIREMENTS.md`, `../deployment/DISASTER-RECOVERY-PLAN.md`

---

## 1. Objectives

1. Detect and contain security/privacy incidents quickly.
2. Protect patients and preserve evidence.
3. Restore safe operations.
4. Meet notification and documentation obligations.
5. Learn and improve controls.

---

## 2. Roles

| Role | Responsibility |
| --- | --- |
| Incident Commander (IC) | Coordinates response, decisions, communications |
| Security Lead | Technical investigation, containment, eradication |
| Privacy Lead / DPO | Privacy impact assessment, notification decisions |
| Operations Lead | Infrastructure, backups, restoration, deployment |
| Communications Lead | Internal/external messaging |
| Scribe | Timeline, evidence log, decisions |

A small team may combine roles; the IC must always be named.

---

## 3. Severity levels

| Level | Criteria | Target response |
| --- | --- | --- |
| SEV-1 Critical | Confirmed/suspected mass PHI exposure, ransomware, full compromise, production outage | Immediate; IC engaged; exec/DPO notified |
| SEV-2 High | Limited PHI exposure, privileged account compromise, financial integrity compromise | Within 1 hour |
| SEV-3 Medium | Isolated unauthorized access attempt, single-account compromise, non-critical outage | Within 4 hours |
| SEV-4 Low | Policy violation, minor misconfiguration, no evidence of data impact | Next business day |

Targets are internal goals, not legal deadlines.

---

## 4. Lifecycle

```mermaid
flowchart LR
    D[Detect] --> T[Triage & classify]
    T --> C[Contain]
    C --> E[Eradicate]
    E --> R[Recover]
    R --> N[Notify & document]
    N --> P[Post-incident review]
    P --> I[Improve controls]
```

### 4.1 Detection
Sources: audit/security logs, health/alerting, staff reports, dependency/container
scans, anomaly review, third-party notice.

### 4.2 Triage
Confirm scope, affected data/systems, severity, whether PHI/financial data is involved,
and whether the incident is ongoing.

### 4.3 Containment
- Revoke compromised sessions/credentials; rotate secrets.
- Isolate affected containers/VMs; block offending IPs/accounts.
- Preserve logs/evidence before destructive actions.
- Apply least-disruptive containment first.

### 4.4 Eradication
Remove malware/backdoors, patch the vulnerability, fix misconfiguration, validate.

### 4.5 Recovery
Restore from verified backups if needed, redeploy approved images, run post-deployment
verification and healthchecks, monitor closely.

### 4.6 Notification and documentation
- Privacy Lead assesses breach notification obligations under RA 10173/NPC guidance.
- Notify NPC and affected data subjects where required, without undue delay.
- Document timeline, scope, actions, decisions and evidence.
- Coordinate communications; avoid speculation.

### 4.7 Post-incident review
Blameless review within 5 business days for SEV-1/2: root cause, control gaps, actions
with owners/dates, updates to threat model/tests/runbooks.

---

## 5. Incident-specific playbooks

| Scenario | Immediate actions |
| --- | --- |
| Suspected PHI exposure | Contain access, preserve audit logs, assess scope, engage DPO, prepare notification |
| Cross-branch/IDOR bypass | Disable affected endpoint/feature flag, patch authorization, audit access logs, notify affected branches |
| Credential leakage | Rotate secrets, revoke sessions/tokens, scan repo/history, review access logs |
| Compromised admin account | Revoke sessions, force MFA reset, review actions, isolate changes |
| Ransomware | Isolate host, do not pay, restore from offline backups, assess exfiltration |
| DB/backup exposure | Remove public access, rotate credentials, assess copies, notify as required |
| Financial tampering | Freeze postings, preserve ledger/audit, reconcile, involve owner, restore via approved corrections |
| CI/CD compromise | Disable pipeline/deploy keys, rotate tokens, rebuild images from clean source, audit artifacts |
| Malicious upload | Quarantine file, scan storage, remove if needed, review access logs |

---

## 6. Evidence handling

- Preserve logs, container/VM snapshots and database audit records with timestamps.
- Maintain chain of custody; restrict access; hash artifacts where practical.
- Do not alter production data except to contain an ongoing incident; document every
  action.

---

## 7. Communications

- Single spokesperson (Communications Lead) for external statements.
- Internal updates at defined intervals during SEV-1/2.
- Notifications are factual, privacy-respecting and reviewed by the Privacy Lead/legal.

---

## 8. Contacts (placeholders — complete before production)

| Role | Name | Contact |
| --- | --- | --- |
| Incident Commander | TBD | TBD |
| Security Lead | TBD | TBD |
| DPO / Privacy Lead | TBD | TBD |
| Operations Lead | TBD | TBD |
| Hosting provider support | TBD | TBD |
| Legal counsel | TBD | TBD |

---

## 9. Testing and maintenance

- Tabletop exercise before production and annually thereafter.
- Backup restoration drill (see `../deployment/BACKUP-RESTORE-PLAN.md`).
- Review this plan after any SEV-1/2 incident and at least annually.
- Update the threat model and security tests when controls change.

---

## 10. Post-incident report template

1. Summary and severity.
2. Timeline (UTC and Asia/Manila).
3. Affected systems/data and estimated scope.
4. Root cause.
5. Containment/eradication/recovery actions.
6. Notification decisions and evidence.
7. Control gaps and remediation actions (owner, due date).
8. Lessons learned.
9. Evidence index.
