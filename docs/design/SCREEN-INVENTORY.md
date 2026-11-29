# Screen Inventory

> **Visual status:** Screen existence/roles remain functional planning. Visual style is governed by **ADCMS UI Design Baseline v1.0**; `/dashboard` is implemented as a preview. Preliminary layouts are not visual authority.


**Project:** ADCMS
**Status:** Design baseline (Stage 0)
**Related:** `NAVIGATION-STRUCTURE.md`, `WORKFLOW-WIREFRAMES.md`, `UI-UX-SPECIFICATION.md`

Every screen lists purpose, primary roles, related requirements and implementation
stage. Screens are **not implemented** in Stage 0. Role lists are UX summaries; the
RBAC matrix is authoritative.

---

## 1. Inventory

| # | Screen | Route | Purpose | Primary roles | Requirements | Stage |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Login | `/login` | Authenticate staff; MFA challenge | All | NFR-004/005/006 | 2B |
| 2 | Dashboard | `/dashboard` | Operational snapshot: today's appointments, confirmations, collections, balances | All (scoped) | FR-062/063, NFR-012 | 2C/7 |
| 3 | Branch management | `/branches` | List/create/activate branches; hours and holidays | Super Admin, Owner | FR-003/004 | 3A |
| 4 | Branch detail | `/branches/[id]` | Hours, holidays, staff, settings | Super Admin, Owner, Branch Admin | FR-003/004/005 | 3A |
| 5 | Patient list | `/patients` | Search, filter, paginate patients across authorized branches | Secretary, Admin, Owner | FR-009/010/011 | 3B |
| 6 | Patient registration | `/patients/new` | Register patient with duplicate check | Secretary, Branch Admin | FR-009/011 | 3B |
| 7 | Patient profile | `/patients/[id]` | Demographics, history, documents, appointments, payments | Staff (authorized) | FR-012/013/014/015 | 3B |
| 8 | Dentist management | `/dentists` | List/create dentists, branches, specializations | Super Admin, Owner, Branch Admin | FR-017/018/074 | 3C |
| 9 | Dentist profile | `/dentists/[id]` | Schedules, breaks, leaves, eligibility, appointments | Admin; Dentist (own) | FR-019/020/021/075 | 3C |
| 10 | Appointment calendar | `/appointments` | Calendar views, statuses, filters, slot actions | Secretary, Admin, Owner, Dentist | FR-021/025/034 | 4A |
| 11 | New reservation | `/appointments/new` | Select patient/service/dentist/slot; hold slot | Secretary, Branch Admin | FR-024/025/026/027 | 4B |
| 12 | Appointment detail | `/appointments/[id]` | Status, history, fee, confirm/reject/cancel/reschedule | Secretary, Admin, Dentist | FR-029/033/034 | 4B/4C |
| 13 | Reservation confirmation queue | `/reservations/queue` | Review pending reservations; confirm/reject | Secretary | FR-029/030 | 4B |
| 14 | Service management | `/services` | Categories, services, prices, durations, fees, availability | Owner, Branch Admin | FR-037–042/073/081 | 5A |
| 15 | Billing list | `/billing` | Invoices, balances, filters | Secretary, Admin, Owner | FR-043/049 | 5B |
| 16 | Invoice & payment | `/billing/[id]` | Itemized bill, deposit, split/partial payments, acknowledgment | Secretary, Admin, Owner | FR-043–053 | 5B/5C |
| 17 | Refund approval | `/billing/refunds` | Review/approve/post refunds within limits | Owner/Manager (approver) | FR-032/050/054 | 5C |
| 18 | HMO management | `/hmo` | Providers, memberships, LOAs, claims, receivables, settlements | Secretary, Admin, Owner | FR-055–061 | 6 |
| 19 | Reports hub | `/reports` | List and run operational/financial reports | Owner, Branch Admin, Super Admin | FR-007/062–071 | 7 |
| 20 | User management | `/admin/users` | Users, roles, branch assignments, MFA status | Super Admin | NFR-002/005 | 2B |
| 21 | Roles & permissions | `/admin/roles` | Role/permission matrix management | Super Admin | NFR-002 | 2B |
| 22 | Audit logs | `/admin/audit` | Query security/patient/financial audit events | Super Admin, Owner | FR-016, NFR-007/008 | 2B |
| 23 | System settings | `/settings` | Configurable policy and system configuration | Super Admin | Policy rules | 3A/5A |
| 24 | Account settings | `/account` | Profile, password change, MFA enrollment | All | NFR-004/005/006 | 2B |
| 25 | Unauthorized | `/403` | Clear denial without leaking data | All | NFR-002 | 2B |
| 26 | Not found | `/404` | Recovery navigation | All | NFR-012 | 2C |

---

## 2. Screen state requirements

Each screen must design for:

- **Loading:** skeletons.
- **Empty:** explanatory copy and primary action.
- **Error:** plain-language error, retry, preserved input, request ID.
- **Success:** confirmation (amounts/status for financial actions).
- **Forbidden:** denial without leaking restricted records.
- **Conflict:** e.g., slot taken; offer alternatives.
- **Partial data:** missing optional fields handled gracefully.

---

## 3. Cross-screen requirements

| Requirement | Screens |
| --- | --- |
| Branch selector visible when branch-scoped | 2–19, 22, 23 |
| Permission-based navigation | all |
| Search/filter/sort/pagination | 5, 8, 10, 14, 15, 18, 20, 22 |
| Status chips with text + icon | 2, 10, 12, 13, 15, 16, 17, 18 |
| Confirmation dialogs | 3, 10, 12, 13, 14, 16, 17, 18, 20 |
| Financial breakdown | 15, 16, 17, 18 |
| Responsive layouts | all |
| Keyboard accessibility | all |
| Audit-safe success feedback | 3–23 |

---

## 4. Deferred screens (not in Release 1.0)

Patient portal, online reservation for patients, EDR/charting, imaging, prescriptions,
inventory, commissions, expense management, advanced analytics. These are listed in
`../requirements/SCOPE-AND-PRIORITIES.md` and must not be built without approval.