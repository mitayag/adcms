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
