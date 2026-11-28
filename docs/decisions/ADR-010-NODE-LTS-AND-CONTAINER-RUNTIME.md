# ADR-010: Node.js 24 LTS and Container Runtime

- **Status:** Accepted (Stage 1B)
- **Date:** 2026-11-28
- **Supersedes:** The Node.js 26 runtime selection in ADR-009 (tool versions otherwise retained)
- **Related:** ADR-009, ADR-011, `../development/DEPENDENCY-INVENTORY.md`, `../deployment/DOCKER-ARCHITECTURE.md`

## Context

Stage 1A pinned Node.js `26.8.1`. Stage 1B must resolve the Prisma compatibility
advisory. Prisma `7.10.1` declares `engines.node: "^20.19 || ^22.12 || >=24.0"`; the
Prisma preinstall check also warns on unsupported runtimes. Node 26 is not in Prisma's
published support matrix.

The host is macOS arm64. Production targets Linux AMD64 (with the documented possibility
of ARM64 images). The runtime must be pinned, security-patched, compatible with pnpm,
Next.js, NestJS, TypeScript and the test toolchain.

## Decision

1. Standardize application and CI runtime on **Node.js `24.22.3`** (Krypton LTS,
   released 2026-11-10), pinned in `.nvmrc`; `package.json` engines
   `>=24.0.0 <25`.
2. Keep **pnpm `11.24.0`** (requires Node >=22.13; compatible with Node 24).
3. Keep TypeScript `5.9.3`, Next.js `16.4.6`/React `19.3.1`, NestJS `11.2.12`, Prisma
   `7.10.1`, Jest `30.5.2`, Vitest `5.1.2`, Playwright `1.65.1`.
4. **Build stages** use `node:24.22.3-bookworm-slim` pinned by digest for predictable
   pnpm/native tooling.
5. **Runtime stages** use `node:24.22.3-alpine3.24` pinned by digest, with `npm`, `npx`
   and `corepack` removed and `apk upgrade` applied at build time. This removed the
   Debian base OS findings (including `CVE-2023-45853`, `will_not_fix`) and the
   npm-bundled `undici`/`brace-expansion` findings. Final images scan with **0
   vulnerabilities at every severity** in Trivy.
6. All images run as numeric non-root user `1001:1001`, with read-only root filesystem
   and `cap_drop: ALL` in Compose.
7. CI uses the same Node/pnpm versions and `pnpm install --frozen-lockfile`.

## Compatibility verification

| Component | Engine / requirement | Node 24.22.3 |
| --- | --- | --- |
| Prisma 7.10.1 | `^20.19 \|\| ^22.12 \|\| >=24.0` | Compatible |
| pnpm 11.24.0 | `>=22.13` | Compatible |
| Next.js 16.4.6 | `>=20.9.0` | Compatible |
| NestJS 11.2.12 | `>=20` | Compatible |
| Vitest 5.1.2 | `^22.12 \|\| ^24 \|\| >=26` | Compatible |
| Jest 30.5.2 | `^18.14 \|\| ^20 \|\| ^22 \|\| >=24` | Compatible |
| Playwright 1.65.1 | `>=20` | Compatible |

Full suite under Node 24.22.3: 40 unit/API, 2 integration and 5 Playwright tests pass;
all builds and Prisma validation pass.

## Consequences

Positive:

- Resolves the Prisma/Node advisory.
- Security-patched runtime with clean container scans.
- Smaller runtime images than the Debian-slim runtime.
- Build and runtime both pinned by digest.

Negative / mitigations:

- Alpine uses musl; Stage 2A must validate Prisma's musl/OpenSSL engine support in the
  API runtime (Prisma is not in the Stage 1B runtime image). If incompatible, switch
  only the API runtime back to a minimal Debian runtime and accept/document base-OS
  findings with owner approval.
- `apk upgrade` makes the runtime depend on package state at build time; base digests
  and lockfile remain pinned, and images are rebuilt through CI.
- Node 24 is a maintenance LTS; plan the Node 26/Prisma-supported upgrade later via a
  superseding ADR.

## Alternatives considered

| Alternative | Why not chosen |
| --- | --- |
| Keep Node 26 | Outside Prisma 7.10.1's supported engine range |
| Node 22 LTS | Supported but older; Node 24 is the current security-patched LTS line |
| Debian-slim runtime | 1 critical + 44 high base findings; critical marked `will_not_fix` |
| Distroless | No shell for the PID-1 signal-forwarding entrypoint; operational complexity |
| Alpine with npm retained | 6 high npm-bundled findings; npm is not needed at runtime |
