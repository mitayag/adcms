# Requirements-to-Database Traceability (Stage 2A/2B)

**Project:** ADCMS
**Stage:** 2A/2B — Database foundation, identity, RBAC and audit schema
**Source:** `docs/requirements/SRS.md`, `docs/architecture/DATABASE-DESIGN.md`
**Status:** Schema foundation implemented; Stage 2B identity, request-level RBAC/branch
guards, sessions, MFA state and audit services are implemented. Business modules remain
out of scope.

> This is the database traceability matrix. It does not change the functional
> implementation statuses in `docs/requirements/RTM.md`; schema existence is not feature
> completion.

---

## 1. Functional domains

| Requirements | Database tables | Schema status |
| --- | --- | --- |
| FR-002 centralized database | `branches`, all shared tables | Schema implemented |
| FR-003–FR-005 branches, hours, holidays, assignments | `branches`, `branch_operating_hours`, `branch_holidays`, `user_branches`, `dentist_branches` | Schema implemented |
| FR-006–FR-008 shared patients, branch reporting, branch restrictions | `patients`, branch-owned tables, `user_branches`, `audit_logs` | Schema implemented; request authorization Stage 2B |
| FR-009–FR-016 patient registration/search/duplicates/updates/history/documents/audit | `patients`, `patient_documents`, `patient_medical_histories`, `appointments`, `payments`, `audit_logs` | Schema implemented; APIs Stage 3B |
| FR-017–FR-023 dentists, branches, schedules, leaves, conflicts, reassignment | `dentists`, `dentist_branches`, `dentist_schedules`, `dentist_unavailability`, `appointments` | Schema implemented; services Stage 3C/4A |
| FR-024–FR-036 reservations, availability, 60-min slots, confirmation, fees, refunds, reschedule, expiry, reminders | `appointments`, `appointment_status_history`, `appointment_schedule_history`, `reservation_fees`, `reservation_fee_applications`, `refunds` | Schema implemented; workflows Stage 4A–4C; reminders proposed |
| FR-037–FR-042, FR-073, FR-081 services, pricing, categories, branch availability | `service_categories`, `services`, `branch_service_prices`, `dentist_service_eligibility` | Schema implemented; APIs Stage 5A |
| FR-043–FR-054 billing, invoices, payments, discounts, refunds, balances, attribution, authorization | `invoices`, `invoice_items`, `invoice_adjustments`, `payments`, `payment_allocations`, `refunds`, `reservation_fee_applications` | Schema implemented; services Stage 5B/5C |
| FR-055–FR-061 HMO providers, memberships, LOAs, coverage, claims, settlements, reports | `hmo_providers`, `patient_hmo_memberships`, `hmo_authorizations`, `hmo_claims`, `hmo_settlements`, `hmo_settlement_allocations` | Schema implemented; services Stage 6 |
| FR-062–FR-071 reporting | Query projections over transactional tables (no report tables in 2A) | Schema inputs available; reporting Stage 7 |
| FR-072 branding | No database entity (assets/config) | Not applicable |
| FR-074–FR-075 specializations/eligibility | `dentist_service_eligibility`; specialization catalog pending design | Eligibility implemented; specialization catalog Stage 3C |
| FR-076–FR-080 proposed | No speculative tables added | Deferred/proposed |

## 2. Non-functional domains

| Requirement | Database control | Evidence |
| --- | --- | --- |
| NFR-002/003 RBAC and branch restrictions | `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `user_branches`; branch columns | Schema foundation; Stage 2B guards and security tests |
| NFR-007/008 audit | `audit_logs`; app role cannot UPDATE/DELETE audit rows | Stage 2A tests |
| NFR-013 double-booking prevention | `appointments` GiST exclusion constraint on dentist + `tstzrange` | Overlap test passed |
| NFR-003 cross-branch financial integrity | Composite FKs plus payment-allocation, reservation-fee, HMO-settlement and refund branch guards | Acceptance tests passed |
| NFR-014 financial integrity | Decimal money, checks, unique idempotency keys, append-only privilege restrictions | Financial tests passed |
| NFR-015 privacy/retention | Sensitive fields, archival columns, encrypted medical notes field | Schema implemented; retention policy pending |
| NFR-024 persistent data | PostgreSQL named volume | Persistence verified Stage 1B |
| NFR-026 migrations | Seven versioned Prisma migrations, fresh init and drift tests | Stage 2A/2B tests passed |
| NFR-030 secrets | Runtime/migration passwords in ignored env; no committed credentials | Secret scans passed |
| NFR-031 scanning | Container scans for app and migrate images | 0 critical/high after remediation |

## 3. Entity ownership

| Ownership | Tables |
| --- | --- |
| Global | `patients`, `dentists`, `services`, `service_categories`, `hmo_providers`, `roles`, `permissions`, `users`, `system_settings` (global scope) |
| Branch-owned | `appointments`, `invoices`, `payments`, `refunds`, `reservation_fees`, `patient_documents`, `hmo_claims`, `hmo_settlements`, `audit_logs`, schedules/availability, branch prices |
| Child of parent | `invoice_items`, `invoice_adjustments`, `payment_allocations`, `hmo_settlement_allocations`, status/schedule history, `reservation_fee_applications` |

Branch ownership is a data-model dimension, not complete authorization. Request-level
branch and role enforcement belongs to Stage 2B and later service stages.

## 4. Known gaps after Stage 2A

- No business API/service logic, authentication/RBAC enforcement, UI modules or reports.
- Dentist specialization catalog is not yet modeled separately from the free-text
  dentist profile; to be resolved in Stage 3C without changing this foundation silently.
- Reporting is query-based; no materialized report tables are introduced.
- Retention periods and privacy notices remain pending clinic/legal approval.
