# Alejandrino Dental Clinic Management System (ADCMS)

> **Healthy Smile & Cosmetic Excellence**
>
> Alejandrino Dental Clinic — Dr. Adrian M. Alejandrino & Associates

A centralized, secure, responsive, web-based dental clinic management system supporting multiple clinic branches, appointment scheduling, reservation and fee management, itemized billing, HMO tracking, and operational/financial reporting.

---

## Project status

| Field | Value |
| --- | --- |
| Current stage | **Stage 2B — Authentication, RBAC and Audit: formally closed with advisories; Stage 2C not authorized** |
| Release target | `1.0.0` |
| Requirements baseline | `0.3` |
| Implementation status | **Infrastructure + database foundation + authentication/RBAC/audit + UI baseline** — no business modules |
| Architecture | Modular monolith (Next.js + NestJS + PostgreSQL) |
| Deployment | Docker Compose dev/test/production-like validated locally; no VM deployment |
| UI baseline | **ADCMS UI Design Baseline v1.0** — approved dashboard preview |
| Database | PostgreSQL 17.12, 41 tables, 11 enums, 7 migrations; runtime/migration roles |
| Repository | GitHub `mitayag/adcms` (public), synchronized through the Stage 2B closure; no production deployment |
| Runtime | Node.js `24.22.3` (`.nvmrc`), pnpm `11.24.0` |
| Currency / time zone | PHP / Asia/Manila |

> Stage 0 established requirements, architecture, database, security and deployment
> documentation. Stage 1A added the pnpm monorepo and application foundations. Stage 1B
> added multi-stage Docker images, Compose environments, PostgreSQL/Redis readiness,
> container scans/SBOMs and CI workflows. Stage 2A adds the complete 40-table Prisma
> schema, versioned migrations, least-privilege database roles and synthetic seeds.
> **No business modules, authentication, remote push, image publication, or VM
> deployment exist.**
>
> Reports: [Stage 0](docs/reports/STAGE-0-COMPLETION-REPORT.md) ·
> [Stage 1A](docs/reports/STAGE-1A-COMPLETION-REPORT.md) ·
> [Stage 1B](docs/reports/STAGE-1B-COMPLETION-REPORT.md) ·
> [Stage 2A](docs/reports/STAGE-2A-COMPLETION-REPORT.md)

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
| Architecture | [System Architecture](docs/architecture/SYSTEM-ARCHITECTURE.md) · [SDD](docs/architecture/SDD.md) · [Database Design](docs/architecture/DATABASE-DESIGN.md) · [Data Dictionary](docs/architecture/DATA-DICTIONARY.md) · [DB Traceability](docs/architecture/DATABASE-REQUIREMENTS-TRACEABILITY.md) · [API Design](docs/architecture/API-DESIGN.md) |
| UI/UX | [Design Source of Truth](docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md) · [Design System](docs/design/UI-DESIGN-SYSTEM.md) · [Component Standards](docs/design/UI-COMPONENT-STANDARDS.md) · [UI Acceptance](docs/design/UI-ACCEPTANCE-CRITERIA.md) · [Approved Mock-up](docs/design/approved/ADCMS-DASHBOARD-APPROVED.png) |
| Security | [Security Requirements](docs/security/SECURITY-REQUIREMENTS.md) · [Threat Model](docs/security/THREAT-MODEL.md) · [RBAC Matrix](docs/security/RBAC-MATRIX.md) · [DB Security](docs/security/DATABASE-SECURITY.md) · [Container Security](docs/security/CONTAINER-SECURITY-BASELINE.md) |
| Development | [Local Development Guide](docs/development/LOCAL-DEVELOPMENT-GUIDE.md) · [DB Migrations](docs/development/DATABASE-MIGRATIONS.md) · [DB Seeding](docs/development/DATABASE-SEEDING.md) · [Implementation Plan](docs/development/IMPLEMENTATION-PLAN.md) · [Standards](docs/development/DEVELOPMENT-STANDARDS.md) · [Dependency Inventory](docs/development/DEPENDENCY-INVENTORY.md) |
| Testing | [Testing Strategy](docs/testing/TESTING-STRATEGY.md) · [Test Case Inventory](docs/testing/TEST-CASE-INVENTORY.md) |
| Deployment | [Docker Architecture](docs/deployment/DOCKER-ARCHITECTURE.md) · [Local Docker Guide](docs/deployment/LOCAL-DOCKER-GUIDE.md) · [CI/CD Design](docs/deployment/CI-CD-DESIGN.md) · [GitHub Setup](docs/deployment/GITHUB-REPOSITORY-SETUP.md) · [Registry Guide](docs/deployment/CONTAINER-REGISTRY-GUIDE.md) · [Backup/Restore](docs/deployment/BACKUP-RESTORE-PLAN.md) |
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
├── packages/{database,shared,validation,ui,config}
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

Planned directories that remain empty contain a `.gitkeep`. They are **not**
placeholders for fake functionality. Stage 1A implements only development
foundations; Docker and CI are Stage 1B.

---

## Implemented foundation (Stage 1A)

| Application / package | Purpose | Status |
| --- | --- | --- |
| `@adcms/web` | Next.js App Router landing page, responsive branded shell foundation, `/api/health` | Working |
| `@adcms/api` | NestJS API at `/api/v1`, health/readiness, error envelope, CORS, correlation IDs, OpenAPI; Stage 2B auth/admin endpoints | Working |
| `@adcms/worker` | Config-validated worker lifecycle with graceful shutdown; no jobs | Working |
| `@adcms/shared` | Identity constants, API types, safe utilities | Working |
| `@adcms/validation` | Zod environment/config validation | Working |
| `@adcms/config` | Browser-safe and server-only configuration separation | Working |
| `@adcms/ui` | Brand tokens and a minimal accessible badge | Working |
| `@adcms/database` | Prisma 7.10.1 schema (41 tables/11 enums), 7 migrations, seed, test suite | Implemented (Stage 2A/2B) |
| Dashboard preview | Approved UI baseline at `/dashboard`, 6 KPI cards, table, quick actions, reservations, chart | Implemented (synthetic preview) |
| Docker images | `Dockerfile.web/api/worker/dev`, non-root Alpine runtime, labeled, healthchecked | Built and tested |
| Compose | Base + development/test/production-like overlays, PostgreSQL 17.12, Redis 7.4.12 | Validated locally |
| CI workflows | `ci.yml`, `security.yml`, `release.yml` | CI and Security green on the Stage 2B closure baseline |

### Local commands

```bash
pnpm install --frozen-lockfile   # reproducible install
pnpm dev                         # web (3000), api (4000), worker concurrently
pnpm build                       # build packages and all apps
pnpm lint                        # ESLint
pnpm typecheck                   # strict TypeScript
pnpm format:check                # Prettier verification
pnpm test:unit                   # Jest + Vitest unit/API tests
pnpm test:integration            # workspace package resolution tests
pnpm test:e2e                    # Playwright browser smoke tests (ports 3200/4200)
pnpm verify                      # docs + secrets + format + lint + types + tests + build
pnpm security:audit              # dependency audit
scripts/docker-build.sh          # build web/api/worker images
scripts/test-docker.sh           # isolated Docker smoke/outage/persistence/E2E
scripts/container-scan.sh        # Trivy critical/high + SPDX SBOMs
scripts/seed-dev.sh             # synthetic local fixtures (local DB only)
scripts/test-database.sh        # isolated fresh-migrate/constraint/privilege tests
scripts/dev-up.sh / dev-down.sh # Docker development stack
```

Host development: web `http://localhost:3000`, web health
`http://localhost:3000/api/health`, API health `http://localhost:4000/api/v1/health`,
OpenAPI `http://localhost:4000/api/v1/docs` (overridable via `WEB_PORT`/`API_PORT`).

Database: apply migrations with the one-shot Compose `migrate` service (profile `tools`);
see [Database Migrations](docs/development/DATABASE-MIGRATIONS.md). The local runtime uses
`adcms_app`; migrations use `adcms_migrator`.

Docker: development `3300/4300/4310`, isolated test `3100/4100/4110`, production-like
proxy `8080`. Approved dashboard preview: `http://localhost:8080/dashboard`. See
[Local Docker Guide](docs/deployment/LOCAL-DOCKER-GUIDE.md) and the
[UI Design Source of Truth](docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md). The
existing public GitHub repository remains a **blocker** for remote CI/GHCR; see
[GitHub Setup](docs/deployment/GITHUB-REPOSITORY-SETUP.md).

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
