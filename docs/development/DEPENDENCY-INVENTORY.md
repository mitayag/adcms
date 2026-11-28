# Dependency Inventory

**Project:** ADCMS
**Stage:** 1A (development foundation)
**Lockfile:** `pnpm-lock.yaml` (all versions exact; `pnpm install --frozen-lockfile`)
**Related:** `../decisions/ADR-009-DEVELOPMENT-TOOLCHAIN.md`, `LOCAL-DEVELOPMENT-GUIDE.md`

All versions are pinned exactly in `package.json` (no ranges for runtime/build
dependencies) and locked in `pnpm-lock.yaml`. Workspace packages use `workspace:*`.

---

## 1. Runtime and build tools (root)

| Package | Version | Purpose |
| --- | --- | --- |
| Node.js | `26.8.1` | Runtime (`.nvmrc`; engines `>=22.12.0 <27`) |
| pnpm | `11.24.0` | Package manager (`packageManager`) |
| TypeScript | `5.9.3` | Strict type checking / compilation |
| ESLint | `10.16.0` | Linting (flat config) |
| `typescript-eslint` | `8.74.0` | TS rules/parser |
| `@eslint/js` | `10.0.1` | ESLint base rules |
| `eslint-plugin-react-hooks` | `7.1.1` | React hooks rules |
| `globals` | `16.4.0` | Environment globals |
| Prettier | `3.10.1` | Formatting |
| Vitest | `5.1.2` | Integration/package tests |
| `@playwright/test` | `1.65.1` | E2E browser testing |
| `@types/node` | `26.6.11` | Node types |
| React | `19.3.1` | Peer/test runtime for UI package |

Workspace packages are also root devDependencies so integration tests can resolve
them by package name.

---

## 2. Application dependencies

### `@adcms/web`

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | `16.4.6` | App Router framework |
| `react` / `react-dom` | `19.3.1` | UI runtime |
| `@adcms/config` | workspace | Public/server config |
| `@adcms/shared` | workspace | Identity/types |
| `@adcms/ui` | workspace | Tokens/components |
| `tailwindcss` | `4.3.5` | Styling |
| `@tailwindcss/postcss` | `4.3.5` | Tailwind PostCSS pipeline |
| `postcss` | `8.5.34` | CSS processing |
| `vitest` | `5.1.2` | Unit tests |
| `jsdom` | `31.0.1` | DOM test environment |
| `@testing-library/react` | `16.3.3` | Component tests |
| `@testing-library/dom` | `10.4.2` | Testing Library peer |
| `@testing-library/jest-dom` | `8.0.0` | DOM matchers |
| `@vitejs/plugin-react` | `6.3.0` | JSX transform for Vitest 5/Vite 8 |
| `@types/react` / `@types/react-dom` | `19.3.3` / `19.3.0` | React types |

### `@adcms/api`

| Package | Version | Purpose |
| --- | --- | --- |
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` | `11.2.12` | NestJS CJS runtime |
| `@nestjs/swagger` | `11.4.8` | OpenAPI foundation |
| `swagger-ui-express` | `5.0.1` | Swagger UI |
| `reflect-metadata` | `0.2.2` | Decorator metadata runtime |
| `rxjs` | `7.8.2` | Nest peer |
| `class-validator` / `class-transformer` | `0.15.1` / `0.5.1` | Nest/Swagger peers (Zod is the project validator) |
| `zod` | `4.6.7` | Validation pipe |
| `@adcms/config`, `@adcms/shared`, `@adcms/validation` | workspace | Shared foundation |
| `@nestjs/cli` | `11.0.24` | Metadata-aware dev/build runner |
| `@nestjs/testing` | `11.2.12` | API tests |
| `jest` / `ts-jest` | `30.5.2` / `29.4.15` | API tests |
| `supertest` | `7.3.2` | HTTP assertions |
| `@types/express` | `5.0.6` | Express types |
| `@types/jest` | `30.0.0` | Jest types |
| `@types/supertest` | `7.2.1` | Supertest types |
| `@types/swagger-ui-express` | `4.1.8` | Swagger UI types |

### `@adcms/worker`

| Package | Version | Purpose |
| --- | --- | --- |
| `@adcms/config`, `@adcms/shared` | workspace | Config/identity |
| `tsx` | `4.23.15` | Dev runner (no decorators used) |
| `jest` / `ts-jest` | `30.5.2` / `29.4.15` | Worker tests |
| `@types/jest` | `30.0.0` | Jest types |

### Packages

| Package | Runtime deps | Dev deps |
| --- | --- | --- |
| `@adcms/shared` | none | `vitest` 5.1.2 |
| `@adcms/validation` | `@adcms/shared`, `zod` 4.6.7 | `vitest` 5.1.2 |
| `@adcms/config` | `@adcms/shared`, `@adcms/validation` | `vitest` 5.1.2 |
| `@adcms/ui` | peer `react ^19` | `react` 19.3.1, `@types/react` 19.3.3, `vitest` 5.1.2 |
| `@adcms/database` | none yet | `prisma` 7.10.1 |

`@adcms/database` intentionally has **no** `@prisma/client` and no models in Stage 1A.
The Prisma CLI is used only to validate/format the model-free schema.

---

## 3. Notable transitive dependencies and overrides

| Dependency | Resolution | Reason |
| --- | --- | --- |
| `effect` | overridden to `3.22.5` | Remediate high advisory GHSA-7589-6fvf-x4pw in `prisma > @prisma/config` |
| `glob` | `10.5.0` (transitive, dev) | Moderate advisory; patched 14.0.2 not compatible with Jest/Nest CLI yet |
| `minimatch` | transitive (dev) | Moderate advisory; patched 11.0.1 may break `glob`/Jest; deferred |
| Build scripts | allow-list | Only `esbuild`, `prisma`, `@prisma/engines`, `@parcel/watcher` run; `@scarf/scarf` denied |

Override lives in `pnpm-workspace.yaml` (pnpm 11 no longer reads `pnpm.overrides`
from `package.json`).

---

## 4. Dependency audit (actual, 2026-11-28)

Command: `pnpm audit --json` (network available).

| Severity | Count | Notes |
| --- | --- | --- |
| Critical | 0 | — |
| High | 0 | Fixed by `effect` override |
| Moderate | 2 | `glob`, `minimatch` — dev-only via Jest/Nest CLI |
| Low | 0 | — |
| Info | 0 | — |

Remediation performed: `effect` override `3.22.5`; Prisma schema re-validated after
the override. The two moderate findings are not in production runtime bundles and do
not affect deployed artifacts in Stage 1A (there are no artifacts deployed). They are
tracked in `../RISK-REGISTER.md` (R-07) and must be re-evaluated at each stage.

---

## 5. Update policy

- No `latest` ranges; versions are exact and lockfile-enforced.
- Security patches: apply patch/minor updates, run `pnpm verify`, `pnpm test:e2e` and
  `pnpm security:audit`, then update this inventory and the changelog.
- TypeScript major (7) and Nest major (12) require an ADR and toolchain compatibility
  review (ts-jest, decorator metadata, ESM, Jest).
- Prisma major/RC upgrades require an ADR; do not adopt prereleases without approval.
- Do not force incompatible transitive overrides to silence advisories; document
  residual risk and revisit when upstream supports patched versions.
