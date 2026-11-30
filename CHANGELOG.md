# Changelog

All notable changes to the Alejandrino Dental Clinic Management System (ADCMS) are
documented here. The format follows [Keep a Changelog](https://keepachangelog.com/)
and the project adheres to [Semantic Versioning](https://semver.org/).

Requirement identifiers (FR-xxx / NFR-xxx) refer to
`docs/requirements/SRS.md` and `docs/requirements/RTM.md`.

## [Unreleased] — Stage 2B authentication, authorization, RBAC and audit

### Added

- Stage 2B identity migration (`20261129000600_stage2b_identity_audit`) with hashed
  session tokens, MFA verification state, password-change timestamps and hashed recovery codes.
- Authentication, MFA enrollment/challenge, logout, session expiry/revocation and password
  change APIs using Argon2id, encrypted TOTP secrets and Redis-backed rate limiting.
- Permission-based RBAC, deny-by-default guards, branch scope, cross-branch checks and
  append-only audit events.
- User, role, permission, branch and audit administration APIs and OpenAPI routes.
- Login, MFA, account, MFA enrollment, user/role/audit administration and 403 screens
  using the approved ADCMS visual tokens; dashboard now requires authentication and
  logout is functional.
- Secure local administrator bootstrap with no committed password or silent credential reset.

### Security

- Session tokens are hashed at rest; CSRF, login lockout, TOTP replay rejection,
  recovery-code single use, MFA reset and privilege-escalation tests pass.
- Stage 2A database regression remains 84/84; Stage 2B security suite 42/42.

### Fixed

- Clean CI/local package builds now generate the Prisma client before compilation,
  removing dependence on a previously generated client.

### Closure

- Stage 2B is formally closed with advisories after independent review, local regression,
  GitHub CI/Security success and milestone synchronization. Remaining advisories are
  tracked for their scheduled stages; no production deployment was performed.

## [Unreleased]

### Added (Stage 2A — database foundation)

- Prisma 7.10.1 schema with **40 tables and 11 enums** covering branches, users/RBAC,
  patients, dentists, scheduling, services/pricing, invoices, payments/refunds, HMO and
  audit/settings.
- Five versioned migrations: `20261129000100_init`,
  `20261129000200_updated_at_defaults`, `20261129000300_updated_at_defaults_remaining`,
  `20261129000400_stage2a_integrity_guards` and
  `20261129000500_stage2a_cross_entity_guards`.
- Database integrity controls: dentist-time GiST exclusion (`tstzrange`, half-open),
  composite branch/patient/appointment FKs, financial amount/balance checks,
  primary-branch partial uniques, NULL-safe setting uniqueness and `updated_at`
  defaults.
- Least-privilege PostgreSQL roles: `adcms_app` runtime DML with append-only
  restrictions and `adcms_migrator` schema owner; bootstrap superuser restricted to
  local administration.
- Synthetic, repeatable seed (`prisma/seed.sql`, `scripts/seed-dev.sh`) with 2 branches,
  5 users, 3 patients, 3 appointments, 1 invoice, 1 payment and 1 HMO claim.
- One-shot migration image/service (`tools` Compose profile, Alpine, UID 1001, npm
  removed) that applies runtime privilege hardening after deploy, plus tooling for
  status/deploy/drift.
- 84-test database suite (`scripts/test-database.sh`) covering fresh migration, repeat
  deploy, drift, rollback, constraints, cross-branch rejection, decimals, timezone,
  seed repeatability and runtime privileges.
- Database documentation: data dictionary, requirements traceability, migration and
  seeding guides, database security baseline and Stage 2A evidence/report.

### Changed (Stage 2A)

- API and worker connect as `adcms_app` instead of the bootstrap superuser.
- Compose requires `APP_DB_*` and `MIGRATION_DB_*` variables; existing local volumes
  receive roles through the idempotent init script.
- README, project status, roadmap, RTM and environment documentation updated for the
  database foundation.

### Security (Stage 2A)

- Runtime role cannot create schema objects or mutate append-only audit, payment,
  allocation, adjustment, settlement or appointment-history records; posted refunds
  and issued invoice lines are immutable by trigger.
- Cross-branch and cross-patient payment/fee allocations, HMO claim/membership and
  settlement/provider mismatches are rejected by database guards.
- Migration image remediated to 0 critical/high findings; app images remain clean.
- No database credentials are committed; local secrets stay in ignored files.

### Not included (Stage 2A)

- No authentication, RBAC request enforcement, business APIs, UI modules, remote push,
  image publication or deployment. Stage 2A is not formally accepted pending
  independent review.

### Closed (Stage 2A formal closure)

- Stage 2A accepted with advisories; GitHub `main` synchronized, CI and Security
  workflows green, milestone tag `stage-2a-v1.0.0`.
- Stage 2B implementation plan prepared at
  `docs/plans/STAGE-2B-IMPLEMENTATION-PLAN.md` (not implemented).

### Fixed (Stage 2A closure remediation)

- PostgreSQL initialization now receives `APP_DB_*` and `MIGRATION_DB_*`, so a fresh
  Compose volume creates the runtime/migration roles instead of only the bootstrap
  superuser.
- `/api/v1` is proxied to the API base path instead of falling through to the web
  redirect that dropped the external port.
- The migration image now uses a committed npm lockfile, UID 1001, a multi-stage build,
  allow-listed Prisma install scripts and no bundled npm/corepack.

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
