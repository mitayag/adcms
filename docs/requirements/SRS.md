# Software Requirements Specification (SRS)

**Project:** Alejandrino Dental Clinic Management System (ADCMS)  
**Document ID:** ADCMS-SRS-001  
**Version:** 0.3 (baseline)  
**Status:** Approved baseline for Stage 0; implementation not started  
**Owner:** Alejandrino Dental Clinic

---

## 1. Introduction

### 1.1 Purpose

This SRS defines the functional and non-functional requirements for ADCMS, a
multi-branch dental clinic management system. It is the authoritative source of
requirement identifiers used by the RTM, test inventory, implementation plan and
all architecture documents. Requirement identifiers are stable and must never be
renumbered.

### 1.2 Scope

Release 1.0 delivers a centralized, secure web application for clinic staff covering
multi-branch management, patient information, dentist management, appointment
scheduling, reservation workflow, dental services and pricing, billing and payments,
HMO tracking, reporting, and secure access with audit trails. Patient-facing portal
functionality and several advanced treatment features are explicitly **not** approved
for Release 1.0 and are marked `PROPOSED` for scope validation.

Out of scope for Stage 0 and for Release 1.0 by default: electronic dental charting/
odontogram, imaging, prescriptions, inventory, commissions, online payment gateways,
tax-compliant e-invoicing integration, expense management, accounting integration and
advanced analytics (see `docs/requirements/SCOPE-AND-PRIORITIES.md`).

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Branch | A physical clinic location; a first-class authorization boundary. |
| Reservation | A request for an appointment that may hold a slot pending fee and confirmation. |
| Reservation fee | A configurable deposit recorded against a reservation, deductible from a bill. |
| HMO | Health Maintenance Organization; coverage is a receivable until settlement. |
| Invoice | Internal itemized bill of dental service charges. |
| Payment | An actual receipt of funds, attributed to a branch and employee. |
| Allocation | The link between a payment/settlement and the invoice/claim it pays. |
| PHI/PII | Protected health information / personally identifiable information. |
| Half-open interval | A time range `[start, end)` so adjacent appointments do not conflict. |
| RTM | Requirements Traceability Matrix. |
| Source: OWNER | Explicitly requested by the project owner. |
| Source: DERIVED | Derived from stated objectives/business rules/security needs. |
| Source: PROPOSED | Supporting/enhancement requirement requiring scope validation. |

### 1.4 References

- `docs/requirements/BUSINESS-RULES.md`
- `docs/requirements/RTM.md`
- `docs/requirements/OPEN-QUESTIONS.md`
- `docs/requirements/SCOPE-AND-PRIORITIES.md`
- `docs/architecture/SYSTEM-ARCHITECTURE.md`
- `docs/architecture/DATABASE-DESIGN.md`
- `docs/security/SECURITY-REQUIREMENTS.md`
- `docs/testing/TEST-CASE-INVENTORY.md`

## 2. Overall description

### 2.1 Product perspective

ADCMS is a greenfield modular monolith. It replaces branch-local paper/spreadsheet
workflows with one system of record. The web app (Next.js) and API (NestJS) share
types, validation and UI packages in a pnpm workspace. PostgreSQL is the system of
record, with database-level constraints for scheduling and financial integrity.
Redis/BullMQ provides background jobs (reservation expiry, retention, notifications).

### 2.2 User classes

Super Administrator, Clinic Owner/Manager, Branch Administrator, Secretary/Receptionist,
Dentist, and Patient (future, separately scoped). Authorization uses explicit
permissions and branch assignments, not role names alone. See
`docs/security/RBAC-MATRIX.md`.

### 2.3 Operating constraints

- Currency PHP; exact decimal arithmetic only (no floating point).
- Time stored UTC; clinic policy evaluated in Asia/Manila; half-open intervals.
- Single Linux VM initially; Docker Compose; no Kubernetes/microservices in 1.0.
- Philippine Data Privacy Act (RA 10173) targeted; legal compliance requires review.
- All test data synthetic.

### 2.4 Assumptions

Documented assumptions (A-xx) are in `docs/requirements/OPEN-QUESTIONS.md` and
`docs/requirements/SCOPE-AND-PRIORITIES.md`. Unresolved business policies are
configurable and must not be hard-coded.

## 3. Functional requirements

Source legend: **OWNER** = explicitly requested; **DERIVED** = derived supporting
requirement; **PROPOSED** = requires scope validation before approval for Release 1.0.
All rows below have approval `APPROVED` unless marked `PROPOSED`. Verification lists
the planned test cases (see `docs/testing/TEST-CASE-INVENTORY.md`); none are executed yet.

| ID | Requirement | Module | Priority | Source | Approval | Release | Stage | Verification (planned) |
|---|---|---|---|---|---|---|---|---|
| FR-001 | Provide a responsive web-based application. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 2C | TC-UI-002 |
| FR-002 | Maintain a centralized database shared by authorized branches. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 2A | TC-BRANCH-007 |
| FR-003 | Create, update, activate and deactivate clinic branches. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 3A | TC-BRANCH-001 |
| FR-004 | Configure branch operating hours and holidays. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 3A | TC-BRANCH-002 |
| FR-005 | Assign employees and dentists to one or multiple branches. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 3A/3C | TC-BRANCH-005 |
| FR-006 | Share patient records across authorized branches. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 3B | TC-BRANCH-004, TC-BRANCH-007 |
| FR-007 | Generate branch-specific and consolidated reports. | Multi-Branch Management | SHOULD | OWNER | APPROVED | 1.0.0 | 7 | TC-BRANCH-006, TC-RPT-009 |
| FR-008 | Enforce branch-level access restrictions. | Multi-Branch Management | MUST | OWNER | APPROVED | 1.0.0 | 2B | TC-BRANCH-003, TC-BRANCH-004, TC-SEC-002 |
| FR-009 | Register new patients. | Patient Information Management | MUST | OWNER | APPROVED | 1.0.0 | 3B | TC-PAT-001 |
| FR-010 | Search patients across authorized branches. | Patient Information Management | MUST | OWNER | APPROVED | 1.0.0 | 3B | TC-PAT-002 |
| FR-011 | Detect potential duplicate patient records. | Patient Information Management | SHOULD | DERIVED | APPROVED | 1.0.0 | 3B | TC-PAT-003 |
| FR-012 | Update patient information. | Patient Information Management | MUST | OWNER | APPROVED | 1.0.0 | 3B | TC-PAT-004 |
| FR-013 | View patient appointment history. | Patient Information Management | MUST | OWNER | APPROVED | 1.0.0 | 4A | TC-PAT-005 |
| FR-014 | View patient payment history. | Patient Information Management | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-PAT-005 |
| FR-015 | Upload and manage authorized patient documents. | Patient Information Management | SHOULD | OWNER | APPROVED | 1.0.0 | 3B | TC-PAT-006, TC-SEC-003, TC-SEC-007 |
| FR-016 | Maintain an audit trail of patient information changes. | Patient Information Management | MUST | DERIVED | APPROVED | 1.0.0 | 2B | TC-PAT-004, TC-PAT-007, TC-AUD-001 |
| FR-017 | Register and manage dentist profiles. | Dentist Management | MUST | OWNER | APPROVED | 1.0.0 | 3C | TC-DENT-001 |
| FR-018 | Assign dentists to multiple branches. | Dentist Management | MUST | OWNER | APPROVED | 1.0.0 | 3C | TC-BRANCH-005 |
| FR-019 | Configure dentist working days and hours. | Dentist Management | MUST | OWNER | APPROVED | 1.0.0 | 3C | TC-DENT-002 |
| FR-020 | Configure dentist breaks, leaves and unavailable dates. | Dentist Management | MUST | OWNER | APPROVED | 1.0.0 | 3C | TC-DENT-002 |
| FR-021 | View dentist appointment schedules. | Dentist Management | MUST | OWNER | APPROVED | 1.0.0 | 4A | TC-DENT-006 |
| FR-022 | Detect scheduling conflicts across all branches. | Dentist Management | MUST | DERIVED | APPROVED | 1.0.0 | 4A | TC-DENT-003, TC-APPT-008 |
| FR-023 | Reassign appointments to available dentists. | Dentist Management | MUST | DERIVED | APPROVED | 1.0.0 | 4A/4B | TC-DENT-004, TC-APPT-008 |
| FR-024 | Allow patients or secretaries to create reservations. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4B | TC-RES-001 |
| FR-025 | Display available appointment dates and times. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4A | TC-APPT-001 |
| FR-026 | Allocate one hour per dentist per appointment by default. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4A | TC-APPT-002 |
| FR-027 | Assign an available and eligible dentist to a reservation. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4A | TC-DENT-005 |
| FR-028 | Prevent overlapping dentist appointments across branches. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4A | TC-DENT-003, TC-APPT-003, TC-APPT-004, TC-APPT-005 |
| FR-029 | Allow authorized secretaries to confirm or reject reservations. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4B | TC-RES-002 |
| FR-030 | Record reservation fees and payment references. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4C | TC-RES-004, TC-RES-010 |
| FR-031 | Deduct reservation fees from final treatment bills. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-RES-005, TC-RES-006 |
| FR-032 | Support authorized full or partial reservation fee refunds. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4C/5C | TC-RES-007, TC-RES-008, TC-RES-009 |
| FR-033 | Support appointment cancellation and rescheduling. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4C | TC-APPT-007, TC-RES-010 |
| FR-034 | Maintain appointment statuses and status history. | Reservations and Appointments | MUST | OWNER | APPROVED | 1.0.0 | 4B | TC-APPT-006, TC-APPT-007, TC-UI-004 |
| FR-035 | Expire unpaid reservations according to configurable policies. | Reservations and Appointments | MUST | DERIVED | APPROVED | 1.0.0 | 4C | TC-RES-003, TC-RES-007 |
| FR-036 | Support future appointment reminder integrations. | Reservations and Appointments | COULD | PROPOSED | PROPOSED | TBD (post-1.0) | Future | TC-FUT-001 |
| FR-037 | Create and manage dental services. | Dental Services and Pricing | MUST | OWNER | APPROVED | 1.0.0 | 5A | TC-SVC-001 |
| FR-038 | Configure standard service prices. | Dental Services and Pricing | MUST | OWNER | APPROVED | 1.0.0 | 5A | TC-SVC-002, TC-BILL-003 |
| FR-039 | Support branch-specific pricing. | Dental Services and Pricing | SHOULD | DERIVED | APPROVED | 1.0.0 | 5A | TC-SVC-002 |
| FR-040 | Configure estimated dental procedure duration. | Dental Services and Pricing | MUST | OWNER | APPROVED | 1.0.0 | 5A | TC-SVC-003 |
| FR-041 | Configure applicable reservation fees. | Dental Services and Pricing | MUST | OWNER | APPROVED | 1.0.0 | 5A | TC-SVC-003 |
| FR-042 | Activate or deactivate dental services. | Dental Services and Pricing | MUST | OWNER | APPROVED | 1.0.0 | 5A | TC-SVC-004 |
| FR-043 | Generate itemized patient bills. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5B | TC-BILL-001, TC-BILL-003 |
| FR-044 | Support multiple dental services in a single bill. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5B | TC-BILL-001 |
| FR-045 | Record reservation fee deductions. | Billing and Payment Management | MUST | DERIVED | APPROVED | 1.0.0 | 5C | TC-RES-005, TC-RES-006 |
| FR-046 | Support authorized discounts and adjustments. | Billing and Payment Management | MUST | DERIVED | APPROVED | 1.0.0 | 5C | TC-BILL-002 |
| FR-047 | Support multiple payment methods in a single transaction. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-PAY-001, TC-PAY-003 |
| FR-048 | Support partial payments. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-PAY-002 |
| FR-049 | Track outstanding patient balances. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-BILL-004, TC-PAY-002 |
| FR-050 | Record full and partial refunds. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-RES-008 |
| FR-051 | Generate printable payment acknowledgments. | Billing and Payment Management | SHOULD | DERIVED | APPROVED | 1.0.0 | 5C | TC-PAY-006 |
| FR-052 | Maintain financial transaction history. | Billing and Payment Management | MUST | OWNER | APPROVED | 1.0.0 | 5C | TC-PAY-004, TC-PAY-007, TC-AUD-002 |
| FR-053 | Record the branch and employee responsible for each transaction. | Billing and Payment Management | MUST | DERIVED | APPROVED | 1.0.0 | 5C | TC-PAY-005 |
| FR-054 | Require appropriate authorization for financial voids, refunds and adjustments. | Billing and Payment Management | MUST | DERIVED | APPROVED | 1.0.0 | 5C | TC-RES-009, TC-BILL-002, TC-PAY-004 |
| FR-055 | Register accredited HMO providers. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-001 |
| FR-056 | Record patient HMO membership information. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-001 |
| FR-057 | Record letters of authorization and approval references. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-002 |
| FR-058 | Record covered and non-covered treatment amounts. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-002, TC-HMO-005 |
| FR-059 | Track HMO claims and receivables. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-003, TC-HMO-005 |
| FR-060 | Record HMO settlements. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-004 |
| FR-061 | Generate HMO receivable and settlement reports. | HMO Management | MUST | OWNER | APPROVED | 1.0.0 | 6 | TC-HMO-006, TC-RPT-008 |
| FR-062 | Generate daily appointment reports. | Dashboard and Reporting | MUST | OWNER | APPROVED | 1.0.0 | 7 | TC-RPT-001 |
| FR-063 | Generate daily collection reports. | Dashboard and Reporting | MUST | OWNER | APPROVED | 1.0.0 | 7 | TC-RPT-002 |
| FR-064 | Generate branch financial reports. | Dashboard and Reporting | MUST | OWNER | APPROVED | 1.0.0 | 7 | TC-RPT-003 |
| FR-065 | Generate dentist appointment and utilization reports. | Dashboard and Reporting | SHOULD | DERIVED | APPROVED | 1.0.0 | 7 | TC-RPT-004 |
| FR-066 | Generate payment method breakdown reports. | Dashboard and Reporting | SHOULD | DERIVED | APPROVED | 1.0.0 | 7 | TC-RPT-005 |
| FR-067 | Generate reservation fee and refund reports. | Dashboard and Reporting | SHOULD | DERIVED | APPROVED | 1.0.0 | 7 | TC-RPT-006 |
| FR-068 | Generate outstanding patient balance reports. | Dashboard and Reporting | MUST | OWNER | APPROVED | 1.0.0 | 7 | TC-BILL-004, TC-HMO-005, TC-RPT-007 |
| FR-069 | Generate HMO receivable and settlement reports. | Dashboard and Reporting | MUST | OWNER | APPROVED | 1.0.0 | 7 | TC-HMO-006, TC-RPT-008 |
| FR-070 | Generate consolidated multi-branch reports. | Dashboard and Reporting | MUST | OWNER | APPROVED | 1.0.0 | 7 | TC-BRANCH-006, TC-RPT-009 |
| FR-071 | Generate cancelled and no-show appointment reports. | Dashboard and Reporting | MUST | DERIVED | APPROVED | 1.0.0 | 7 | TC-RPT-010 |
| FR-072 | Support clinic branding and logo configuration. | Clinic-Specific Enhancements | MUST | OWNER | APPROVED | 1.0.0 | 2C | TC-BRAND-001 |
| FR-073 | Support dental service categorization. | Clinic-Specific Enhancements | SHOULD | OWNER | APPROVED | 1.0.0 | 5A | TC-SVC-001, TC-BRAND-002 |
| FR-074 | Manage dentist specializations. | Clinic-Specific Enhancements | SHOULD | OWNER | APPROVED | 1.0.0 | 3C | TC-DENT-001, TC-BRAND-003 |
| FR-075 | Configure dentist eligibility per dental service. | Clinic-Specific Enhancements | SHOULD | DERIVED | APPROVED | 1.0.0 | 3C/5A | TC-DENT-005 |
| FR-076 | Support recurring patient appointments. | Clinic-Specific Enhancements | COULD | PROPOSED | PROPOSED | TBD (post-1.0) | Future | TC-FUT-002 |
| FR-077 | Support multi-session treatment management. | Clinic-Specific Enhancements | COULD | PROPOSED | PROPOSED | TBD (post-1.0) | Future | TC-FUT-003 |
| FR-078 | Track treatment installment payments. | Clinic-Specific Enhancements | COULD | PROPOSED | PROPOSED | TBD (post-1.0) | Future | TC-FUT-004 |
| FR-079 | Support patient referral management. | Clinic-Specific Enhancements | COULD | PROPOSED | PROPOSED | TBD (post-1.0) | Future | TC-FUT-005 |
| FR-080 | Support follow-up appointment scheduling. | Clinic-Specific Enhancements | SHOULD | PROPOSED | PROPOSED | TBD (post-1.0) | Future | TC-FUT-006 |
| FR-081 | Configure branch-specific service availability. | Clinic-Specific Enhancements | SHOULD | DERIVED | APPROVED | 1.0.0 | 5A | TC-SVC-005 |

## 4. Non-functional requirements


| ID | Requirement | Category | Priority | Approval | Release | Stage | Verification (planned) |
|---|---|---|---|---|---|---|---|
| NFR-001 | Enforce HTTPS in production. | Access control | MUST | APPROVED | 1.0.0 | 1B/11 | TC-OPS-011 |
| NFR-002 | Implement role-based access control. | Access control | MUST | APPROVED | 1.0.0 | 2B | TC-RBAC-001, TC-RBAC-002, TC-RBAC-003, TC-RES-009, TC-SEC-001 |
| NFR-003 | Implement branch-level access restrictions. | Access control | MUST | APPROVED | 1.0.0 | 2B | TC-BRANCH-003, TC-BRANCH-004, TC-SEC-002 |
| NFR-004 | Use secure password hashing. | Security / audit | MUST | APPROVED | 1.0.0 | 2B | TC-AUTH-001, TC-AUTH-005 |
| NFR-005 | Support multi-factor authentication for privileged accounts. | Security / audit | MUST | APPROVED | 1.0.0 | 2B | TC-RBAC-004 |
| NFR-006 | Implement secure session expiration. | Security / audit | MUST | APPROVED | 1.0.0 | 2B | TC-AUTH-001, TC-AUTH-003, TC-AUTH-004 |
| NFR-007 | Audit patient record access and changes. | Security / audit | MUST | APPROVED | 1.0.0 | 2B | TC-AUD-001, TC-AUD-003, TC-AUD-004 |
| NFR-008 | Audit financial transactions. | Security / audit | MUST | APPROVED | 1.0.0 | 2B/5C | TC-PAY-007, TC-AUD-002, TC-AUD-003 |
| NFR-009 | Provide automated encrypted backups. | Backup / recovery | MUST | APPROVED | 1.0.0 | 1B/11 | TC-OPS-003 |
| NFR-010 | Provide tested database recovery procedures. | Backup / recovery | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-003 |
| NFR-011 | Protect against common OWASP web application vulnerabilities. | Application security | MUST | APPROVED | 1.0.0 | 2B/9 | TC-AUTH-002, TC-PAT-006, TC-AUD-004, TC-OPS-006, TC-SEC-003, TC-SEC-004, TC-SEC-005, TC-SEC-006, TC-SEC-007 |
| NFR-012 | Provide a responsive web interface. | Usability | MUST | APPROVED | 1.0.0 | 2C | TC-UI-001, TC-UI-002, TC-UI-003, TC-UI-004 |
| NFR-013 | Enforce database-level prevention of double booking. | Data integrity | MUST | APPROVED | 1.0.0 | 4A | TC-APPT-003, TC-APPT-004 |
| NFR-014 | Protect financial transaction integrity and prevent duplicate payments. | Financial integrity | MUST | APPROVED | 1.0.0 | 5C | TC-RES-006, TC-RES-008, TC-PAY-003, TC-PAY-004, TC-PAY-008 |
| NFR-015 | Support appropriate privacy and data retention controls. | Privacy | MUST | APPROVED | 1.0.0 | 2B | TC-PAT-007 |
| NFR-016 | Containerize application components using Docker. | Deployment / CI | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-001 |
| NFR-017 | Manage deployments using Docker Compose. | Deployment / CI | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-001, TC-OPS-006 |
| NFR-018 | Support deployment on a Linux virtual machine. | Deployment / CI | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-001 |
| NFR-019 | Maintain source code and documentation in GitHub. | Deployment / CI | MUST | APPROVED | 1.0.0 | 1A | TC-OPS-012 |
| NFR-020 | Implement automated CI/CD using GitHub Actions. | Deployment / CI | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-013 |
| NFR-021 | Publish versioned application images to GitHub Container Registry. | Deployment / CI | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-014 |
| NFR-022 | Separate development, staging and production environments. | Environments | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-015 |
| NFR-023 | Provide automated installation and deployment scripts. | Operations | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-016 |
| NFR-024 | Maintain application data independently of container lifecycles. | Operations | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-002 |
| NFR-025 | Support versioned releases and controlled rollback. | Operations | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-005 |
| NFR-026 | Support automated database migrations. | Database | MUST | APPROVED | 1.0.0 | 2A | TC-OPS-004 |
| NFR-027 | Implement application and container health checks. | Observability | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-001 |
| NFR-028 | Provide automated backup and restoration scripts. | Backup / recovery | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-003 |
| NFR-029 | Require authorized approval for production deployment. | Governance | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-010 |
| NFR-030 | Manage credentials and secrets outside source control. | Secrets | MUST | APPROVED | 1.0.0 | 1B | TC-OPS-007 |
| NFR-031 | Implement automated dependency and container vulnerability scanning. | Supply chain | MUST | APPROVED | 1.0.0 | 1B/9 | TC-OPS-008 |
| NFR-032 | Perform post-deployment verification. | Operations | MUST | APPROVED | 1.0.0 | 11 | TC-OPS-009 |
| NFR-033 | Maintain deployment and disaster recovery documentation. | Documentation | MUST | APPROVED | 1.0.0 | 0/11 | TC-OPS-017 |

## 5. External interface requirements

- **Web UI:** Next.js responsive application (desktop, tablet, mobile). See
  `docs/design/UI-UX-SPECIFICATION.md`.
- **API:** versioned REST API with OpenAPI documentation. See
  `docs/architecture/API-DESIGN.md`.
- **Database:** PostgreSQL via Prisma. See `docs/architecture/DATABASE-DESIGN.md`.
- **Jobs:** Redis/BullMQ worker for expiry, retention and notifications.
- **Documents:** protected storage abstraction; local volume now, S3-compatible later.
- **Future integrations:** SMS/email reminder providers, online payment gateways and
  tax-compliant invoicing are interfaces only, not implemented in 1.0.

## 6. Traceability and change control

All 114 requirements are traced in `docs/requirements/RTM.md`. Requirements must not
be renumbered; changes, retirements and additions are recorded in
`docs/requirements/REQUIREMENTS-CHANGE-LOG.md` with rationale and approval status.
Proposed requirements remain `PROPOSED` until the project owner validates scope.

## 7. Requirement counts

- Functional requirements: 81
- Non-functional requirements: 33
- Total: 114
- Proposed (pending validation): 6 functional requirements (FR-036, FR-076, FR-077, FR-078, FR-079, FR-080)
