# ADR-009: Development Toolchain and Pinned Versions

- **Status:** Accepted (Stage 1A)
- **Date:** 2026-11-28
- **Deciders:** Engineering, Architecture
- **Related:** `../development/DEPENDENCY-INVENTORY.md`, `../development/LOCAL-DEVELOPMENT-GUIDE.md`, ADR-001, ADR-004, ADR-005

## Context

Stage 1A must establish a reproducible monorepo toolchain. The available environment
is macOS (arm64) with Node.js `26.8.1` and pnpm `11.24.0`. The registry's "latest"
tags in November 2026 include several breaking or prerelease lines (TypeScript 7,
NestJS 12 ESM-only, Prisma 8 release candidate). Blindly taking latest would break the
required Jest/serializer toolchain or introduce prerelease dependencies.

Constraints:

- Jest is mandated for NestJS testing.
- Strict TypeScript, ESLint, Prettier.
- Next.js App Router + React.
- Prisma for Stage 2A.
- Reproducible installs via lockfile.
- No prerelease/experimental versions without justification.

## Decision

Pin the following mutually compatible stable versions:

| Tool | Version | Rationale |
| --- | --- | --- |
| Node.js | `26.8.1` | Installed runtime; `.nvmrc` pins it; engines `>=22.12.0 <27` (Vitest 5 minimum) |
| pnpm | `11.24.0` | Installed; `packageManager` pins it; workspace + frozen lockfile |
| TypeScript | `5.9.3` | `ts-jest@29` requires `<7`; `@typescript-eslint@8` supports `<6.1` |
| Next.js | `16.4.6` | Current stable; requires Node >=20.9 |
| React / React DOM | `19.3.1` | Required by Next 16 |
| NestJS | `11.2.12` | Latest CJS line; Nest 12 is ESM-only and conflicts with Jest/CJS |
| `@nestjs/swagger` | `11.4.8` | Matches Nest 11 |
| Prisma | `7.10.1` | Latest stable (`prev` tag); `latest` is `8.0.0-rc` (prerelease) |
| Jest / ts-jest | `30.5.2` / `29.4.15` | ts-jest supports Jest 29/30 and TS <7 |
| Vitest | `5.1.2` | Web/packages; requires Node 22.12+/24+/26+ |
| Playwright | `1.65.1` | Chromium E2E |
| ESLint | `10.16.0` | Flat config; `@typescript-eslint` 8.74 supports ESLint 10 |
| Prettier | `3.10.1` | Formatting |
| Zod | `4.6.7` | Shared validation |
| Tailwind CSS | `4.3.5` | Next 16-compatible; `@tailwindcss/postcss` 4.3.5 |

Additional compatibility decisions:

- **Tailwind v4** with `@tailwindcss/postcss` and CSS-first `@theme` tokens.
- **Vitest JSX** uses `@vitejs/plugin-react@6.3.0` because Vitest 5/Vite 8's
  Rolldown/Oxc pipeline did not parse TSX tests with only an esbuild option.
- **API dev runner** is `nest start --watch` (tsc). `tsx`/esbuild is prohibited for
  the API because it does not emit decorator metadata, which breaks NestJS DI.
- **Module resolution:** `Node16` for packages/API/worker (CJS), `Bundler` for Next.
- **pnpm build scripts:** only `esbuild`, `prisma`, `@prisma/engines` and
  `@parcel/watcher` are allowed to run; `@scarf/scarf` telemetry is denied.
- **Security override:** `effect` is overridden to `3.22.5` to remediate a high
  advisory in Prisma's transitive config dependency.
- **NestJS 11** is used deliberately even though Nest 12 is newer; this is a
  compatibility choice, not an accidental stale dependency.

## Consequences

Positive:

- Reproducible installs and builds (`pnpm install --frozen-lockfile`).
- Jest/ts-jest works with decorator metadata; Nest DI is stable.
- No prerelease packages.
- High-severity audit finding remediated.

Negative / mitigations:

- TypeScript 5.9, Nest 11 and Prisma 7 will need planned upgrades later; each upgrade
  requires an ADR and a toolchain compatibility check.
- Node 26 is newer than Prisma 7.10.1's published support matrix (20.19+/22.12+/24).
  `prisma validate` succeeds on Node 26, but Stage 2A must either pin Node 24 LTS for
  database work or adopt a Prisma release that officially supports Node 26. This is an
  explicit advisory, not silently ignored.
- Two moderate dev-only audit findings (`glob`, `minimatch`) remain through Jest and
  the Nest CLI. They are not in production runtime bundles; forcing incompatible
  overrides is deferred until upstream supports the patched versions.

## Alternatives considered

| Alternative | Why not chosen |
| --- | --- |
| Latest-of-everything | TypeScript 7 breaks ts-jest; Nest 12 ESM breaks Jest; Prisma 8 is RC |
| Nest 12 + ESM Jest | Significant test/config complexity for no Stage 1A benefit |
| SWC/Jest for Nest | Avoids ts-jest TS limits but adds another compiler and metadata risk |
| Turborepo/Nx | Unnecessary orchestration for this scale; pnpm recursive builds suffice |
| Bun/Deno | Not the approved runtime/stack |

## Compliance

- AGENTS.md §1 rule 26 (no unapproved dependencies/architecture) and §9.1.
- ADR-001 (modular monolith), ADR-002 (PostgreSQL/Prisma), ADR-005 (CI/CD).
- Versions are recorded in `DEPENDENCY-INVENTORY.md` and locked in `pnpm-lock.yaml`.
