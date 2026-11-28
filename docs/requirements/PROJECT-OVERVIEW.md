# Project Overview

**Project:** Alejandrino Dental Clinic Management System (ADCMS)
**Organization:** Alejandrino Dental Clinic
**Practitioner:** Dr. Adrian M. Alejandrino & Associates
**Tagline:** Healthy Smile & Cosmetic Excellence
**Document version:** 1.0 (Stage 0)

---

## 1. Background

Alejandrino Dental Clinic operates one or more branches and relies on fragmented,
branch-local records for patients, appointments, reservations and payments. Patient
information is duplicated across branches; reservation fees and HMO coverage are hard
to reconcile; and there is no consistent audit trail. As the clinic grows, the absence
of a single system of record creates operational risk (double booking, lost deposits,
misstated receivables) and privacy risk (uncontrolled access to medical records).

ADCMS establishes a centralized, secure, responsive web application that supports
multi-branch operations while preserving strict branch-level access control. The
initial release (1.0.0) is delivered incrementally under specification-driven
development, with OpenCode as the AI coding harness, GitHub for version control and
CI/CD, and Docker Compose on a single Linux virtual machine.

---

## 2. Objectives

The system must provide:

1. Centralized patient information with one identity per patient.
2. Multi-branch clinic management and branch-scoped authorization.
3. Dentist profiles, specializations, availability and leave management.
4. Appointment scheduling with database-enforced conflict prevention.
5. Reservation fee management with configurable policy.
6. Secretary confirmation of reservations.
7. Dentist assignment and cross-branch conflict prevention.
8. Itemized patient billing.
9. Multiple payment methods, including split and partial payments.
10. HMO coverage, claims, receivables and settlement tracking.
11. Operational and financial reporting, branch and consolidated.
12. Secure access, role/permission control and audit trails.
13. Docker-based deployment on a Linux VM.
14. GitHub-based version control and CI/CD.

Additional functionality is introduced only through controlled, authorized releases.

---

## 3. Stakeholders and user classes

| Stakeholder | Interest | Primary role(s) |
| --- | --- | --- |
| Clinic Owner / Manager | Financial oversight, consolidated operations, approvals | Clinic Owner/Manager |
| Super Administrator | System configuration, users, roles, audit | Super Administrator |
| Branch Administrator | Branch operations, personnel, branch reports | Branch Administrator |
| Secretary / Receptionist | Patient registration, reservations, scheduling, payments, check-in | Secretary |
| Dentist | Own schedule, authorized patient information, appointment completion | Dentist |
| Patient (future) | Own reservation and appointment information | Patient (separately scoped) |
| Project owner | Scope approval, release authorization | — |
| AI coding agents | Implement authorized stages with evidence | — |

Authorization is permission-based, not role-name-based; a user may hold multiple roles
and multiple branch assignments. See `docs/security/RBAC-MATRIX.md`.

---

## 4. Scope summary

### In scope for Release 1.0 (approved baseline)

- Multi-branch management, branch hours/holidays, branch access restrictions.
- Centralized patient records, duplicate detection, documents, audit trail.
- Dentist profiles, specializations, schedules, breaks, leaves, eligibility.
- Appointment scheduling engine, calendar, cross-branch conflict prevention.
- Reservation workflow, secretary confirmation, fees, refunds, rescheduling,
  expiration.
- Dental service catalog, categories, branch pricing, durations, reservation fees.
- Itemized billing, discounts/adjustments, split/partial payments, refunds,
  outstanding balances, printable acknowledgments (not tax invoices).
- HMO providers, memberships, authorizations, claims, receivables, settlements.
- Branch and consolidated reporting.
- RBAC, branch isolation, audit, secure sessions, MFA for privileged roles.
- Docker Compose deployment design, CI/CD design, backup/restore and DR plans.

### Out of scope for Release 1.0 (documented for future)

Electronic dental records/charting/odontogram, imaging/X-rays, prescriptions,
inventory, commissions, online payment gateways, patient portal, tax-compliant
e-invoicing, expense management, accounting integration, advanced analytics. See
`docs/requirements/SCOPE-AND-PRIORITIES.md` and Section 20 of the Stage 0 brief.

### Subject to scope validation (not approved)

Recurring appointments (FR-076), multi-session treatment management (FR-077),
treatment installment tracking (FR-078), referral management (FR-079), and the future
reminder integration (FR-036). Follow-up scheduling (FR-080) is proposed. These are
tracked as `PROPOSED` in the SRS/RTM and must not be implemented without approval.

---

## 5. Success criteria

Release 1.0 is successful when, with evidence:

1. A patient can be registered once and found by authorized users at any branch.
2. No two appointments can overlap for the same dentist, even under concurrent
   requests, verified against a real PostgreSQL exclusion constraint.
3. A reservation fee can be recorded, deducted exactly once from a bill, and
   refunded only within authorized limits with a complete audit trail.
4. Split and partial payments reconcile exactly using decimal/integer arithmetic.
5. HMO coverage is recorded as a receivable and recognized as cash only on
   settlement.
6. Branch users cannot access another branch's data without explicit permission.
7. Every patient-record and financial action is auditable.
8. The stack starts reliably via Docker Compose and survives container recreation
   with persistent data.
9. Backups can be restored and verified.
10. All 114 requirements are traced to tests, with no fabricated results.

---

## 6. Constraints and assumptions

- **Stack:** Next.js, NestJS, PostgreSQL, Prisma, Tailwind/shadcn, FullCalendar,
  Redis/BullMQ, Docker Compose, GitHub Actions, GHCR, pnpm workspaces.
- **Architecture:** modular monolith; no microservices/Kubernetes in 1.0.
- **Currency:** PHP; exact decimal arithmetic (NUMERIC(14,2) or minor units).
- **Time:** UTC storage; Asia/Manila display/policy; half-open intervals.
- **Deployment:** single Ubuntu Server 24.04 LTS VM (initial sizing 4 vCPU / 8 GB /
  150 GB SSD — an assumption, not verified capacity).
- **Privacy:** target RA 10173; architecture is not proof of legal compliance.
- **Data:** synthetic only in development, testing, commits and prompts.
- **Business policies** (fee amounts, hold durations, refunds, no-show, etc.) remain
  unresolved until clinic approval and must be configurable, not hard-coded.

Open business decisions are tracked in `docs/requirements/OPEN-QUESTIONS.md`; project
risks are tracked in `docs/RISK-REGISTER.md`.

---

## 7. Document map

| Concern | Document |
| --- | --- |
| Requirements | `SRS.md`, `RTM.md`, `BUSINESS-RULES.md` |
| Scope | `SCOPE-AND-PRIORITIES.md`, `OPEN-QUESTIONS.md` |
| Architecture | `../architecture/SYSTEM-ARCHITECTURE.md` |
| Security | `../security/SECURITY-REQUIREMENTS.md` |
| Delivery | `../development/IMPLEMENTATION-PLAN.md`, `../PROJECT-ROADMAP.md` |
| Status | `../PROJECT-STATUS.md` |
