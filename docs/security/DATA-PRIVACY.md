# Data Privacy

**Project:** ADCMS
**Status:** Design intent (Stage 0). **Not a legal compliance certification.**
**Applicable law (target):** Philippine Data Privacy Act of 2012 (RA 10173), its IRR,
and National Privacy Commission (NPC) issuances.
**Related:** `DATA-CLASSIFICATION.md`, `SECURITY-REQUIREMENTS.md`, `INCIDENT-RESPONSE-PLAN.md`, `../requirements/OPEN-QUESTIONS.md`

> Architecture and documentation do **not** prove legal compliance. A qualified
> privacy/legal reviewer must validate the privacy notice, lawful basis, retention
> schedule and data subject request procedures before production use. See OQ-027–OQ-032.

---

## 1. Roles

| Role | Party | Notes |
| --- | --- | --- |
| Personal Information Controller (PIC) | Alejandrino Dental Clinic | Determines purposes/means |
| Personal Information Processor (PIP) | Hosting/infrastructure providers, future integrations | Must be bound by contract |
| Data Protection Officer (DPO) | To be designated | Contact published in privacy notice |
| Data subjects | Patients, staff, dentists | Rights described below |

Registration with the NPC and appointment of a DPO are organizational decisions to be
confirmed by the clinic (not performed in Stage 0).

---

## 2. Principles

1. **Lawfulness, fairness, transparency** — process only with a lawful basis.
2. **Purpose limitation** — collect for specified clinic purposes only.
3. **Data minimization** — collect only what is necessary.
4. **Accuracy** — allow correction; audit changes.
5. **Storage limitation** — retention schedule, then secure disposal/archival.
6. **Integrity and confidentiality** — technical and organizational safeguards.
7. **Accountability** — policies, records, audits, DPO, breach response.

---

## 3. Lawful basis and consent

- Clinical and financial processing is generally justified by contract, legal
  obligation, or legitimate interests; **consent** is used where required (e.g.,
  optional communications, future reminders/marketing).
- Consent must be freely given, specific, informed, recorded, and withdrawable.
- The final lawful-basis mapping per processing activity must be validated by the
  clinic/legal (OQ-027).

---

## 4. Data subject rights

The system must support (with authorized, audited workflows):

| Right | Support |
| --- | --- |
| Right to be informed | Privacy notice at intake; publicly available notice |
| Right to access | Export of the subject's personal data (authorized) |
| Right to object | Record and honor objections where applicable |
| Right to erasure/blocking | Retention-aware archival; legal/clinical holds may prevent deletion |
| Right to rectify | Patient update with audit |
| Right to data portability | Structured export where feasible |
| Right to damages | Organizational process |
| Right to file a complaint | Notice links to NPC/DPO |

Requests are logged and tracked with a response timeline. Identity of the requester is
verified before disclosure.

---

## 5. Privacy notice

A privacy notice must state: identity/contact of the PIC and DPO, purposes, lawful
basis, categories of data, recipients/processors, retention, data subject rights, how
to exercise them, complaint path, and security measures. It must be present before
production and versioned.

---

## 6. Data minimization and purpose limitation

- Do not collect national IDs, full card numbers, PINs, CVV, or unnecessary clinical
  detail.
- Clinical narratives are limited to what is operationally needed and are access-
  controlled and encrypted.
- Financial data is limited to transaction metadata necessary for reconciliation.
- Analytics (future) must use aggregated/de-identified data.

---

## 7. Retention and disposal

- Retention periods are **configurable policy** (OQ-028), pending clinic/legal
  approval, and may differ for clinical, financial, audit and log data.
- After retention, data is archived or securely disposed per policy; financial and
  audit records may have longer legal retention.
- Disposal is audited; destruction of backups follows the backup retention schedule.
- Patient records are **not** hard-deleted through ordinary UI operations (BR-PAT-08).

---

## 8. Security safeguards (summary)

TLS in transit; encryption at rest; RBAC and branch isolation; server-side
authorization; audit; least privilege; secrets management; encrypted backups;
vulnerability scanning; incident response. Full controls in `SECURITY-REQUIREMENTS.md`.

---

## 9. Processors and cross-border transfers

- Infrastructure/hosting providers act as processors; contracts must include
  confidentiality, security, breach notification and sub-processor terms.
- Cross-border transfers require a lawful basis and appropriate safeguards; hosting
  location (OQ-034) must be evaluated before production.
- Future integrations (reminders, payments, HMO clearinghouses) require vendor review
  and data processing agreements before implementation.

---

## 10. Privacy impact assessment

A DPIA is required before production and before any high-risk change (new integrations,
patient portal, analytics). It should document data flows, risks, controls, residual
risk and approvals.

---

## 11. Breach response

See `INCIDENT-RESPONSE-PLAN.md`. Suspected personal data breaches must be assessed and,
where required, notified to the NPC and affected data subjects without undue delay per
NPC guidance (commonly within 72 hours for NPC notification), with a documented
incident record.

---

## 12. Data subject request procedure (outline)

1. Receive request via published channel; log with ID.
2. Verify identity using approved methods.
3. Assess scope, legal exceptions and retention holds.
4. Fulfil (access/export/rectify/block) within the committed timeline.
5. Record actions and response; notify the requester.
6. Retain the request record per policy.

---

## 13. Open privacy decisions

| Ref | Decision | Status |
| --- | --- | --- |
| OQ-027 | Privacy notice content and lawful basis mapping | OPEN |
| OQ-028 | Retention periods per data category | OPEN |
| OQ-029 | Data subject request workflow and timelines | OPEN |
| OQ-030 | Breach notification roles/contacts | OPEN |
| OQ-031 | Invoicing/tax requirements | OPEN |
| OQ-034 | Hosting location / cross-border posture | OPEN |
