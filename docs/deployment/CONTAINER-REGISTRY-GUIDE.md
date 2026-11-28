# Container Registry Guide (GHCR)

**Project:** ADCMS
**Stage:** 1B preparation
**Status:** Workflow implemented; **publication BLOCKED** pending private repository authorization
**Related:** `CI-CD-DESIGN.md`, `GITHUB-REPOSITORY-SETUP.md`, `CONTAINER-SECURITY-BASELINE.md`

---

## 1. Naming

Once a private repository owner is confirmed:

- `ghcr.io/OWNER/adcms-web`
- `ghcr.io/OWNER/adcms-api`
- `ghcr.io/OWNER/adcms-worker`

`OWNER` must be the confirmed repository owner. No GHCR URL or digest is fabricated in
this repository.

---

## 2. Workflow

`.github/workflows/release.yml`:

- Trigger: manual `workflow_dispatch` or tag `v*`.
- `validate` job runs docs, secret scan, format, lint, typecheck, unit/integration tests,
  build and dependency audit.
- `publish` job depends on `validate`.
- Multi-arch: `linux/amd64,linux/arm64`.
- Login: `GITHUB_TOKEN` with `packages: write` only.
- Tags: commit SHA and `foundation-0.1.0-stage1b`.
- `sbom: true`, `provenance: true`.
- **No `v1.0.0` tag** and no production-ready claim.

## 3. Publication policy

- Images remain private unless explicitly authorized otherwise.
- Publish only after mandatory CI passes and the repository is private.
- Production deployments must reference immutable digests, not `latest`.
- Do not publish from a public repository or an unauthenticated/untrusted fork.
- Do not overwrite a release tag silently; use new version/SHA tags.

## 4. After authorized publication

1. Record the workflow run URL, commit SHA, image digest(s) and architecture.
2. Verify package visibility is private.
3. Pull by digest in staging/production workflows (future stage).
4. Run Trivy on the published digest and record results.
5. Update this guide and the Stage 1B/2A reports with real values.

## 5. Current status

- No remote repository push.
- No GHCR login.
- No image published.
- No digest exists.
- Prerequisite: make/confirm a **private** repository and authorize publication.
