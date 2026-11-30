# Requirements Traceability Matrix (RTM)

**Project:** Alejandrino Dental Clinic Management System (ADCMS)  
**Requirements baseline:** 0.3  
**Stage:** 2B — authentication/RBAC/audit formally closed with advisories; business modules not started
**Generated from:** `docs/requirements/SRS.md` (sole source of requirement IDs)

This matrix maps all **114** requirement identifiers (81 functional + 33 non-functional)
to module, source, priority, approval, target release, implementation stage, planned
component and planned test cases. Implementation, verification and acceptance are tracked
as separate fields. Stage 0 established the baseline; Stage 2A implements the database foundation; Stage 2B
implements authentication, request-level RBAC/branch scope and audit. Business modules
remain not started.

Status vocabulary: `PROPOSED`, `APPROVED`, `NOT_STARTED`, `IN_PROGRESS`, `IMPLEMENTED`,
`VERIFIED`, `ACCEPTED`, `DEFERRED`, `BLOCKED`.

- Rows not touched by Stage 2A remain `NOT_STARTED` / `NOT_VERIFIED` / `NOT_ACCEPTED`.
- Stage 2A updates only database-foundation evidence; no business requirement is accepted.

## Coverage summary

- Functional requirements: **81** (FR-001 … FR-081)
- Non-functional requirements: **33** (NFR-001 … NFR-033)
- Total requirement IDs: **114**
- Requirement IDs with a planned test case: **114 / 114**
- Planned test cases in inventory: **121**

## Functional requirements

| ID | Requirement | Module | Source | Priority | Approval | Target release | Stage | Planned component | Planned test cases | Impl. status | Verification | Acceptance | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FR-001 | Provide a responsive web-based application. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 2C | AppShell (apps/web) | TC-UI-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-002 | Maintain a centralized database shared by authorized branches. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 2A | Database (packages/database) | TC-BRANCH-007 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 2A: 40-table schema and migrations; request authorization pending |
| FR-003 | Create, update, activate and deactivate clinic branches. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 3A | BranchesModule | TC-BRANCH-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-004 | Configure branch operating hours and holidays. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 3A | BranchesModule | TC-BRANCH-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-005 | Assign employees and dentists to one or multiple branches. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 3A/3C | BranchesModule + IdentityModule | TC-BRANCH-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-006 | Share patient records across authorized branches. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 3B | PatientsModule (cross-branch read) | TC-BRANCH-004, TC-BRANCH-007 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-007 | Generate branch-specific and consolidated reports. | Multi-Branch Management | OWNER | SHOULD | APPROVED | 1.0.0 | 7 | ReportingModule | TC-BRANCH-006, TC-RPT-009 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-008 | Enforce branch-level access restrictions. | Multi-Branch Management | OWNER | MUST | APPROVED | 1.0.0 | 2B | IdentityModule (branch guard) | TC-BRANCH-003, TC-BRANCH-004, TC-SEC-002 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2B formally closed with advisories; branch/IDOR security tests |
| FR-009 | Register new patients. | Patient Information Management | OWNER | MUST | APPROVED | 1.0.0 | 3B | PatientsModule | TC-PAT-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-010 | Search patients across authorized branches. | Patient Information Management | OWNER | MUST | APPROVED | 1.0.0 | 3B | PatientsModule | TC-PAT-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-011 | Detect potential duplicate patient records. | Patient Information Management | DERIVED | SHOULD | APPROVED | 1.0.0 | 3B | PatientsModule (duplicate service) | TC-PAT-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-012 | Update patient information. | Patient Information Management | OWNER | MUST | APPROVED | 1.0.0 | 3B | PatientsModule | TC-PAT-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-013 | View patient appointment history. | Patient Information Management | OWNER | MUST | APPROVED | 1.0.0 | 4A | PatientsModule + AppointmentsModule | TC-PAT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-014 | View patient payment history. | Patient Information Management | OWNER | MUST | APPROVED | 1.0.0 | 5C | PatientsModule + BillingModule | TC-PAT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-015 | Upload and manage authorized patient documents. | Patient Information Management | OWNER | SHOULD | APPROVED | 1.0.0 | 3B | PatientsModule (documents) | TC-PAT-006, TC-SEC-003, TC-SEC-007 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-016 | Maintain an audit trail of patient information changes. | Patient Information Management | DERIVED | MUST | APPROVED | 1.0.0 | 2B | AuditModule | TC-PAT-004, TC-PAT-007, TC-AUD-001 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 2B append-only audit and patient-access interface; patient APIs Stage 3B |
| FR-017 | Register and manage dentist profiles. | Dentist Management | OWNER | MUST | APPROVED | 1.0.0 | 3C | DentistsModule | TC-DENT-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-018 | Assign dentists to multiple branches. | Dentist Management | OWNER | MUST | APPROVED | 1.0.0 | 3C | DentistsModule | TC-BRANCH-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-019 | Configure dentist working days and hours. | Dentist Management | OWNER | MUST | APPROVED | 1.0.0 | 3C | DentistsModule | TC-DENT-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-020 | Configure dentist breaks, leaves and unavailable dates. | Dentist Management | OWNER | MUST | APPROVED | 1.0.0 | 3C | DentistsModule | TC-DENT-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-021 | View dentist appointment schedules. | Dentist Management | OWNER | MUST | APPROVED | 1.0.0 | 4A | SchedulingModule | TC-DENT-006 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-022 | Detect scheduling conflicts across all branches. | Dentist Management | DERIVED | MUST | APPROVED | 1.0.0 | 4A | SchedulingModule (conflict service) | TC-DENT-003, TC-APPT-008 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-023 | Reassign appointments to available dentists. | Dentist Management | DERIVED | MUST | APPROVED | 1.0.0 | 4A/4B | SchedulingModule | TC-DENT-004, TC-APPT-008 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-024 | Allow patients or secretaries to create reservations. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4B | ReservationsModule | TC-RES-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-025 | Display available appointment dates and times. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4A | SchedulingModule (availability) | TC-APPT-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-026 | Allocate one hour per dentist per appointment by default. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4A | SchedulingModule | TC-APPT-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-027 | Assign an available and eligible dentist to a reservation. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4A | SchedulingModule | TC-DENT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-028 | Prevent overlapping dentist appointments across branches. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4A | SchedulingModule (exclusion constraint) | TC-DENT-003, TC-APPT-003, TC-APPT-004, TC-APPT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-029 | Allow authorized secretaries to confirm or reject reservations. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4B | ReservationsModule | TC-RES-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-030 | Record reservation fees and payment references. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4C | ReservationsModule + PaymentsModule | TC-RES-004, TC-RES-010 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-031 | Deduct reservation fees from final treatment bills. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 5C | BillingModule (deposit application) | TC-RES-005, TC-RES-006 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-032 | Support authorized full or partial reservation fee refunds. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4C/5C | ReservationsModule + PaymentsModule (refunds) | TC-RES-007, TC-RES-008, TC-RES-009 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-033 | Support appointment cancellation and rescheduling. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4C | ReservationsModule | TC-APPT-007, TC-RES-010 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-034 | Maintain appointment statuses and status history. | Reservations and Appointments | OWNER | MUST | APPROVED | 1.0.0 | 4B | AppointmentsModule (status machine) | TC-APPT-006, TC-APPT-007, TC-UI-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-035 | Expire unpaid reservations according to configurable policies. | Reservations and Appointments | DERIVED | MUST | APPROVED | 1.0.0 | 4C | ReservationsModule (expiry worker) | TC-RES-003, TC-RES-007 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-036 | Support future appointment reminder integrations. | Reservations and Appointments | PROPOSED | COULD | PROPOSED | TBD (post-1.0) | Future | NotificationsAdapter (future) | TC-FUT-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-037 | Create and manage dental services. | Dental Services and Pricing | OWNER | MUST | APPROVED | 1.0.0 | 5A | ServicesModule | TC-SVC-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-038 | Configure standard service prices. | Dental Services and Pricing | OWNER | MUST | APPROVED | 1.0.0 | 5A | ServicesModule (pricing) | TC-SVC-002, TC-BILL-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-039 | Support branch-specific pricing. | Dental Services and Pricing | DERIVED | SHOULD | APPROVED | 1.0.0 | 5A | ServicesModule (branch price) | TC-SVC-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-040 | Configure estimated dental procedure duration. | Dental Services and Pricing | OWNER | MUST | APPROVED | 1.0.0 | 5A | ServicesModule | TC-SVC-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-041 | Configure applicable reservation fees. | Dental Services and Pricing | OWNER | MUST | APPROVED | 1.0.0 | 5A | ServicesModule | TC-SVC-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-042 | Activate or deactivate dental services. | Dental Services and Pricing | OWNER | MUST | APPROVED | 1.0.0 | 5A | ServicesModule | TC-SVC-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-043 | Generate itemized patient bills. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5B | BillingModule | TC-BILL-001, TC-BILL-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-044 | Support multiple dental services in a single bill. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5B | BillingModule | TC-BILL-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-045 | Record reservation fee deductions. | Billing and Payment Management | DERIVED | MUST | APPROVED | 1.0.0 | 5C | BillingModule | TC-RES-005, TC-RES-006 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-046 | Support authorized discounts and adjustments. | Billing and Payment Management | DERIVED | MUST | APPROVED | 1.0.0 | 5C | BillingModule (adjustments) | TC-BILL-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-047 | Support multiple payment methods in a single transaction. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5C | PaymentsModule | TC-PAY-001, TC-PAY-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-048 | Support partial payments. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5C | PaymentsModule | TC-PAY-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-049 | Track outstanding patient balances. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5C | BillingModule (balances) | TC-BILL-004, TC-PAY-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-050 | Record full and partial refunds. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5C | PaymentsModule (refunds) | TC-RES-008 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-051 | Generate printable payment acknowledgments. | Billing and Payment Management | DERIVED | SHOULD | APPROVED | 1.0.0 | 5C | PaymentsModule (documents) | TC-PAY-006 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-052 | Maintain financial transaction history. | Billing and Payment Management | OWNER | MUST | APPROVED | 1.0.0 | 5C | PaymentsModule (ledger) | TC-PAY-004, TC-PAY-007, TC-AUD-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-053 | Record the branch and employee responsible for each transaction. | Billing and Payment Management | DERIVED | MUST | APPROVED | 1.0.0 | 5C | PaymentsModule | TC-PAY-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-054 | Require appropriate authorization for financial voids, refunds and adjustments. | Billing and Payment Management | DERIVED | MUST | APPROVED | 1.0.0 | 5C | IdentityModule + ApprovalsService | TC-RES-009, TC-BILL-002, TC-PAY-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-055 | Register accredited HMO providers. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | HmoModule | TC-HMO-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-056 | Record patient HMO membership information. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | HmoModule | TC-HMO-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-057 | Record letters of authorization and approval references. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | HmoModule | TC-HMO-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-058 | Record covered and non-covered treatment amounts. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | HmoModule | TC-HMO-002, TC-HMO-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-059 | Track HMO claims and receivables. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | HmoModule (receivables) | TC-HMO-003, TC-HMO-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-060 | Record HMO settlements. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | HmoModule (settlements) | TC-HMO-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-061 | Generate HMO receivable and settlement reports. | HMO Management | OWNER | MUST | APPROVED | 1.0.0 | 6 | ReportingModule (HMO) | TC-HMO-006, TC-RPT-008 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-062 | Generate daily appointment reports. | Dashboard and Reporting | OWNER | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-063 | Generate daily collection reports. | Dashboard and Reporting | OWNER | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-064 | Generate branch financial reports. | Dashboard and Reporting | OWNER | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-065 | Generate dentist appointment and utilization reports. | Dashboard and Reporting | DERIVED | SHOULD | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-066 | Generate payment method breakdown reports. | Dashboard and Reporting | DERIVED | SHOULD | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-067 | Generate reservation fee and refund reports. | Dashboard and Reporting | DERIVED | SHOULD | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-006 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-068 | Generate outstanding patient balance reports. | Dashboard and Reporting | OWNER | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-BILL-004, TC-HMO-005, TC-RPT-007 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-069 | Generate HMO receivable and settlement reports. | Dashboard and Reporting | OWNER | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-HMO-006, TC-RPT-008 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-070 | Generate consolidated multi-branch reports. | Dashboard and Reporting | OWNER | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-BRANCH-006, TC-RPT-009 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-071 | Generate cancelled and no-show appointment reports. | Dashboard and Reporting | DERIVED | MUST | APPROVED | 1.0.0 | 7 | ReportingModule | TC-RPT-010 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-072 | Support clinic branding and logo configuration. | Clinic-Specific Enhancements | OWNER | MUST | APPROVED | 1.0.0 | 2C | AppShell (branding settings) | TC-BRAND-001 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-073 | Support dental service categorization. | Clinic-Specific Enhancements | OWNER | SHOULD | APPROVED | 1.0.0 | 5A | ServicesModule (categories) | TC-SVC-001, TC-BRAND-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-074 | Manage dentist specializations. | Clinic-Specific Enhancements | OWNER | SHOULD | APPROVED | 1.0.0 | 3C | DentistsModule (specializations) | TC-DENT-001, TC-BRAND-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-075 | Configure dentist eligibility per dental service. | Clinic-Specific Enhancements | DERIVED | SHOULD | APPROVED | 1.0.0 | 3C/5A | DentistsModule + ServicesModule | TC-DENT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-076 | Support recurring patient appointments. | Clinic-Specific Enhancements | PROPOSED | COULD | PROPOSED | TBD (post-1.0) | Future | ReservationsModule (proposed) | TC-FUT-002 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-077 | Support multi-session treatment management. | Clinic-Specific Enhancements | PROPOSED | COULD | PROPOSED | TBD (post-1.0) | Future | TreatmentsModule (proposed) | TC-FUT-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-078 | Track treatment installment payments. | Clinic-Specific Enhancements | PROPOSED | COULD | PROPOSED | TBD (post-1.0) | Future | BillingModule (proposed) | TC-FUT-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-079 | Support patient referral management. | Clinic-Specific Enhancements | PROPOSED | COULD | PROPOSED | TBD (post-1.0) | Future | PatientsModule (proposed) | TC-FUT-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-080 | Support follow-up appointment scheduling. | Clinic-Specific Enhancements | PROPOSED | SHOULD | PROPOSED | TBD (post-1.0) | Future | ReservationsModule (follow-up) | TC-FUT-006 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| FR-081 | Configure branch-specific service availability. | Clinic-Specific Enhancements | DERIVED | SHOULD | APPROVED | 1.0.0 | 5A | ServicesModule (branch availability) | TC-SVC-005 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |

## Non-functional requirements

| ID | Requirement | Module | Source | Priority | Approval | Target release | Stage | Planned component | Planned test cases | Impl. status | Verification | Acceptance | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NFR-001 | Enforce HTTPS in production. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B/11 | Infrastructure (Nginx/TLS) | TC-OPS-011 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| NFR-002 | Implement role-based access control. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | IdentityModule (RBAC guard) | TC-RBAC-001, TC-RBAC-002, TC-RBAC-003, TC-RES-009, TC-SEC-001 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2B formally closed with advisories; permission guards and security tests |
| NFR-003 | Implement branch-level access restrictions. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | IdentityModule (branch guard) | TC-BRANCH-003, TC-BRANCH-004, TC-SEC-002 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2B formally closed with advisories; branch guards and IDOR tests |
| NFR-004 | Use secure password hashing. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | IdentityModule (password hashing) | TC-AUTH-001, TC-AUTH-005 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2B formally closed with advisories; Argon2id hashing and security tests |
| NFR-005 | Support multi-factor authentication for privileged accounts. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | IdentityModule (MFA/TOTP) | TC-RBAC-004 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2B formally closed with advisories; TOTP, recovery-code and replay tests |
| NFR-006 | Implement secure session expiration. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | IdentityModule (sessions) | TC-AUTH-001, TC-AUTH-003, TC-AUTH-004 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2B formally closed with advisories; hashed sessions, expiry and logout tests |
| NFR-007 | Audit patient record access and changes. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | AuditModule | TC-AUD-001, TC-AUD-003, TC-AUD-004 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 2B append-only audit and patient-access interface; patient APIs Stage 3B |
| NFR-008 | Audit financial transactions. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B/5C | AuditModule + PaymentsModule | TC-PAY-007, TC-AUD-002, TC-AUD-003 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 2B financial-audit interface; financial actions Stage 5C |
| NFR-009 | Provide automated encrypted backups. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B/11 | infrastructure/backup | TC-OPS-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| NFR-010 | Provide tested database recovery procedures. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | infrastructure/backup + docs/deployment | TC-OPS-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| NFR-011 | Protect against common OWASP web application vulnerabilities. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B/9 | Cross-cutting (security) | TC-AUTH-002, TC-PAT-006, TC-AUD-004, TC-OPS-006, TC-SEC-003, TC-SEC-004, TC-SEC-005, TC-SEC-006, TC-SEC-007 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 2B CSRF, rate limiting, validation and security tests; full OWASP review Stage 9 |
| NFR-012 | Provide a responsive web interface. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2C | AppShell + packages/ui | TC-UI-001, TC-UI-002, TC-UI-003, TC-UI-004 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| NFR-013 | Enforce database-level prevention of double booking. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 4A | Database (exclusion constraint) | TC-APPT-003, TC-APPT-004 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 2A: GiST exclusion constraint tested; scheduling API pending |
| NFR-014 | Protect financial transaction integrity and prevent duplicate payments. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 5C | PaymentsModule (ledger) + idempotency | TC-RES-006, TC-RES-008, TC-PAY-003, TC-PAY-004, TC-PAY-008 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| NFR-015 | Support appropriate privacy and data retention controls. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2B | PrivacyModule + retention jobs | TC-PAT-007 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | — |
| NFR-016 | Containerize application components using Docker. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | Infrastructure (Docker) | TC-OPS-001 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: Dockerfiles web/api/worker; local image builds/tests |
| NFR-017 | Manage deployments using Docker Compose. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | Infrastructure (Compose) | TC-OPS-001, TC-OPS-006 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: compose base+dev/test/prod-like; config/smoke verified |
| NFR-018 | Support deployment on a Linux virtual machine. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | Infrastructure (Linux VM) | TC-OPS-001 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 1B: linux/amd64 images built; no Linux VM deployment |
| NFR-019 | Maintain source code and documentation in GitHub. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1A | Repository (.github + docs) | TC-OPS-012 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | GitHub public remote synchronized through Stage 2B; no production release |
| NFR-020 | Implement automated CI/CD using GitHub Actions. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | .github/workflows | TC-OPS-013 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 1B: ci/security workflows created; no GitHub run (remote blocked) |
| NFR-021 | Publish versioned application images to GitHub Container Registry. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | .github/workflows + Docker | TC-OPS-014 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 1B: release workflow prepared; no GHCR publish/digest |
| NFR-022 | Separate development, staging and production environments. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | Infrastructure (env config) | TC-OPS-015 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: dev/test/prod-like separation and required secrets |
| NFR-023 | Provide automated installation and deployment scripts. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | scripts/ (install/deploy) | TC-OPS-016 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | Install/deploy scripts remain Stage 11 |
| NFR-024 | Maintain application data independently of container lifecycles. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | Docker volumes + storage abstraction | TC-OPS-002 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: PostgreSQL/Redis persistence across restarts |
| NFR-025 | Support versioned releases and controlled rollback. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | CI/CD release + deploy scripts | TC-OPS-005 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Versioned local image tags; rollback workflow/tests pending |
| NFR-026 | Support automated database migrations. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 2A | packages/database (Prisma migrate) | TC-OPS-004 | IMPLEMENTED | VERIFIED | ACCEPTED | Stage 2A/2B: 7 migrations, 84/84 tests, drift/backup restore; CI/Security success |
| NFR-027 | Implement application and container health checks. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | HealthModule + Compose healthchecks | TC-OPS-001 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: liveness/readiness, Compose healthchecks, outage/recovery |
| NFR-028 | Provide automated backup and restoration scripts. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | scripts/backup.sh + restore.sh | TC-OPS-003 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | Backup/restore scripts remain Stage 11 |
| NFR-029 | Require authorized approval for production deployment. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | CI/CD production gate | TC-OPS-010 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | No production deployment workflow/authorization implemented |
| NFR-030 | Manage credentials and secrets outside source control. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B | Secrets management | TC-OPS-007 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: required secrets, no secrets in images/repo; prod store future |
| NFR-031 | Implement automated dependency and container vulnerability scanning. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 1B/9 | CI security scanning | TC-OPS-008 | IMPLEMENTED | VERIFIED | NOT_ACCEPTED | Stage 1B: Trivy 0 all severities, SBOM, audit; CI workflow prepared |
| NFR-032 | Perform post-deployment verification. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 11 | scripts/healthcheck.sh + deploy job | TC-OPS-009 | NOT_STARTED | NOT_VERIFIED | NOT_ACCEPTED | No deployment/post-deploy verification performed |
| NFR-033 | Maintain deployment and disaster recovery documentation. | Platform / Cross-cutting | OWNER | MUST | APPROVED | 1.0.0 | 0/11 | docs/deployment | TC-OPS-017 | IN_PROGRESS | NOT_VERIFIED | NOT_ACCEPTED | Stage 1B: Docker/CI/registry docs; backup/DR procedures still pending |

## Traceability notes

- **UI Design Baseline v1.0 (2026-11-29):** `/dashboard` is a synthetic visual preview.
  It does not implement authentication, RBAC, branch enforcement, database models or
  business modules, and it does **not** change any requirement status.
- **Stage 1B (container/GitHub foundation):** NFR-016/017/022/024/027/030/031 are
  implemented and verified locally with container tests/scans. NFR-018/019/020/021/025/
  033 are partial/in-progress. The public GitHub remote was synchronized under explicit
  Stage 2A/2B closure authorization; GHCR publication and production deployment remain
  unauthorized. No business functional requirement is implemented.
- **Stage 1A (development foundation):** no functional requirement is implemented.
  NFR-019 remains `IN_PROGRESS` pending the broader repository/release lifecycle, but
  source and documentation are now synchronized to the authorized public remote. All
  other requirement rows remain `NOT_STARTED`. Stage 1A foundation tests are
  implementation evidence for infrastructure only, not business requirements.
- Every row maps to at least one test case in `docs/testing/TEST-CASE-INVENTORY.md`.
- Requirements marked `PROPOSED` (FR-036, FR-076–FR-080) are **not approved for Release 1.0** and
  require scope validation; their target release is intentionally `TBD`.
- Stage values `Future` denote requirements deferred beyond the 1.0 roadmap and gated on approval.
- Test case IDs are *planned*; none have been executed. Execution results will be recorded
  per stage in stage reports and reflected here.
- The official logo (`assets/branding/clinic-logo.png`) is a preserved project asset and is not
  a requirement implementation.
- Requirement IDs are immutable; future changes are recorded in
  `docs/requirements/REQUIREMENTS-CHANGE-LOG.md` rather than renumbering.
