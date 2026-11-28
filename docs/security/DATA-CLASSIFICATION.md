# Data Classification and Handling

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Related:** `DATA-PRIVACY.md`, `SECURITY-REQUIREMENTS.md`, `../architecture/DATABASE-DESIGN.md`

---

## 1. Classification levels

| Level | Label | Definition | Examples |
| --- | --- | --- | --- |
| P | **Public** | Safe to disclose publicly | Service catalog names, branch addresses, clinic hours |
| I | **Internal** | Non-public operational data; limited harm if disclosed | Branch configs, role definitions, settings (non-secret), report definitions |
| C | **Confidential** | Business-sensitive; unauthorized disclosure causes material harm | Financial ledgers, invoices, payments, HMO claims, pricing overrides, audit metadata |
| S | **Sensitive Personal Information (SPI/PHI/PII)** | Identifies a person or relates to health; high harm | Patient names, birth dates, contact details, medical history, documents, HMO membership, credentials/session secrets |

Anything containing SPI is treated as SPI even if other fields are Internal.

---

## 2. Handling matrix

| Control | P | I | C | S |
| --- | --- | --- | --- | --- |
| Encryption in transit | Recommended | Required | Required | Required |
| Encryption at rest | — | Recommended | Required | Required (volume + field-level for narratives) |
| Access control | Public | Auth + role | Auth + role + branch | Auth + role + branch + need-to-know; clinical/financial separation |
| Audit logging | — | Change audit | Full financial audit | Access + change audit; no payload logging |
| Logging of values | Allowed | Allowed (non-secret) | IDs/amounts only, no sensitive payloads | Never log values; IDs only, redacted |
| Display/masking | — | Normal | Normal to authorized | Mask where full value not needed; reveal on demand with audit |
| Export | — | Restricted | Authorized + audited | Authorized + purpose-limited + audited; encryption |
| Backups | — | Included | Included, encrypted | Included, encrypted, access-restricted |
| Retention | Indefinite | Policy | Legal/financial policy | Policy; clinical/legal holds apply |
| Disposal | — | Standard | Secure | Secure destruction; audited; no ordinary UI delete |
| Third-party sharing | — | — | Contract + approval | Lawful basis + DPA + minimization |

---

## 3. Field-level mapping (selected)

| Table / field | Level | Handling |
| --- | --- | --- |
| `patients.first_name`, `last_name`, `birth_date`, `contact_*`, `email`, `address` | S | Access-controlled; masked in lists where possible; audited reads |
| `patient_medical_histories.*` | S | Field-encrypted narrative; strict permission; audited |
| `patient_documents.*` + content | S | Protected storage; authenticated download; audited |
| `patient_hmo_memberships.member_no` | S | Access-controlled |
| `users.password_hash`, `mfa_secret_enc` | S | Never logged; hashed/encrypted |
| `sessions.id` | S | Never logged |
| `appointments.*` | S (patient-linked) | Branch-scoped; audited |
| `invoices`, `payments`, `refunds`, `hmo_*` | C | Financial permissions; immutable; audited |
| `audit_logs.before_summary/after_summary` | S | Minimized; no secrets; no full clinical payloads |
| `service_categories`, `services.name` | P | Public catalog |
| `branch_service_prices` | C | Financial permission |
| `system_settings.value` | I/C | No secrets; business policy may be Confidential |
| `branches.address` | P | Public |
| `roles`, `permissions` | I | Admin-only |

---

## 4. Data flow classification

| Flow | Data | Protection |
| --- | --- | --- |
| Browser → proxy → web/API | S/C | TLS; session cookie; CSRF |
| API → PostgreSQL | S/C | Private network; encrypted volume; least-privilege role |
| API → storage | S | Private network; protected volume; authenticated download |
| API/worker → Redis | I (IDs only) | Private network; no PHI payloads |
| Backup → off-site | S/C | Encrypted archive; access-controlled |
| CI → GHCR → VM | I (artifacts) | Immutable images; restricted credentials |
| Future external providers | S (minimized) | DPA, consent where needed, adapter, vendor review |

---

## 5. Masking and display

- Lists show minimal identifiers (name, patient no., status); full contact/clinical
  detail on the profile with permission.
- Financial amounts visible to financial roles; clinical users do not automatically see
  financials and vice versa.
- Screenshots and support artifacts must use synthetic data only.

---

## 6. Logging rules

- Never log: passwords, hashes, MFA secrets, session tokens, full card data, CVV/PIN,
  full clinical narratives, or unnecessary SPI.
- Log identifiers and actions (actor, branch, entity type/id, result).
- Redact sensitive keys centrally; test redaction (TC-AUD-003/004).
- Error responses never include SQL, stack traces or sensitive values.

---

## 7. Retention and disposal by class

| Class | Retention | Disposal |
| --- | --- | --- |
| P | Indefinite | Standard |
| I | Per policy | Standard |
| C | Financial/legal retention (policy) | Secure deletion/archival |
| S | Clinical/legal retention (policy; OQ-028) | Secure destruction; audited; holds honored |

---

## 8. Responsible use

- All development, testing, demos, screenshots, prompts and fixtures use **synthetic**
  data.
- Real patient data must never be copied into non-production environments.
- Any exception requires written approval and a documented compensating control.
