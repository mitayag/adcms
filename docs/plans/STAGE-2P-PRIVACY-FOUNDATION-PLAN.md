# Stage 2P — Privacy Foundation Implementation Plan

**Project:** ADCMS
**Stage:** 2P — Privacy-by-design, governance and data-subject rights foundation
**Status:** **PROPOSED — NOT AUTHORIZED**
**Prepared:** 2026-11-30
**Depends on:** Stage 2B identity/RBAC/audit foundation; Stage 2C shell; Stage 3A branch foundation
**Primary existing requirement:** NFR-015
**Supporting existing requirements:** NFR-002, NFR-003, NFR-007–NFR-011, NFR-020, NFR-026–NFR-031, FR-006, FR-008, FR-016
**Authority:** `docs/requirements/SRS.md`, `docs/security/DATA-PRIVACY.md`,
`docs/security/DATA-CLASSIFICATION.md`, `docs/security/SECURITY-REQUIREMENTS.md`,
`docs/security/INCIDENT-RESPONSE-PLAN.md`, `docs/PROJECT-ROADMAP.md`,
`docs/development/IMPLEMENTATION-PLAN.md`

> **This is a planning document only.** It does not implement code, migrations, APIs,
> UI, retention jobs, legal advice or regulatory registration. It does not certify
> compliance with RA 10173 or NPC issuances. Implementation requires separate owner
> authorization, DPO/legal review and the stage gates in §16.

> **Legal status note:** This plan distinguishes legal/regulatory requirements from
> recommended technical controls. Applicability depends on facts the clinic must
> confirm (number of personnel, volume of sensitive data, risk, hosting, vendors and
> data-sharing relationships). Qualified Philippine privacy counsel and the designated
> DPO must validate the final position.

---

## 1. Objective

Establish an accountable, auditable privacy foundation before ADCMS processes real
patient data. Stage 2P must make the clinic able to answer, with evidence:

1. What personal data is processed, why, where, by whom and for how long.
2. What lawful basis applies and what the patient was told.
3. How consent is obtained, evidenced, versioned and withdrawn.
4. How data-subject requests are received, verified, fulfilled and refused lawfully.
5. How retention, legal holds and secure disposal work without breaking clinical,
   financial or audit obligations.
6. How exports, disclosures and HMO data sharing are approved, minimized and audited.
7. How a personal data breach is detected, assessed and notified within legal deadlines.
8. How privacy is designed, reviewed and evidenced before production and after material
   change.

The stage is **cross-cutting**. It creates the governance records and technical
primitives that later modules (patients, appointments, billing, HMO and reporting)
must use. It does not replace the privacy obligations of those modules.

---

## 2. Scope

### 2.1 In scope (when separately authorized)

- Privacy governance: DPO designation/registration assessment, processing inventory,
  Privacy Impact Assessment (PIA), Privacy Management Program records, policies,
  training and processor/vendor register.
- Privacy notice lifecycle: versioned notices, publication, patient acknowledgement,
  accessibility and re-notice triggers.
- Consent lifecycle: purpose-specific consent, evidence, withdrawal, withdrawal effects
  and re-consent.
- Data-subject requests (DSR): intake, identity verification, scope assessment, legal
  exceptions, fulfilment/refusal, secure delivery, closure and audit.
- Patient access and portability exports: authorized, purpose-limited, encrypted and
  audited.
- Retention, archival, legal holds and secure disposal metadata and workflows.
- Disclosure register, export approvals and HMO data-sharing controls.
- Privacy incident/breach register, notification evidence and annual reporting support.
- Privacy permissions, separation of duties, access review and privacy audit events.
- Privacy-safe logging, masking, minimization and public-repository safeguards.
- Privacy tests, evidence, RTM updates and documentation when the stage is authorized.

### 2.2 Explicitly out of scope

- Patient portal, patient self-service login or direct patient exports.
- Marketing, analytics, AI/ML, profiling or new integrations.
- New payment, SMS/email, HMO clearinghouse or cloud-storage vendors.
- Real patient-data migration from legacy systems (OQ-032).
- Legal advice, DPO appointment, NPC registration or contract execution by an agent.
- Production deployment, production data, production backups or production access.
- Stage 2C shell/navigation work or Stage 3B+ business-module implementation.
- Any code, schema, migration, endpoint, job or screen before authorization.

---

## 3. Current baseline and gaps

### 3.1 Existing foundation

| Area | Current state | Privacy relevance |
| --- | --- | --- |
| Identity and sessions | Stage 2B authentication, Argon2id, MFA, hashed sessions, re-authentication | Protects access to personal data |
| Authorization | 87 permissions, 5 roles, deny-by-default, branch scope, IDOR controls | Supports least privilege and need-to-know |
| Audit | Append-only `audit_logs`; runtime cannot update/delete | Supports accountability and access review |
| Data classification | P/I/C/S levels and handling rules | Defines protection expectations |
| Clinical encryption | Application-level field encryption for sensitive narrative data; encrypted MFA secret | Protects high-risk data |
| Patient data model | `patients`, `patient_documents`, `patient_medical_histories`, appointments, financial and HMO tables exist | No privacy workflow tables yet |
| Retention | Soft archive patterns; no approved retention schedule or disposal workflow | Gap |
| Notices/consent | Policy intent only | Gap |
| DSR | Policy outline only | Gap |
| Disclosures/HMO | HMO domain tables only | No sharing approval/register |
| Breach | Incident-response outline with placeholders | No breach register or notification evidence |
| PIA/inventory | Design intent only | Gap |
| Public repository | Public GitHub repository; synthetic data only required | No real patient data or secrets permitted |

### 3.2 Material gaps

1. No approved data inventory, lawful-basis map, retention schedule or PIA.
2. No versioned privacy notice, patient acknowledgement or consent records.
3. No DSR queue, identity-verification record or response-deadline tracking.
4. No legal-hold or disposal workflow that outranks erasure requests.
5. No disclosure/recipient register or HMO-sharing approval.
6. No privacy breach register, notification evidence or annual-report workflow.
7. No privacy-specific permissions or DPO/Privacy Officer role separation.
8. No patient-read audit event coverage until Stage 3B; no export/disclosure audit.
9. No processor/vendor register or data-processing agreement tracking.
10. No production privacy gate tying notice, PIA, retention, DPO and training together.

---

## 4. Legal and regulatory baseline

The following is a planning baseline, not a legal opinion. Dates and applicability must
be confirmed by the DPO/legal counsel before implementation and production.

| Instrument | What it establishes | Status / date | ADCMS response |
| --- | --- | --- | --- |
| RA 10173 — Data Privacy Act of 2012 | Principles, lawful processing, data-subject rights, security, breach, DPO, registration | In force; IRR effective 9 September 2016 | Privacy program, controls, notices, DSR, breach plan |
| DPA IRR | Implementing rules for principles, rights, security, registration and breach | Effective 9 September 2016 (15 days after 25 August 2016 Official Gazette publication) | Map controls to DPA/IRR obligations |
| NPC Circular 2023-06 | Security of personal data in government and private sector: DPO, registration, inventory, PIA, Privacy Management Program, training, privacy-by-design/default, retention, access, security and continuity | Effective 30 March 2024; repealed 16-01 | Adopt governance, PIA, access, retention and security controls |
| NPC Circular 2022-04 | Registration of data processing systems and DPO; notification of automated decision-making/profiling; NPC Seal | Effective 11 January 2023; 180-day transitory period ended 10 July 2023 | Assess mandatory/voluntary registration; register DPO/DPS or file exemption declaration if applicable |
| NPC Circular 2026-01 | Updated PIA guidelines; mandatory PIA categories; sign-off, annual review and transitory rules | Published 24 November 2026; effective 15 calendar days after publication; 120-day transitory period; supersedes NPC Advisory 2017-03 | Conduct PIA before production; plan for stricter requirement |
| NPC Circular 16-03 | Personal data breach management; 72-hour notification; 5-day full report; annual security incident report | In force; effectivity 15 days after publication | Breach register, notification evidence, ASIR support |
| NPC Circular 2023-04 | Guidelines on consent: freely given, specific, informed, evidenced, granular, withdrawable, no implied/blanket consent | In force; dated 7 November 2023 | Consent records and UI must satisfy these elements |
| NPC Advisory 2021-01 | Data-subject rights guidance; clear procedures; generally 30 working days plus up to 15 working days for complex requests | Guidance; in force | DSR procedure and deadline tracking |
| NPC Circular 2020-03; NPC Advisory 2025-01 | Data sharing; DSA optional but recommended; sharing still requires a lawful basis and transparency | In force/guidance | HMO and third-party sharing design |
| NPC Advisory 2025-02 | Privacy engineering across the system life cycle; privacy-by-design/default | Guidance | Apply in design, testing, deployment and operations |

### 4.1 Applicability notes

- **PIA:** ADCMS processes health information, financial information and data about
  patients who may be minors, elderly or otherwise vulnerable. A PIA is likely mandatory
  under NPC Circular 2026-01; the DPO/legal must confirm and document the determination.
  A PIA must also be refreshed for material changes, new vendors or new processing.
- **Registration:** mandatory NPCRS registration depends on the Section 5 thresholds
  (250+ personnel, sensitive personal information of 1,000+ individuals, or processing
  likely to pose a risk). The clinic must assess and document mandatory versus
  voluntary registration or exemption. Do not assume the clinic is exempt merely
  because it is small.
- **Consent is not the default basis for treatment or billing.** Clinical/financial
  processing may rely on contract, legal obligation or legitimate interests where
  lawful; consent is used only where appropriate and must be unbundled from service
  terms. The final lawful-basis mapping is OQ-027.
- **The 2022-04 NPC FAQ contains an apparent date inconsistency** (“11 January 2022”);
  the Circular and NPC announcements confirm effectivity on **11 January 2023**.
- **2026-01 is not assumed effective on the date of this plan.** If published on
  24 November 2026, the 15-day period would end on 9 December 2026, but the DPO/legal
  must confirm actual publication and effectivity. Until then, NPC Circular 2023-06
  remains the operative security/PIA framework.

---

## 5. Data inventory and classification

### 5.1 Inventory model

Each processing activity must record:

- Activity name and process owner.
- Data subjects and whether vulnerable groups are involved.
- Categories of personal data, including sensitive/health/financial data.
- Purpose and lawful basis (with the specific DPA/IRR criterion).
- Source and collection method.
- Systems, storage locations and data flows.
- Internal recipients, external recipients, processors and cross-border transfers.
- Retention period and legal-hold triggers.
- Security controls and access roles.
- PIA reference and risk rating.
- Notice/consent version applicable.
- Review date and change history.

### 5.2 Initial inventory

| Data category | ADCMS examples / tables | Subjects | Purpose and likely basis (to confirm) | Recipients | Retention |
| --- | --- | --- | --- | --- | --- |
| Patient identity and contact | `patients`; identifiers, contact details, address | Patients; guardians for minors | Registration, care, identification, billing, legal obligations; contract/legal obligation/legitimate interest/consent where applicable | Authorized clinic staff/dentists; HMO/payment parties only as necessary | OQ-028; legal/clinical review |
| Clinical and medical records | `patient_medical_histories`, diagnoses, allergies, medications, notes, treatment history | Patients | Treatment, continuity of care, safety, legal/clinical obligations; health data is sensitive | Authorized dentists/clinicians; patient on lawful request | OQ-028; clinical/legal retention |
| Patient documents | `patient_documents`; IDs, authorizations, clinical attachments | Patients | Identity, authorization, care and claims; may contain sensitive/ID data | Authorized staff; HMO/recipient only with basis | OQ-028; document-specific |
| Appointments and reservations | `appointments`, status/schedule history, reservation fees | Patients; dentists/staff | Scheduling, service delivery, reminders, fee administration | Authorized branch staff/dentists | OQ-028; operational/legal |
| Billing, payments and refunds | `invoices`, items, adjustments, payments, refunds, allocations | Patients; staff actors | Billing, payment, accounting, tax, dispute and audit obligations | Authorized finance staff; accountant/auditor; payment provider if approved | Financial/tax/legal retention |
| HMO membership, authorizations, claims and settlements | HMO tables | Patients; HMO members | Coverage verification, LOA, claims, receivables and settlement; contract/legal obligation/consent where required | HMO provider; authorized staff; claims processors | OQ-028; financial/contractual |
| Staff identity, roles and branch assignments | `users`, `user_roles`, `user_branches`, dentist profiles | Staff, dentists | Workforce access, scheduling, accountability; contract/legal obligation/legitimate interest | Authorized administrators | Employment/security retention |
| Sessions, MFA and recovery data | `sessions`, `mfa_recovery_codes` | Staff | Authentication, security, incident response | Authorized security/admin staff only | Security retention; short-lived sessions |
| Audit and security records | `audit_logs`, access/security events | Staff and patients (as actors/subjects) | Accountability, security, breach investigation; legal obligation/legitimate interest | DPO, owner, authorized auditors; NPC/legal where required | OQ-028; legal/audit retention |
| Privacy records (future) | Notices, consents, DSRs, legal holds, disclosures, PIAs, vendors, breaches | Patients, representatives, staff | Demonstrate accountability and rights handling | DPO/Privacy Officer; authorized owner/legal | According to privacy-record schedule |
| Backups and logs | Encrypted database/volume backups; structured logs; no PHI payloads | All | Continuity, security, audit | Operations; DPO/security on approved basis | OQ-035; backup policy |

### 5.3 Classification and handling

- Use the existing P/I/C/S model; every patient-linked record is at least **S**.
- Health, HMO, financial, identification documents, credentials and session data are
  high-risk and require need-to-know, branch scope, audit and encryption.
- Privacy records may contain sensitive data: consent evidence, DSR correspondence,
  breach scope, legal-hold details and HMO-sharing records are **C/S**.
- Do not store unnecessary copies of patient documents in privacy records. Link by
  patient ID and retain only the minimum evidence needed.
- No national IDs, full card numbers, PINs or CVV. No PHI in logs, error responses,
  metrics, Redis payloads, CI artifacts, prompts, screenshots or the public repository.
- Test data is synthetic. Never use real patient data in development, demos, prompts,
  screenshots or issue reports.

### 5.4 High-risk data flows

```mermaid
flowchart LR
    P[Patient / guardian] -->|intake, consent, documents| W[Web]
    W --> A[API]
    A --> DB[(PostgreSQL)]
    A --> DS[(Protected document storage)]
    A --> R[(Redis: IDs only)]
    A --> L[Structured logs: no PHI]
    DB --> B[Encrypted backups]
    A -->|approved, minimized| H[HMO / recipient]
    A -->|DSR export| P
    DPO[DPO / Privacy Officer] -->|governance and audit metadata| A
```

Controls: TLS, session/CSRF, least privilege, branch scope, field-level encryption for
narratives, authenticated downloads, approved export channels, encrypted backups,
audit without payloads, and no PHI in public/CI artifacts.

---

## 6. Privacy principles and immediate safeguards

Before Stage 3B collects any patient data, the clinic should complete the following
(organizational items do not require code):

1. **Designate a DPO** and publish a contact channel; assess NPCRS DPO registration.
2. **Approve the data inventory and lawful-basis map** (OQ-027) with DPO/legal.
3. **Conduct and sign off a PIA** covering ADCMS, its modules, vendors, hosting and
   HMO sharing; record residual risk and approvals.
4. **Approve retention periods and legal-hold rules** (OQ-028) before enabling any
   deletion or disposal.
5. **Publish a versioned privacy notice** before production intake; make it accessible
   and available in the languages the clinic uses.
6. **Stand up a DSR channel and procedure** with identity verification and a 30-working-
   day target (plus up to 15 working days where justified).
7. **Complete breach contacts and a 72-hour notification runbook**; remove placeholders
   from the incident-response plan.
8. **Register processors/vendors and execute data-processing terms** before production.
9. **Restrict production access**, use named accounts, review access periodically and
   document break-glass access.
10. **Keep the public repository and CI free of real data and secrets**; sanitize
    screenshots and logs; use synthetic fixtures only.
11. **Train staff** on privacy, access, phishing, breach reporting and DSR handling.
12. **Freeze new data collection** that is not necessary for an approved purpose until
    the inventory and notice cover it.

---

## 7. Requirement coverage and SRS gaps

### 7.1 Existing requirements

| Requirement | Stage 2P treatment |
| --- | --- |
| NFR-015 privacy and retention controls | Primary requirement; currently partial in Stage 2B |
| NFR-002/003 RBAC/branch scope | Extend with privacy permissions and DPO separation |
| NFR-007 patient access/change audit | Emit patient-read, export and disclosure events in Stage 3B |
| NFR-008 financial audit | Reuse for privacy-sensitive financial disclosures |
| NFR-009/010 backups/recovery | Encrypted backups and restore evidence; privacy records included |
| NFR-011 OWASP | Export/DSR endpoints, authorization, rate limits, safe errors |
| NFR-026 migrations | Additive privacy schema and rollback plan, if authorized |
| NFR-030/NFR-031 secrets/scans | No PHI/secrets; scans and dependency gates |
| FR-006/008/016 | Cross-branch privacy access and audit trail |

### 7.2 Candidate SRS additions (unapproved placeholders)

These IDs are **not** in the SRS/RTM and must not be treated as approved. They require a
requirements change request, owner approval, SRS/RTM updates and test-case IDs.

| Candidate ID | Candidate requirement | Why needed |
| --- | --- | --- |
| FR-082 | Publish and version privacy notices; record patient acknowledgement | Transparency and right to be informed |
| FR-083 | Capture, evidence, withdraw and re-consent by purpose | Consent must be granular and demonstrable |
| FR-084 | Receive, verify, track and fulfil data-subject requests | DPA rights and NPC DSR guidance |
| FR-085 | Produce authorized, minimized, audited patient access/portability exports | Access and portability rights |
| FR-086 | Apply approved retention schedules, legal holds and secure disposal | Storage limitation and legal/clinical retention |
| FR-087 | Record disclosures/recipients and control HMO data sharing | Accountability and data-sharing transparency |
| FR-088 | Maintain a privacy incident/breach register and notification evidence | 72-hour breach and annual reporting |
| FR-089 | Maintain privacy governance records: inventory, PIA, DPO, vendors, training | Privacy Management Program |
| NFR-034 | Apply privacy-by-design/default and data minimization | NPC security/PIA and privacy-engineering guidance |
| NFR-035 | Meet defined DSR response targets and accessibility requirements | Rights must be practical, not theoretical |
| NFR-036 | Be breach-notification ready, including evidence and annual reporting | NPC Circular 16-03 |
| NFR-037 | Apply approved data-residency/cross-border safeguards and processor terms | Hosting and vendor decisions |

Do **not** add these to `SRS.md` or `RTM.md` until the owner approves the change request.
If approved, append the IDs at the end; never renumber existing requirements.

---

## 8. Functional design

### 8.1 Privacy notice and acknowledgement

- Versioned notice with effective date, content hash, owner, approval, locale and status.
- Public notice plus intake-specific notice; DPO contact; purposes; lawful basis;
  categories; recipients/processors; cross-border transfers; retention; rights;
  withdrawal; complaint path; security summary.
- Plain language, accessible headings, mobile layout, screen-reader support, readable
  contrast and translations approved by the clinic.
- Patient acknowledgement recorded with notice version, timestamp, channel and (where
  applicable) guardian/representative. Acknowledgement is not a substitute for a valid
  lawful basis.
- Material changes trigger re-notice and, where consent is the basis, re-consent.
- No pre-checked optional consent, no bundled consent, no deceptive design patterns.

### 8.2 Consent management

- Purpose catalogue with granular purposes (for example optional communications or
  specific sharing); clinical/billing purposes are not forced into a single consent.
- Consent record: subject, representative, purpose, notice version, lawful basis,
  evidence, timestamp, channel, expiry/review date, status and withdrawal event.
- Withdrawal must be as easy as giving consent and must stop processing that relies on
  consent, without affecting processing under another lawful basis.
- Immutable consent history; current state derived from events; no silent edits.
- Re-consent when purpose, scope, recipients or notice materially change.
- Consent is never inferred from silence or continued use where the law requires an
  affirmative indication.

### 8.3 Data-subject requests

Workflow:

1. Receive through a published channel; create a request record with a unique ID.
2. Verify identity proportionate to the sensitivity of the request; record method.
3. Confirm scope and clarify; accept authorized representatives/heirs with evidence.
4. Search all relevant systems, including documents, audit and backups where applicable.
5. Assess legal/clinical/financial retention, legal holds, third-party rights and
   exceptions.
6. Fulfil, partially fulfil or refuse with a lawful, written reason.
7. Deliver securely; redact third-party data; encrypt exports; verify recipient.
8. Record actions, decision, evidence and closure; notify the requester.
9. Target 30 working days; where complex/numerous, extend by up to 15 working days and
   notify the reason. DPO/legal confirm the final policy.

Request types: access, rectification, objection, erasure/blocking, portability,
complaint, and information about processing. Erasure does not override medical,
financial, audit or legal-hold obligations; use blocking/archival where appropriate.
Never hard-delete through an ordinary UI action.

### 8.4 Retention, legal holds and disposal

- Retention schedule by data category, with legal/clinical/financial/audit rationale,
  owner, approval date, version and review date. No default periods are invented here.
- Records may be active, archived, eligible for disposal, on hold or disposed.
- Legal hold overrides disposal and erasure; hold record includes scope, authority,
  reason, start, review and release, with restricted access and audit.
- Disposal requires eligibility check, second approval, secure method, certificate and
  audit; backup expiry follows the approved backup schedule.
- Retention jobs must be dry-run, observable and disabled until policy approval.
- DSR erasure interacts with retention and holds; document the decision.
- No destructive operation without explicit written approval where required by
  AGENTS.md.

### 8.5 Export, disclosure and HMO sharing

- Separate permissions for request, approval and delivery; no self-approval.
- Export request: purpose, lawful basis, data subject/request ID, scope, format,
  recipient, delivery method, expiry and approval.
- Minimum necessary fields; no bulk export by default; encrypt at rest/in transit;
  watermark or label where appropriate; authenticated download; audit.
- Disclosure register: recipient, relationship (PIC/PIP), purpose, lawful basis,
  categories, date, approval, DSA/contract reference and retention.
- HMO classification must be decided: separate PIC (data sharing) or PIP (processor
  contract). A DSA is optional but recommended; it does not itself create a lawful
  basis. Confirm transparency and patient notice.
- Share only the minimum necessary for eligibility, LOA, claim or settlement; use a
  secure channel; record the disclosure.
- Law-enforcement or regulatory requests require legal review, valid authority,
  minimization, logging and, where lawful, patient notification.

### 8.6 Privacy incidents and breach management

- Reuse the incident-response lifecycle; add a privacy breach register with:
  discovery time, containment, data/subjects affected, likely harm, notification
  decision, DPO/legal approval, NPC/data-subject notices, remediation and closure.
- Notify NPC and affected subjects within 72 hours where required; submit the full
  report within 5 days unless NPC grants more time. No delay where 100+ subjects or
  sensitive data creates serious harm.
- Use the NPC Data Breach Notification Management System (DBNMS) for notifications.
- Document all security incidents, including those not notifiable; submit the Annual
  Security Incident Report for the prior calendar year through DBNMS by 31 March
  (subject to NPC announcements).
- Tabletop exercise before production; preserve evidence; no PHI in broad notification
  channels; legal/DPO approves messaging.
- Complete the placeholders in `INCIDENT-RESPONSE-PLAN.md` (OQ-030).

### 8.7 Governance, PIA and processors

- DPO/Privacy Officer responsibilities, independence, contact and escalation.
- Processing inventory and PIA register; PIA covers data flows, risks, controls,
  residual risk and sign-off by DPO, process owner and management.
- PIA triggers: new system, new module, new vendor, new integration, material change,
  breach findings, legal change and annual review.
- Processor register: hosting, backup, storage, future SMS/email/payment, malware
  scanning, HMO clearinghouse and any support provider; track DPA/contract, security
  evidence, sub-processors, breach notice, data location, return/delete terms.
- Training records and periodic awareness; role-specific training for clinicians,
  front desk, finance, administrators and DPO.
- Privacy Management Program review at least annually and after material incidents.

---

## 9. Permissions and separation of duties

Proposed permission keys (not implemented until authorized):

| Permission | Purpose | Proposed holders |
| --- | --- | --- |
| `privacy.notice.read` | Read published/current notices | All authenticated staff |
| `privacy.notice.manage` | Draft/publish/retire notice versions | Owner, Privacy Officer |
| `privacy.consent.read` | View consent status/history | Owner, Branch Admin, Privacy Officer |
| `privacy.consent.manage` | Record/withdraw consent | Owner, Branch Admin, Privacy Officer |
| `privacy.request.read` | View DSR queue | Owner, Privacy Officer |
| `privacy.request.manage` | Process DSRs | Privacy Officer |
| `privacy.request.approve` | Approve refusal/exception | Owner/DPO delegate, legal |
| `privacy.export.approve` | Approve access/portability export | Owner, Privacy Officer (not requester) |
| `privacy.disclosure.approve` | Approve third-party disclosure | Owner, Privacy Officer |
| `privacy.retention.manage` | Maintain retention schedule | Owner, Privacy Officer |
| `privacy.legal_hold.manage` | Apply/release legal holds | Owner, Privacy Officer, legal |
| `privacy.breach.manage` | Manage breach register/notifications | Owner, Privacy Officer |
| `privacy.pia.manage` | Maintain PIA and inventory | Privacy Officer/DPO |
| `privacy.vendor.manage` | Maintain processor/DPA register | Owner, Privacy Officer |
| `privacy.audit.read` | Read privacy governance audit metadata | DPO, Owner, authorized auditor |
| `hmo.share.approve` | Approve HMO data sharing | Owner, Privacy Officer |
| `export.read`/`export.deliver` | Create/deliver approved exports | Authorized staff, separated from approval |

- Propose a dedicated `PRIVACY_OFFICER`/DPO role with privacy permissions but **no
  blanket clinical access**. DSR access to patient data must be case-scoped and audited.
- Do not grant privacy approval to the same person who requests or prepares the export.
- Super Administrator remains powerful; privacy actions still require explicit
  permissions, re-authentication and audit.
- Update `RBAC-MATRIX.md`, seed data and security tests only after approval.

---

## 10. Proposed data model

Indicative entities (names and fields are not a migration commitment):

- `privacy_notices`, `privacy_notice_versions`, `privacy_notice_acknowledgements`.
- `consent_purposes`, `consent_records`, `consent_events`.
- `privacy_requests`, `privacy_request_events`, `privacy_request_deliveries`.
- `data_processing_activities`, `pia_records`, `pia_risks`, `pia_actions`.
- `retention_policies`, `retention_assignments`, `legal_holds`, `disposal_records`.
- `disclosure_records`, `disclosure_recipients`, `hmo_sharing_records`.
- `privacy_incidents`, `breach_notifications`, `annual_incident_reports`.
- `processors`, `processor_agreements`, `privacy_training_records`.

Design rules:

- Branch-owned records carry `branch_id`; global patient privacy records carry a
  patient link and explicit branch/context where needed.
- No PHI in privacy metadata beyond the minimum; use patient IDs and references.
- Append-only events for consent, DSR, disclosure, legal hold and breach decisions.
- Enforce foreign keys, immutable posted records and restricted runtime privileges.
- Draft an ADR for the privacy data model, key management and audit boundaries before
  the migration; do not add dependencies without approval.

---

## 11. Proposed API and UI surface

APIs (illustrative, not implemented):

- `/api/v1/privacy/notices`, `/privacy/notices/{version}`, `/privacy/notices/publish`.
- `/api/v1/privacy/consents`, `/privacy/consents/{id}/withdraw`.
- `/api/v1/privacy/requests`, `/privacy/requests/{id}/verify`, `/fulfil`, `/refuse`.
- `/api/v1/privacy/exports`, `/privacy/exports/{id}/approve`, `/download`.
- `/api/v1/privacy/disclosures`, `/privacy/disclosures/{id}/approve`.
- `/api/v1/privacy/retention`, `/privacy/legal-holds`, `/privacy/disposals`.
- `/api/v1/privacy/incidents`, `/privacy/incidents/{id}/notify`.
- `/api/v1/privacy/pia`, `/privacy/vendors`, `/privacy/training`.
- `/api/v1/patients/{id}/privacy` for consent/request context (Stage 3B integration).

UI (when authorized):

- Patient privacy panel: notice version, consent status, DSR history and disclosure
  history, with role-based masking.
- DSR queue with deadlines, identity verification, legal-hold warnings and secure
  delivery.
- Export/disclosure approval screen with purpose, recipient, scope and audit preview.
- Retention/legal-hold dashboard with dry-run disposal, never automatic deletion.
- Breach register and notification evidence view.
- PIA, inventory, vendor and training registers for the DPO/Privacy Officer.
- All screens use the approved ADCMS design system; no new palette, typography, radius
  or generic template. No fake data presented as operational.

---

## 12. Audit, access monitoring and privacy-safe operations

- Emit audit events for notice publication, consent grant/withdrawal, DSR actions,
  export approval/download, disclosure, retention changes, legal holds, disposal,
  breach decisions, PIA/vendor changes and privacy-permission changes.
- Patient read/change events in Stage 3B; no PHI payloads, only IDs, action, actor,
  branch, purpose/request ID, result and timestamp.
- Immutable audit rows; restricted runtime role; no update/delete.
- DPO/owner access-review reports: who accessed what, unusual volume, cross-branch
  access, after-hours access and export/disclosure activity.
- Break-glass access requires a reason, is time-bound and is reviewed.
- Redact logs centrally and test redaction; no secrets, tokens, MFA data, clinical
  narratives or full identifiers in logs/errors.
- Rate-limit DSR intake, exports and sensitive reads; safe generic errors.
- Retain audit/privacy records under the approved retention schedule and legal holds.

---

## 13. Security and privacy controls

| Control area | Required control |
| --- | --- |
| Transport | TLS in production; HSTS; secure cookies; no PHI over plaintext |
| At rest | Encrypted volumes/backups; field-level encryption for narratives and secrets; protected document storage |
| Keys | Managed secret/key store; rotation; separation of duties; no keys in repo/logs |
| Access | Least privilege, branch scope, need-to-know, DPO no blanket clinical access, periodic review |
| Authentication | MFA for privileged roles; re-authentication for high-risk privacy actions; session revocation |
| Minimization | Optional fields optional; no pre-checked consent; collect only necessary data |
| Defaults | Privacy-protective defaults; restricted exports; no public links; no auto-deletion without policy |
| Uploads/downloads | Type/size validation, randomized names, malware scan where available, authenticated downloads, attachment disposition |
| Logging | Structured, redacted, no PHI/secrets; request IDs; retention |
| Backups | Encrypted, access-controlled, restore-tested; retention and disposal aligned |
| Vendors | DPA/processor terms, security review, sub-processor and breach terms, data location |
| Data residency | Decide hosting (OQ-034); assess cross-border safeguards before production |
| Public repo/CI | Synthetic data only; no production dumps, secrets, screenshots or logs with PHI |
| Incident readiness | Contacts, 72-hour runbook, breach register, tabletop, ASIR |
| Assurance | Unit/integration/security/E2E tests; access review; vulnerability scans; pre-production assessment |

---

## 14. Stage sequencing

Stage 2P is proposed as a gated cross-cutting workstream. Adding it to the roadmap
requires owner approval; this plan does not change the authorized stage order.

| Increment | Timing | Scope | Exit gate |
| --- | --- | --- | --- |
| 2P-A Governance | After Stage 2B closure; no code | DPO, inventory, PIA, notice/lawful-basis map, retention, DSR, breach, vendors, training plan | DPO/legal/owner approvals; no production data |
| 2P-B Foundation | After 2C/3A, before 3B | Privacy schema, permissions, notices/consent, DSR, retention/legal hold, disclosure, breach, audit | Privacy tests pass; no Stage 3B until ready |
| 2P-C Patient integration | Stage 3B/4A | Intake notice/consent, patient access audit, documents, exports | Patient journeys audited and minimized |
| 2P-D Financial/HMO integration | Stage 5C/6 | Financial disclosures, HMO sharing, DSA/processor controls | Receivables data shared lawfully and audited |
| 2P-E Retention/reporting | Stage 7/11 | Retention jobs, disposal, reporting, ASIR evidence | Dry-run and restore tests pass |
| 2P-F Production gate | Stage 10/11 | Notice live, PIA signed, DPO/registration, training, breach drill, vendor terms | Owner/DPO/legal production approval |

If the owner prefers not to create a separate roadmap stage, the same increments must
still be completed before Stage 3B and before production; they cannot be waived.

---

## 15. Test and evidence strategy

### 15.1 Test cases to add after approval

| Candidate test ID | Coverage |
| --- | --- |
| TC-PRV-001 | Notice versioning, publication, acknowledgement and re-notice |
| TC-PRV-002 | Consent grant, evidence, granularity, no pre-check, withdrawal, re-consent |
| TC-PRV-003 | DSR intake, identity verification, 30+15 deadline, secure delivery |
| TC-PRV-004 | Rectification/access/portability scope and third-party redaction |
| TC-PRV-005 | Erasure/blocking with retention and legal-hold precedence |
| TC-PRV-006 | Retention eligibility, dry-run, approval, disposal certificate, backup handling |
| TC-PRV-007 | Export/disclosure approval separation, minimization, encryption, audit |
| TC-PRV-008 | HMO data sharing classification, DSA/processor terms, disclosure record |
| TC-PRV-009 | Breach register, 72-hour decision path, notification evidence, ASIR data |
| TC-PRV-010 | Privacy permissions, DPO access, IDOR/cross-branch denial, re-authentication |
| TC-PRV-011 | No PHI/secrets in logs, errors, audit summaries, screenshots or CI artifacts |
| TC-PRV-012 | PIA/inventory/vendor/training records and access review |

### 15.2 Evidence

- `docs/evidence/stage-2p/` for sanitized test output, screenshots, PIA/inventory
  references and approvals.
- Synthetic data only; no real patient data, names, contact details, IDs, screenshots or
  prompts.
- Traceability in `RTM.md`, `TEST-CASE-INVENTORY.md`, `REQUIREMENTS-CHANGE-LOG.md`,
  `RISK-REGISTER.md`, `CHANGELOG.md` and the stage report.
- Actual commands/results recorded; no fabricated or cherry-picked evidence.

---

## 16. Acceptance and production gates

Stage 2P is complete only when all applicable gates have evidence:

### Gate A — Governance

- DPO designated, contact published, registration assessed/completed as applicable.
- Processing inventory and lawful-basis map approved (OQ-027).
- PIA completed and signed off; residual risks accepted by the owner.
- Privacy Management Program, policies, training plan and breach contacts approved.
- Processor register and required DPAs/terms identified.

### Gate B — Rights and transparency

- Versioned privacy notice published and accessible before patient intake.
- Consent purposes, evidence, withdrawal and re-consent tested.
- DSR channel and procedure tested, including 30+15-day tracking and secure delivery.
- Access, rectification, objection, erasure/blocking and portability cases tested.
- HMO/disclosure approvals and records tested.

### Gate C — Retention and security

- Retention schedule and legal-hold rules approved; no unapproved deletion.
- Disposal dry-run, approval, certificate and backup handling verified.
- Encryption, access review, no-PHI logging and export protections verified.
- Backups encrypted and restore-tested; incident runbook and breach tabletop complete.
- No unresolved Critical/High security or privacy finding.

### Gate D — Production

- DPO/legal/owner production privacy sign-off.
- Notice, consent, DSR, retention, disclosure and breach processes live.
- Training completed; vendor terms executed; data residency decided.
- Public repository and CI free of real data/secrets.
- No production data until Stage 11 authorization and all AGENTS.md stop conditions
  are satisfied.

---

## 17. Dependencies and decisions required

### 17.1 Organizational decisions

| Decision | Owner | Status |
| --- | --- | --- |
| DPO identity/contact and registration path | Clinic owner/legal | OPEN |
| Privacy notice content, language and lawful-basis map (OQ-027) | Owner + legal/DPO | OPEN |
| Retention periods by category (OQ-028) | Owner + legal/DPO | OPEN |
| DSR channel, verification and timelines (OQ-029) | Owner + legal/DPO | OPEN |
| Breach roles, contacts and escalation (OQ-030) | Owner + DPO/legal | OPEN |
| HMO classification and sharing basis | Owner + legal/DPO | OPEN |
| Hosting/data residency and processor terms (OQ-034) | Owner + architect | OPEN |
| Export/disclosure approval matrix | Owner + DPO | OPEN |
| Training and access-review cadence | Owner + DPO | OPEN |
| PIA approval and production gate | Owner + DPO/legal | OPEN |

### 17.2 Technical dependencies

- Stage 2B identity, RBAC, branch and audit foundation (accepted).
- Stage 2C shell/UI patterns for any privacy screens.
- Stage 3A branch foundation and Stage 3B patient/document APIs.
- Stage 4A appointments; Stage 5C billing/payments; Stage 6 HMO; Stage 7 reporting.
- Encrypted document storage, backups and secret/key management.
- ADR for the privacy module data model, key management and audit boundaries.
- No new dependency without documented approval and vulnerability review.

---

## 18. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| PIA/inventory treated as paperwork | Unidentified processing, notice gaps | DPO sign-off, data-flow review, annual/material-change refresh |
| Consent used as blanket basis | Invalid consent; rights failures | Lawful-basis map, granular purposes, no bundling/pre-check |
| Notice not understood/accessible | Transparency failure | Plain language, translations, accessibility and usability testing |
| DSR delay or over-disclosure | Regulatory/patient harm | Queue, deadlines, identity verification, redaction, audit |
| Retention over-deletion | Loss of clinical/financial/legal records | Legal holds, approval, dry-run, backups, no auto-delete |
| HMO over-sharing | Unlawful disclosure | Classification, minimum necessary, DSA/processor terms, audit |
| Breach notification delay | Regulatory exposure | 72-hour runbook, contacts, tabletop, evidence templates |
| Real data in public repo/CI | Serious privacy breach | Synthetic-only rule, scans, sanitized evidence, no dumps |
| Vendor/processor failure | Unauthorized access/transfer | DPA, security review, sub-processor control, breach terms |
| Access creep / DPO over-access | Unnecessary PHI exposure | Least privilege, case-scoped access, review, break-glass audit |
| False compliance claim | Misleading assurance | Explicit “not a certification” language; legal review |
| Legal changes (2026-01, DSR, ASIR) | Outdated controls | Monitor NPC issuances; revalidate before implementation |

---

## 19. Official sources

Accessed 2026-11-30. Verify dates and current versions before implementation.

1. RA 10173 — Data Privacy Act of 2012:
   <https://privacy.gov.ph/data-privacy-act/>
2. DPA Implementing Rules and Regulations:
   <https://privacy.gov.ph/implementing-rules-regulations-data-privacy-act-2012/>
3. NPC Circular 2023-06 — Security of Personal Data in the Government and Private Sector:
   <https://privacy.gov.ph/wp-content/uploads/2024/03/NPC-Circular-Repeal-16-01-Signed.pdf>
4. NPC Circular 2023-06 FAQ:
   <https://privacy.gov.ph/wp-content/uploads/2024/12/v12-19-2024_FAQ-NPC-Circular-2023-06_NNJ_JDN.pdf>
5. NPC Circular 2022-04 — Registration:
   <https://privacy.gov.ph/wp-content/uploads/2023/05/Circular-2022-04.pdf>
6. NPC registration FAQs:
   <https://privacy.gov.ph/pips-and-pics/faqs/>
7. NPC Circular 2026-01 — Updated PIA Guidelines:
   <https://privacy.gov.ph/wp-content/uploads/2026/11/24-Nov-2026-Circular-Updated-Guidelines-on-the-Conduct-of-PIA-newspaper-pub.pdf>
8. NPC Circular 16-03 — Personal Data Breach Management:
   <https://privacy.gov.ph/wp-content/uploads/2016/12/sgd-npc-circular-16-03-personal-data-breach-management.pdf>
9. NPC breach reporting guidance:
   <https://privacy.gov.ph/pips-and-pics/breach-reporting/>
10. NPC Circular 2023-04 — Guidelines on Consent:
    <https://privacy.gov.ph/wp-content/uploads/2023/11/NPC-Circular-No.-2023-04_Guidelines-on-Consent_07Nov2023.pdf>
11. NPC Advisory 2021-01 — Data Subject Rights:
    <https://privacy.gov.ph/wp-content/uploads/2026/05/SGD-Advisory-DS-Rights-29-Jan-2021.pdf>
12. NPC Circular 2020-03 — Data Sharing Agreements:
    <https://www.privacy.gov.ph/wp-content/uploads/2021/01/Circular-Data-Sharing-Agreement-amending-16-02-21-Dec-2020-clean-copy-FINAL-LYA-and-JDN-signed-minor-edit.pdf>
13. NPC Advisory 2025-01 — DSA clarifications:
    <https://privacy.gov.ph/wp-content/uploads/2025/07/SGD-2025-01-DSA-Clarification.pdf>
14. NPC Advisory 2025-02 — Privacy Engineering:
    <https://privacy.gov.ph/wp-content/uploads/2025/12/NPC_Advisory2025-02.pdf>
15. NPC Advisory 2026-03 — 2025 ASIR extension (example of annual reporting mechanics):
    <https://privacy.gov.ph/wp-content/uploads/2026/09/For-Publication-Advisory-Grant-of-Additional-Period-to-Submit-2025-ASIRs_08Sept.pdf>
16. NPC Advisories and Circulars index:
    <https://privacy.gov.ph/pips-and-pics/advisories-circulars/>

---

## 20. Change control and stop conditions

- This plan is **PROPOSED** and does not authorize implementation.
- Adding Stage 2P to the roadmap, adding SRS requirements, changing the data model,
  changing permissions/roles or introducing dependencies requires owner approval and
  the applicable change-control records.
- Do not implement privacy code, migrations, screens or jobs until Stage 2B is formally
  closed and Stage 2P is explicitly authorized.
- Do not collect real patient data, import legacy data, deploy to production, publish
  images, change repository visibility or process real data in prompts/screenshots.
- Stop and request approval before any destructive retention/disposal action, any
  production data use, any legal/DPO determination outside the approved scope, or any
  attempt to present this plan as proof of legal compliance.
