# Changelog

All notable changes to the Alejandrino Dental Clinic Management System (ADCMS) are
documented here. The format follows [Keep a Changelog](https://keepachangelog.com/)
and the project adheres to [Semantic Versioning](https://semver.org/).

Requirement identifiers (FR-xxx / NFR-xxx) refer to
`docs/requirements/SRS.md` and `docs/requirements/RTM.md`.

## [Unreleased]

### Added (Stage 0 — documentation only)

- Initial repository skeleton (documentation-first; no application code).
- Requirements baseline 0.3: 81 functional and 33 non-functional requirements.
- Requirements traceability matrix covering all 114 requirement IDs.
- Architecture baseline: modular monolith, system, database and API design, ADRs
  001–008.
- UI/UX specification, branding guidelines, navigation, screen inventory and
  workflow wireframes.
- Security requirements, threat model, RBAC matrix, data privacy, data
  classification and incident response plan.
- Development standards, implementation plan, stage acceptance criteria, and
  definition of done.
- Testing strategy, test case inventory, acceptance and security test plans.
- Deployment design: Docker architecture, CI/CD, environment configuration,
  backup/restore and disaster recovery plans.
- Project management: project status, roadmap, risk register, open questions
  register, scope and priorities.
- Stage 0 completion report.

### Not created (intentional)

- No application code, dependency manifests, container images, migrations,
  remote repositories, infrastructure, secrets, or deployments.

## [0.0.0] — 2026-11-28

- Repository initialized with project identity and branding assets reference.
  Placeholder prior to Stage 0 documentation baseline.

## [0.1.0] — 2026-11-28 (Stage 1A — development foundation)

### Added

- pnpm workspace monorepo with pinned Node `26.8.1`, pnpm `11.24.0`, and
  TypeScript `5.9.3`; frozen lockfile and reproducible installs.
- Next.js 16 web foundation: App Router, strict TypeScript, Tailwind CSS v4,
  branded responsive landing page using the preserved clinic logo, metadata,
  security headers, error/not-found states, and `/api/health`.
- NestJS 11 API foundation at `/api/v1`: validated configuration, health and
  readiness endpoints, consistent error envelope, Zod validation pipe, structured
  JSON logging, request correlation IDs, restricted CORS, OpenAPI document.
- Worker foundation with validated configuration, structured startup logging,
  lifecycle and graceful shutdown; no jobs or Redis connection.
- Shared packages: `@adcms/shared`, `@adcms/validation`, `@adcms/config`,
  `@adcms/ui`, `@adcms/database` (Prisma 7 tooling, model-free schema).
- Unit, API, integration and Playwright browser tests; local smoke evidence,
  screenshots, secret scan and dependency audit tooling.
- ADR-009 (development toolchain), local development guide, dependency inventory,
  and Stage 1A completion report.

### Security

- Restricted CORS, security headers, no framework banner from the API, no secrets
  in client bundles, configuration validation, safe logging, secret scanning.
- Dependency audit: 0 critical, 0 high after a targeted `effect` override; two
  moderate dev-only findings remain (Jest/Nest CLI transitive `glob`/`minimatch`).

### Not included

- No business modules, authentication, database models, migrations, Docker
  Compose, active GitHub workflows, remote repository, images, or deployment.

## [0.1.0] — 2026-11-28 (Stage 1B — Docker, GitHub and CI/CD foundation)

### Changed

- Standardized on Node.js `24.22.3` LTS (Prisma 7-compatible) from Node 26.8.1;
  updated engines, `.nvmrc`, docs, Docker and CI. ADR-010 supersedes the runtime part
  of ADR-009.
- Production runtime images use a pinned minimal Alpine Node image with npm removed
  and `apk upgrade`; build stages remain Debian slim for toolchain compatibility.
- E2E/local test ports moved to 3200/4200 (host port 3000 was occupied by an unrelated
  service); Docker dev/test use 3300/4300/4310 and 3100/4100/4110.

### Added

- Multi-stage, non-root, OCI-labeled Docker images for web, API and worker, plus a
  development image; PID-1 signal-forwarding entrypoint; healthchecks.
- Compose base + development/test/production-like overlays with PostgreSQL 17.12 and
  Redis 7.4.12 pinned by digest, internal networks, persistent volumes, resource limits,
  Nginx reverse proxy and required-secret interpolation.
- Real API readiness probes (`SELECT 1`, Redis `PING`); worker health server reporting
  liveness and Redis connectivity separately with no job-processing claim.
- Docker build/smoke/outage/persistence/E2E/scan scripts; isolated test project cleanup.
- Trivy image scans (0 vulnerabilities at all severities), SPDX SBOMs, Dockerfile config
  scan, dependency audits (0 high/critical; 0 production findings).
- Active `ci.yml`, `security.yml`, and gated `release.yml` workflows; actionlint passes.
- ADR-010, ADR-011, local Docker guide, GitHub setup, registry guide, container security
  baseline, Stage 1B report and evidence.

### Security

- API liveness remains available during PostgreSQL/Redis outages; readiness degrades
  and recovers; Docker healthchecks use liveness to avoid restart loops.
- No DB/Redis public ports; only the proxy is published in production-like mode.
- Production images scan clean; no npm/undici base findings remain.
- Missing required secrets fail configuration; test credentials are generated
  synthetically outside Git.

### Blocked / not included

- GitHub push, remote Actions execution and GHCR publication are **blocked** because
  the existing `mitayag/adcms` repository is public and requires explicit owner
  authorization to change visibility. No remote was created or pushed.
- No business modules, authentication, database models, migrations, VM deployment,
  backups, TLS or production readiness.

## [0.1.0] — 2026-11-29 (ADCMS UI Design Baseline v1.0)

### Added

- Preserved the project-owner-approved dashboard mock-up at
  `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png` (1672×941; checksum recorded).
- Registered **ADCMS UI Design Baseline v1.0** as the visual source of truth.
- Added UI source-of-truth, design-system, component-standard, acceptance-criteria and
  requirements-to-UI traceability documents.
- Extracted dashboard design tokens (navy sidebar, teal accent, light workspace,
  typography, spacing, radii, shadows, status/KPI colors).
- Implemented `/dashboard` with approved sidebar, header, branch selector,
  notifications, profile menu with Logout, six KPI cards, appointment table, quick
  actions, pending reservations and weekly chart.
- Added reusable UI primitives (Card, Button, StatusBadge, KpiCard, SectionHeader),
  dashboard shell, responsive mobile drawer, loading/error states, and synthetic preview
  disclosure.
- Added UI verification screenshots/metrics and Playwright dashboard tests.

### Notes

- Dashboard data is explicitly synthetic/illustrative. Authentication, RBAC, branch
  enforcement and business modules remain unimplemented.
- Preliminary Stage 0 wireframes are retained for functional intent but are **not** the
  visual authority.
- No production deployment or GitHub push was performed.
