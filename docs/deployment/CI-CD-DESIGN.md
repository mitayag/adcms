# CI/CD Design

**Project:** ADCMS
**Stage:** 1B — workflows implemented locally
**Status:** actionlint pass; **GitHub execution BLOCKED** (existing repo is public)
**Related:** `GITHUB-REPOSITORY-SETUP.md`, `CONTAINER-REGISTRY-GUIDE.md`, ADR-005, ADR-010

---

## 1. Principles

- Validate every change automatically.
- Never auto-deploy to production.
- Production uses approved immutable image digests.
- Secrets never reach untrusted PRs.
- No `pull_request_target` executing untrusted code.
- Minimum `GITHUB_TOKEN` permissions per job.

---

## 2. Implemented workflows

| Workflow | Trigger | Purpose | Status |
| --- | --- | --- | --- |
| `.github/workflows/ci.yml` | PR, push `main` | Quality, tests, build, audit, gitleaks, Docker build/tests/scans | actionlint PASS; remote BLOCKED |
| `.github/workflows/security.yml` | PR, push, weekly | gitleaks, dependency audit, container scan/SBOM | actionlint PASS; remote BLOCKED |
| `.github/workflows/release.yml` | manual/tag `v*` | Validate, then multi-arch GHCR publish (no v1.0.0) | actionlint PASS; not run |

No deployment workflow exists. No production SSH runner, Docker socket or secrets were
configured.

### CI jobs

- **quality:** checkout, pnpm/Node 24, frozen install, docs validation, local secret
  scan, format, lint, typecheck, unit, integration, build, Prisma validate,
  `pnpm audit --audit-level high`, gitleaks.
- **docker:** needs quality; installs Playwright Chromium, runs
  `scripts/test-docker.sh` (build, smoke, outage/recovery, persistence, container E2E,
  graceful shutdown), then `scripts/container-scan.sh`; uploads sanitized scan/SBOM
  artifacts.

### Security jobs

- gitleaks history scan.
- `pnpm audit --audit-level high`.
- Build images, Trivy critical/high scan and SPDX SBOMs; upload artifacts.

### Release job

- Runs validation first.
- QEMU + Buildx for `linux/amd64,linux/arm64`.
- GHCR login with `GITHUB_TOKEN` (`packages: write`).
- Tags: commit SHA and `foundation-0.1.0-stage1b`.
- SBOM/provenance enabled.
- **No `v1.0.0` tag** and no production-ready claim.

---

## 3. Action pinning

Official actions are pinned to commit SHAs verified on 2026-11-28:

| Action | SHA |
| --- | --- |
| `actions/checkout` | `11d5960a326750d5838078e36cf38b85af677262` |
| `pnpm/action-setup` | `b906affcce14559ad1aafd4ab0e942779e9f58b1` |
| `actions/setup-node` | `49933ea5288caeca8642d1e84afbd3f7d6820020` |
| `actions/upload-artifact` | `ea165f8d65b6e75b540449e92b4886f43607fa02` |
| `docker/setup-buildx-action` | `8d2750c68a42422c14e847fe6c8ac0403b4cbd6f` |
| `docker/setup-qemu-action` | `c7c53464625b32c7a7e944ae62b3e17d2b600130` |
| `docker/login-action` | `c94ce9fb468520275223c153574b00df6fe4bcc9` |
| `docker/build-push-action` | `10e90e3645eae34f1e60eeb005ba3a3d33f178e8` |

Third-party scanners are pinned by image digest: gitleaks `v8.30.1`, Trivy `0.76.2`.
`actionlint 1.7.12` passes locally.

---

## 4. Secrets and permissions

- Workflow default `permissions: contents: read`.
- Only the release workflow adds `packages: write`.
- No application secrets are needed by CI; test credentials are generated locally by
  `scripts/test-docker.sh` in a mode-600 temp file.
- No secrets in workflow files, logs, build args or artifacts.
- Gitleaks scans full history on checkout with `fetch-depth: 0`.

---

## 5. Caching

- pnpm store cached via `actions/setup-node` `cache: pnpm`.
- Docker build uses BuildKit layer caching; registry cache may be added later.
- No secrets or sensitive files are cached.

---

## 6. Blocked remote operations

- Existing `mitayag/adcms` is **public** and empty; Stage 1B requires private.
- No remote was added, no push, no GitHub Actions run, no GHCR publication.
- Once the owner authorizes a private repo:
  1. push `main`;
  2. confirm `CI` and `Security` runs;
  3. remediate failures within Stage 1B;
  4. only then consider the GHCR workflow with explicit publication authorization.

A local actionlint pass is **not** evidence of a successful GitHub Actions run.

---

## 7. Future deployment workflows (not created)

Staging/production deployment, migrations, backup verification, health verification and
rollback workflows remain Stage 10/11. They must use immutable digests, approved
environments, restricted deploy credentials and no unrestricted root SSH.
