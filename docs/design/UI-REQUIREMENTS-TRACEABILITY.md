# Requirements-to-UI Traceability Matrix (UI Baseline v1.0)

**Baseline:** ADCMS UI Design Baseline v1.0
**Status:** Visual baseline implemented as a labelled synthetic preview; business
requirements remain authoritative and are **not** operationally implemented by this UI.

> This is a **UI traceability** artifact, not the requirements Traceability Matrix in
> `docs/requirements/RTM.md`. It shows where an approved requirement's eventual UI lives.
> No functional requirement is marked implemented by a preview.

| Requirement | UI element / route | UI status | Notes |
| --- | --- | --- | --- |
| FR-001 Responsive web application | Dashboard shell, responsive breakpoints | UI implemented | Verified desktop/mobile |
| FR-002 Centralized database shared by branches | Branch selector (preview only) | UI placeholder | No database/branch data yet |
| FR-003 Branch create/update/activate | Sidebar → Branches; header branch selector | UI placeholder | Module not implemented |
| FR-004 Branch hours/holidays | Branches module (not implemented) | Not implemented | No route yet |
| FR-005 Assign employees/dentists to branches | Users & Roles / Dentists (not implemented) | Not implemented | Future module |
| FR-006 Share patient records across branches | Branch selector + Patients | UI placeholder | Authorization not implemented |
| FR-007 Branch/consolidated reports | Sidebar → Reports | UI placeholder | Module not implemented |
| FR-008 Branch-level access restrictions | Branch selector; header role context | UI-only | Enforcement requires Stage 2B |
| FR-009 Register patient | Quick Actions → Register Patient | Preview only | Backend module absent |
| FR-010 Search patients | Patients nav | UI placeholder | Module not implemented |
| FR-011 Duplicate detection | Patients (future) | Not implemented | Future module |
| FR-012 Update patient | Patients (future) | Not implemented | Future module |
| FR-013 Appointment history | Today's Appointments / Patients | Preview only | Synthetic table |
| FR-014 Payment history | Billing & Payments (future) | Not implemented | Future module |
| FR-015 Patient documents | Patients (future) | Not implemented | Future module |
| FR-016 Patient audit trail | Audit Logs | UI placeholder | Module not implemented |
| FR-017 Dentist profiles | Dentists | UI placeholder | Module not implemented |
| FR-018 Dentist branches | Dentists / Branches | UI placeholder | Module not implemented |
| FR-019 Dentist working hours | Dentist Scheduling | UI placeholder | Module not implemented |
| FR-020 Breaks/leaves | Dentist Scheduling | UI placeholder | Module not implemented |
| FR-021 Dentist schedules | Dentist Scheduling | UI placeholder | Module not implemented |
| FR-022 Cross-branch conflict detection | Appointments (future) | Not implemented | Requires scheduling engine |
| FR-023 Reassign appointments | Appointments (future) | Not implemented | Future module |
| FR-024 Create reservations | Quick Actions / Reservations | Preview only | No workflow |
| FR-025 Available slots | New Reservation (future) | Not implemented | Future module |
| FR-026 60-minute default | New Reservation (future) | Not implemented | Future module |
| FR-027 Eligible dentist | New Reservation (future) | Not implemented | Future module |
| FR-028 Prevent overlapping appointments | Appointments (future) | Not implemented | DB constraint Stage 4A |
| FR-029 Secretary confirm/reject | Pending Reservations | Preview only | Status chips illustrative |
| FR-030 Record reservation fees | Reservations/Billing (future) | Not implemented | Future module |
| FR-031 Deduct reservation fees | Billing (future) | Not implemented | Future module |
| FR-032 Reservation fee refunds | Billing (future) | Not implemented | Future module |
| FR-033 Cancel/reschedule | Appointments (future) | Not implemented | Future module |
| FR-034 Appointment statuses/history | Today's Appointments status chips | Preview only | Synthetic statuses |
| FR-035 Expire unpaid reservations | Pending Reservations (future) | Not implemented | Worker job future |
| FR-036 Reminder integrations | Not represented | Not approved | Proposed requirement |
| FR-037–042 Dental services/pricing | Dental Services | UI placeholder | Module not implemented |
| FR-043–046 Itemized billing/adjustments | Billing & Payments / Quick Action | UI placeholder/preview | No billing module |
| FR-047 Multiple payment methods | Record Payment (future) | Not implemented | Future module |
| FR-048 Partial payments | Billing (future) | Not implemented | Future module |
| FR-049 Outstanding balances | KPI card (synthetic) | Preview only | Not operational |
| FR-050 Refunds | Billing (future) | Not implemented | Future module |
| FR-051 Acknowledgements | Billing (future) | Not implemented | Future module |
| FR-052 Financial history | Billing/Reports (future) | Not implemented | Future module |
| FR-053 Branch/employee attribution | Billing/Reports (future) | Not implemented | Future module |
| FR-054 Financial authorization | Approvals (future) | Not implemented | Stage 5C |
| FR-055–061 HMO | HMO Management | UI placeholder | Module not implemented |
| FR-062 Daily appointment reports | Today's Appointments + KPI | Preview only | Synthetic |
| FR-063 Daily collections | Today's Collections KPI | Preview only | Synthetic |
| FR-064 Branch financial reports | Reports | UI placeholder | Module not implemented |
| FR-065 Dentist utilization | Reports (future) | Not implemented | Future module |
| FR-066 Payment method breakdown | Reports (future) | Not implemented | Future module |
| FR-067 Reservation fee/refund report | Reports (future) | Not implemented | Future module |
| FR-068 Outstanding balances | Outstanding Balances KPI | Preview only | Synthetic |
| FR-069 HMO receivables/settlements | HMO Management/Reports | UI placeholder | Module not implemented |
| FR-070 Consolidated reports | Reports | UI placeholder | Module not implemented |
| FR-071 Cancelled/no-show reports | Reports (future) | Not implemented | Future module |
| FR-072 Clinic branding/logo | Sidebar tooth mark + clinic name; landing logo | UI implemented | Official logo preserved |
| FR-073 Service categories | Dental Services (future) | UI placeholder | Module not implemented |
| FR-074 Dentist specializations | Dentists (future) | UI placeholder | Module not implemented |
| FR-075 Dentist eligibility | Dentists/Services (future) | Not implemented | Future module |
| FR-076–080 Proposed enhancements | Not represented | Not approved | Proposed |
| FR-081 Branch service availability | Dental Services/Branches (future) | Not implemented | Future module |
| NFR-002 RBAC | Role indicator; nav items | UI-only preview | Enforcement Stage 2B |
| NFR-003 Branch restrictions | Branch selector | UI-only preview | Enforcement Stage 2B |
| NFR-007/008 Audit | Audit Logs nav | UI placeholder | Module not implemented |
| NFR-012 Responsive interface | Entire dashboard | UI implemented/verified | Desktop/mobile |
| NFR-015 Privacy/data retention | Synthetic data labels/no real data | Implemented for preview | Operational controls future |

## Sidebar module map

| Sidebar group | Items | Backend status |
| --- | --- | --- |
| Clinic Operations | Dashboard, Reservations, Appointments, Patients, Dentists, Dentist Scheduling, Dental Services | Dashboard visual only; rest not implemented |
| Financial | Billing & Payments, HMO Management | Not implemented |
| Administration | Branches, Reports, Users & Roles, Audit Logs, Settings | Not implemented |

## Conclusion

The approved visual baseline is implemented for the dashboard preview. It does **not**
advance functional requirement status. Operational UI acceptance requires the authorized
backend stages (2B/3A/3B/3C/5A/4A/4B/4C/5B/5C/6/7).
