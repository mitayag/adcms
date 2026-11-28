# CI/CD Design

**Project:** ADCMS
**Status:** Design baseline (Stage 0). **No workflows are active; no images are
published; no remote repository exists.**
**Related:** `DOCKER-ARCHITECTURE.md`, `DEPLOYMENT-GUIDE.md`, ADR-005, NFR-019–022, NFR-029–032

---

## 1. Principles

- Every change is validated automatically; `main` is always releasable.
- Production is **never** deployed automatically on push to `main`.
- Production uses **approved, immutable image digests**.
- Secrets are never exposed to untrusted pull requests.
- Deployment access is restricted (no unrestricted root SSH).
- Rollback is planned and tested.

---

## 2. Proposed workflows

| Workflow | File | Triggers | Purpose |
| --- | --- | --- | --- |
| CI | `.github/workflows/ci.yml` | PR, push to `main` | Format, lint, typecheck, unit, integration, build |
| Security | `.github/workflows/security.yml` | PR, push, schedule | Secret scan, dependency scan, container scan, SBOM |
| Release | `.github/workflows/release.yml` | Tag `v*` | Build/publish versioned images to GHCR |
| Deploy staging | `.github/workflows/deploy-staging.yml` | Manual / release candidate | Deploy RC to staging, run smoke |
| Deploy production | `.github/workflows/deploy-production.yml` | Manual with required approval | Deploy approved digest, verify, rollback on failure |

> Stage 0 creates none of these as active workflows (only `.gitkeep` keeps the folder).

---

## 3. CI pipeline (`ci.yml`)

Jobs (fail fast, run in parallel where safe):

1. **Install** — pnpm with lockfile; cache store.
2. **Format** — Prettier check.
3. **Lint** — ESLint.
4. **Typecheck** — `tsc --noEmit` across packages.
5. **Unit tests** — Jest/Vitest with coverage.
6. **Integration tests** — service containers for PostgreSQL (and Redis); real DB for
   constraints/transactions.
7. **Build** — build all apps/packages.
8. **Docs validation** — links/IDs/requirement counts (Stage 0 script extended).

Required for merge. No bypass.

E2E (Playwright) may run on PRs labeled `e2e` and nightly to control cost, and must run
before release.

---

## 4. Security pipeline (`security.yml`)

- **Secret scanning** (e.g., gitleaks) on PR and full history on schedule.
- **Dependency scanning** (e.g., `pnpm audit`, Dependabot/OSV) — fail on high/critical
  without approved exception.
- **Container scanning** (e.g., Trivy) on built images.
- **SBOM** generation and retention.
- **Static analysis** where supported.
- Scheduled weekly full scans.

Findings block merge per severity policy in `../security/SECURITY-REQUIREMENTS.md`.

---

## 5. Release pipeline (`release.yml`)

Trigger: semantic tag `v*` on `main` after CI success.

1. Verify tag commit passed required checks.
2. Build multi-stage images (web, api, worker) for the target platform.
3. Scan images; fail on high/critical without exception.
4. Tag with semver and commit SHA; push to GHCR.
5. Record image digests in the release notes/artifact.
6. Generate SBOM and provenance attestation where available.

Production deployments reference the **digest**, not a mutable tag (NFR-021/025).

---

## 6. Staging deployment (`deploy-staging.yml`)

Trigger: manual or after release candidate.

- GitHub Environment `staging` with restricted reviewers.
- Connects over restricted credentials (SSH key limited to a deploy user, or a runner
  on the network).
- Pulls the RC digest, runs migrations, deploys, runs smoke/E2E, reports.
- Staging uses synthetic data only.

---

## 7. Production deployment (`deploy-production.yml`)

Trigger: manual dispatch only, with **required reviewers** on the `production`
environment.

Guards:

- Only approved image digests from the release pipeline.
- Pre-deployment backup verified.
- Migration plan/rollback documented.
- Deployment credential limited to the deploy user on the VM.
- Post-deployment verification (health, smoke, TLS, ports) mandatory.
- Automatic rollback to previous digest on failed verification.
- Deployment and approval recorded in the audit/changelog.

**Never** deploy every push to `main`. **Never** auto-deploy to production.

---

## 8. Environments and approvals

| Environment | Protection |
| --- | --- |
| `staging` | Restricted reviewers; limited secrets; synthetic data |
| `production` | Required reviewers; owner approval; separate secrets; audit |

Secrets are environment-scoped. Untrusted fork PRs receive no secrets and cannot run
deploy jobs.

---

## 9. Access and credentials

- Use a dedicated service account and restricted deploy key.
- No unrestricted root SSH for the pipeline.
- Prefer a self-hosted runner or a VPN/allow-listed IP for deployment.
- Rotate tokens; least privilege; read-only GHCR token on the host.

---

## 10. Rollback

- Keep prior image digests available in GHCR.
- Rollback workflow/step selects the previous digest and redeploys.
- Database rollback follows the migration's documented path; restore from backup only
  with approval.
- Verify after rollback; record the event.

---

## 11. Branch protection

- Require PR, review, up-to-date branch, passing required checks.
- No force-push; linear history via squash.
- Restrict who can push tags and approve production.

---

## 12. Pipeline security

- Pin third-party actions to commit SHAs.
- Least-privilege `GITHUB_TOKEN` permissions per job.
- No `pull_request_target` with untrusted code execution.
- Do not print secrets; mask them.
- Validate artifacts before deployment.

---

## 13. What Stage 0 did NOT do

- Did not create a GitHub repository or remote.
- Did not create active workflows.
- Did not build or publish images.
- Did not configure secrets or environments.
- Did not deploy anywhere.

These require explicit authorization.
