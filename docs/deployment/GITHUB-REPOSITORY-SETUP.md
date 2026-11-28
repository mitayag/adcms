# GitHub Repository Setup

**Project:** ADCMS
**Stage:** 1B
**Status:** **BLOCKED — explicit owner authorization required**
**Related:** `CI-CD-DESIGN.md`, `CONTAINER-REGISTRY-GUIDE.md`, `../decisions/ADR-005-GITHUB-CICD.md`

---

## 1. Verified state (2026-11-28)

| Item | Value |
| --- | --- |
| GitHub CLI | `gh` 2.100.0 installed |
| Authenticated account | `mitayag` (Marlon Tayag) |
| Token scopes | `gist`, `read:org`, `repo` |
| Local branch | `main` |
| Local remotes | **none** |
| Proposed repository | `mitayag/adcms` |
| Existing repository | **Exists** |
| Visibility | **PUBLIC** |
| Contents | **Empty** (no commits, no default branch) |
| Remote push | **NOT PERFORMED** |
| GHCR publication | **NOT PERFORMED** |

### Why blocked

Stage 1B requires the repository to be **private**. The existing `mitayag/adcms` is
**public** and was not created or configured by this work. Changing repository
visibility or pushing ADCMS into it is a remote, externally visible action that requires
explicit project-owner authorization. No remote was added, no repository settings were
changed, and no push occurred.

---

## 2. Authorized-owner procedure

### Option A — Reuse the existing empty repository (make private first)

Only run after explicit authorization:

```bash
# 1. Make the existing empty repository private.
gh repo edit mitayag/adcms \
  --visibility private \
  --accept-visibility-change-consequences

# 2. Verify visibility.
gh repo view mitayag/adcms --json nameWithOwner,visibility,isEmpty

# 3. Add the remote locally (no global Git config changes).
git remote add origin https://github.com/mitayag/adcms.git
git remote -v

# 4. Push the completed local history.
git push -u origin main
```

### Option B — Create a different private repository

Only with explicit authorization and a confirmed owner/name:

```bash
gh repo create mitayag/adcms-private --private --source=. --remote=origin --push
```

The proposed name in the brief is `adcms`; using a different name changes the proposed
repository identity and must be approved.

---

## 3. Pre-push safety checks

Run before any authorized push:

```bash
pnpm verify
pnpm test:e2e
scripts/test-docker.sh
scripts/container-scan.sh
pnpm security:secrets
git status --short
git log --oneline -10
git grep -nE '(BEGIN .*PRIVATE KEY|ghp_|postgres://[^:]+:[^@]+@|REDIS_PASSWORD=.+)' -- . ':!docs/evidence/stage-1b/*' || true
```

Confirm:

- No `.env` files, dumps, uploads, patient data, secrets or build artifacts are tracked.
- `.gitignore` and `.dockerignore` exclude them.
- The repository is **private** before the first push.
- The default branch and branch protection match `GIT-WORKFLOW.md`.
- No force-push is used.

---

## 4. After an authorized first push

1. Confirm the `CI` workflow runs on `main`.
2. Inspect the `Security` workflow results.
3. Record the GitHub Actions run URL and commit SHA in the stage/hand-off report.
4. If CI fails, fix within Stage 1B scope; do not bypass checks.
5. Do **not** run the GHCR publishing workflow until the repository is private and
   publication is explicitly authorized.

The workflows are implemented locally and pass `actionlint`. A local syntax check is
**not** evidence of a successful GitHub Actions run.

---

## 5. Prohibited actions

- Creating a public repository.
- Pushing to an unrelated public repository.
- Force-pushing or rewriting shared history.
- Changing repository visibility without owner authorization.
- Adding production SSH keys, self-hosted runners or deployment credentials.
- Publishing images or creating a release.
- Modifying global Git configuration.
