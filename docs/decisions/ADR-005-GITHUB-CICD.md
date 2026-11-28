# ADR-005: GitHub Actions CI/CD with GHCR and Gated Production

- **Status:** Accepted (Stage 0)
- **Date:** 2026-11-28
- **Related:** `../deployment/CI-CD-DESIGN.md`, ADR-004, NFR-019/020/021/029/031

## Context

Source and documentation must live in GitHub (NFR-019), with automated validation,
security scanning, versioned images and controlled deployment to the VM.

## Decision

Use **GitHub Actions** for CI, security scanning and release; **GitHub Container
Registry (GHCR)** for versioned images; and **approval-gated** deployments.

- `ci.yml`: format, lint, typecheck, unit, integration, build.
- `security.yml`: secret, dependency, container scans, SBOM.
- `release.yml`: tag `v*` → build/scan/publish images to GHCR.
- `deploy-staging.yml`: RC to staging.
- `deploy-production.yml`: manual, required reviewers, approved immutable digest only.

Production is **never** deployed automatically on push. `main` is protected. Deploy
access uses restricted credentials (no unrestricted root SSH). Secrets are
environment-scoped and never exposed to untrusted PRs.

## Rationale

- Native to the chosen source host; no extra infrastructure.
- GHCR integrates with repository permissions.
- Approval gates satisfy NFR-029 and reduce deployment risk.
- Immutable digests enable reliable rollback.

## Consequences

Positive:

- Automated quality and security gates.
- Reproducible, auditable releases.
- Rollback via prior digests.

Negative / mitigations:

- CI cost/time → caching, parallel jobs, E2E on label/nightly.
- Workflow supply-chain risk → pin actions, least-privilege tokens, no
  `pull_request_target` with untrusted code.
- Deployment connectivity → restricted deploy user/runner/VPN.

## Alternatives considered

| Alternative | Why rejected |
| --- | --- |
| Auto-deploy on main | Too risky for clinic production (NFR-029) |
| External CI (Jenkins) | Extra infrastructure/ops burden |
| Manual image builds | Less reproducible, weaker provenance |

## Compliance

- No remote repo or workflows created in Stage 0.
- NFR-019/020/021/029/031/032.
