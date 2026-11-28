# Git Workflow

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Related:** `AGENTS.md` §9, `DEVELOPMENT-STANDARDS.md`, `../deployment/CI-CD-DESIGN.md`

---

## 1. Repository

- Private GitHub repository named `adcms` (created only with explicit owner
  authorization; **not** created or pushed in Stage 0).
- Default branch: `main`.
- `main` is protected: no direct pushes; PR + review + passing checks required.
- Linear history preferred; squash merges for feature PRs.

---

## 2. Branch naming

| Pattern | Use |
| --- | --- |
| `stage/<n>-<slug>` | Stage work (e.g., `stage/2b-auth-rbac`) |
| `feat/<slug>` | Feature |
| `fix/<slug>` | Bug fix |
| `docs/<slug>` | Documentation |
| `chore/<slug>` | Tooling/maintenance |
| `security/<slug>` | Security remediation |

Branches are short-lived; rebase on `main` before PR when appropriate (never rewrite
shared history of a published branch).

---

## 3. Commit messages (Conventional Commits)

Format: `type(scope): summary`

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `build`, `perf`,
`security`.

Examples:

```
feat(appointments): enforce dentist exclusion constraint
fix(billing): prevent double application of reservation deposit
docs(security): add threat model for uploads
test(rbac): add cross-branch denial cases
```

Rules:

- One logical change per commit; don't mix refactor and feature.
- Reference requirement IDs in the body (e.g., `Refs: FR-028, NFR-013`).
- Imperative mood, concise summary ≤ 72 chars.
- No secrets, dumps, uploads or generated artifacts.

---

## 4. Pull requests

PR description must include:

1. Summary and linked requirement IDs.
2. Scope and out-of-scope notes.
3. Tests run (actual commands/results), including failure evidence if any.
4. Migration notes and rollback path (if schema changed).
5. Security considerations (authorization, branch scope, data handling).
6. Screenshots for UI changes using synthetic data only.
7. Documentation/RTM/changelog updates.

Checklist enforced in review:

- [ ] Requirements referenced.
- [ ] Tests added and passing.
- [ ] Authorization/branch scope verified.
- [ ] Financial invariants preserved.
- [ ] No secrets/PHI.
- [ ] Docs updated.
- [ ] Stage scope respected.

---

## 5. Reviews

- At least one reviewer for normal changes; two for security/financial-critical
  changes (recommended).
- Reviewer verifies behavior, not just style.
- Authors respond to every comment; unresolved threads block merge.
- No self-approval of high-risk financial/security changes.

---

## 6. CI gates

Required checks (see `../deployment/CI-CD-DESIGN.md`):

- Format check, lint, typecheck.
- Unit, integration, E2E (E2E may be gated on PR label or nightly).
- Secret scanning.
- Dependency and container vulnerability scans.
- Migration validation against a restored snapshot.

No merge with failing required checks. Do not bypass, skip or weaken tests.

---

## 7. Releases and tags

- Semantic version tags: `v1.0.0`, `v1.0.1`, `v1.1.0`.
- Tag builds produce versioned images in GHCR.
- Production deploys reference approved tags/digests, not `latest`.
- Release notes generated from changelog and PRs.

---

## 8. Prohibited actions

- Force-pushing shared branches.
- Rewriting published history.
- Committing `.env`, secrets, keys, dumps, uploads, backups.
- Bypassing branch protection or CI gates.
- Deploying to production without explicit approval.
- Creating/pushing a remote repository without authorization.
- Committing real patient data.

---

## 9. Hotfixes

- Branch from the production tag: `fix/<slug>`.
- Minimal, focused change with tests.
- Expedited review, full CI.
- Deploy through the approval-gated production workflow.
- Back-merge to `main`; document in changelog and incident record if applicable.

---

## 10. Local hygiene

- Review `git status` and `git diff` before committing.
- Stage only intended files.
- Keep commits reviewable; avoid unrelated formatting churn.
- Never modify global Git configuration as part of project work.
