# Alejandrino Dental Clinic Management System (ADCMS)

> **Healthy Smile & Cosmetic Excellence**
>
> Alejandrino Dental Clinic — Dr. Adrian M. Alejandrino & Associates

A centralized, secure, responsive, web-based dental clinic management system supporting multiple clinic branches, appointment scheduling, reservation and fee management, itemized billing, HMO tracking, and operational/financial reporting.

---

## Project status

| Field | Value |
| --- | --- |
| Current stage | **Stage 0 — Initialization, Requirements and Architecture** |
| Release target | `1.0.0` |
| Requirements baseline | `0.3` |
| Implementation status | **Not started** — Stage 0 is documentation-only |
| Architecture | Modular monolith (Next.js + NestJS + PostgreSQL) |
| Deployment | Docker Compose on Ubuntu Server 24.04 LTS |
| Repository | `adcms` (planning name; private on GitHub) |
| Currency / time zone | PHP / Asia/Manila |

> Stage 0 produced requirements, architecture, database design, security and
> deployment documentation only. **No application code, migrations, container
> images, remote repositories, or deployments were created.** See
> [`docs/reports/STAGE-0-COMPLETION-REPORT.md`](docs/reports/STAGE-0-COMPLETION-REPORT.md).

---

## What ADCMS is

ADCMS replaces branch-local, paper- and spreadsheet-based clinic workflows with a
single system of record shared by authorized branch personnel:

- One centralized patient identity, shareable across authorized branches.
- Multi-branch operations with branch-level access restrictions.
- Dentist profiles, working schedules, leaves, and cross-branch conflict prevention.
- Appointment scheduling with a database-level guarantee against double booking.
- Reservation workflow with secretary confirmation, fees, refunds and expiration.
- Itemized billing, split/partial payments, refunds and outstanding balances.
- HMO provider, authorization, claim, receivable and settlement tracking.
- Operational and financial reporting, including consolidated multi-branch views.
- Role- and permission-based access with a complete audit trail.

Clinic branding: Navy `#0B1085`, Turquoise `#62E9D8`, Green `#19CB0D`,
Magenta `#FF0090`, Light Gray `#F5F7FA`, White `#FFFFFF`. The official logo is
preserved at [`assets/branding/clinic-logo.png`](assets/branding/clinic-logo.png)
and must not be regenerated or replaced.

---

## Documentation map

| Area | Start here |
| --- | --- |
| Requirements | [SRS](docs/requirements/SRS.md) · [RTM](docs/requirements/RTM.md) · [Business Rules](docs/requirements/BUSINESS-RULES.md) · [Open Questions](docs/requirements/OPEN-QUESTIONS.md) |
| Architecture | [System Architecture](docs/architecture/SYSTEM-ARCHITECTURE.md) · [SDD](docs/architecture/SDD.md) · [Database Design](docs/architecture/DATABASE-DESIGN.md) · [API Design](docs/architecture/API-DESIGN.md) |
| UI/UX | [UI/UX Specification](docs/design/UI-UX-SPECIFICATION.md) · [Wireframes](docs/design/WORKFLOW-WIREFRAMES.md) · [Branding](docs/design/BRANDING-GUIDELINES.md) |
| Security | [Security Requirements](docs/security/SECURITY-REQUIREMENTS.md) · [Threat Model](docs/security/THREAT-MODEL.md) · [RBAC Matrix](docs/security/RBAC-MATRIX.md) · [Data Privacy](docs/security/DATA-PRIVACY.md) |
| Development | [Implementation Plan](docs/development/IMPLEMENTATION-PLAN.md) · [Standards](docs/development/DEVELOPMENT-STANDARDS.md) · [Definition of Done](docs/development/DEFINITION-OF-DONE.md) |
| Testing | [Testing Strategy](docs/testing/TESTING-STRATEGY.md) · [Test Case Inventory](docs/testing/TEST-CASE-INVENTORY.md) |
| Deployment | [Docker Architecture](docs/deployment/DOCKER-ARCHITECTURE.md) · [Deployment Guide](docs/deployment/DEPLOYMENT-GUIDE.md) · [CI/CD Design](docs/deployment/CI-CD-DESIGN.md) · [Backup/Restore](docs/deployment/BACKUP-RESTORE-PLAN.md) |
| Decisions | [ADR index](docs/decisions/) |
| Project management | [Status](docs/PROJECT-STATUS.md) · [Roadmap](docs/PROJECT-ROADMAP.md) · [Risks](docs/RISK-REGISTER.md) |

For AI coding agents, [`AGENTS.md`](AGENTS.md) is mandatory reading before any
code change.

---

## Planned technology stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js (App Router) + TypeScript, Tailwind CSS, shadcn/ui, FullCalendar |
| Backend | NestJS + TypeScript, modular monolith, OpenAPI |
| Database | PostgreSQL + Prisma ORM |
| Auth | Server-managed session authentication (HTTP-only cookies), RBAC |
| Jobs | Redis + BullMQ (worker process) |
| Storage | Storage abstraction; local protected volume now, S3-compatible later |
| Testing | Jest, Vitest, Playwright |
| Runtime | Docker + Docker Compose |
| CI/CD | GitHub Actions → GitHub Container Registry → Linux VM |
| Packages | pnpm workspaces |

Exact dependency versions are evaluated and pinned in Stage 1, not Stage 0.

---

## Repository layout (target)

```text
adcms/
├── apps/{web,api,worker}
├── packages/{database,shared,validation,ui}
├── assets/branding/
├── infrastructure/{docker,nginx,backup,monitoring}
├── scripts/
├── tests/{integration,e2e,security}
├── docs/{requirements,architecture,design,security,development,testing,deployment,decisions,reports,user-manual}
├── .github/workflows/
├── AGENTS.md
├── README.md
└── CHANGELOG.md
```

Directories that are planned but intentionally empty in Stage 0 contain a
`.gitkeep`. They are **not** placeholders for fake functionality.

---

## Local development

No application exists yet. Stage 1A establishes the pnpm workspace and toolchain;
Stage 1B adds the Docker development environment and CI. Do not attempt to run an
application until those stages are authorized and completed.

## Safety and compliance notes

- All development and test data must be **synthetic**. Real patient data must
  never enter Git, logs, screenshots, prompts, or fixtures.
- Design intent targets the Philippine **Data Privacy Act of 2012 (RA 10173)**,
  but architecture does not by itself constitute legal compliance. Legal review is
  required before production use.
- Production deployment requires explicit written authorization from the project
  owner (NFR-029).

## License and ownership

Proprietary. Owned by Alejandrino Dental Clinic. All rights reserved. No license
is granted for redistribution.
