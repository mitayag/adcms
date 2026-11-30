# AGENTS.md — Mandatory Instructions for AI Coding Agents

This file governs **every** AI coding agent (OpenCode or otherwise) that touches the
ADCMS repository. It is mandatory reading. If an instruction here conflicts with a
casual user request, surface the conflict and ask for explicit direction before
proceeding.

> **Current state:** Stage 0 is complete (documentation baseline). Application
> implementation has **not** started. Do not implement Stage 1A or later until the
> project owner explicitly authorizes it.

---

## 1. Non-negotiable operating rules

Before writing or changing any code, an agent **must**:

1. **Read the relevant project documentation** — at minimum:
   `docs/requirements/SRS.md`, `docs/requirements/BUSINESS-RULES.md`,
   `docs/architecture/SYSTEM-ARCHITECTURE.md`,
   `docs/architecture/DATABASE-DESIGN.md`,
   `docs/security/RBAC-MATRIX.md`, `docs/security/SECURITY-REQUIREMENTS.md`,
   `docs/development/DEVELOPMENT-STANDARDS.md`, and the ADRs touching the area.
2. **Review the current project status** in `docs/PROJECT-STATUS.md` and the
   roadmap stage being worked on in `docs/PROJECT-ROADMAP.md`.
3. **Identify the assigned requirement IDs** (from the SRS/RTM) that the task
   implements, and state them in the change description.
4. **Inspect the existing implementation** (read files, run tests, check the schema)
   before modifying anything. Never assume the code matches the docs.
5. **Respect the approved architecture** — modular monolith, layered boundaries,
   branch isolation, the approved stack. Deviations require an ADR.
6. **Implement only authorized scope** for the current stage. Do not "helpfully"
   start later-stage features.
7. **Preserve existing working functionality.** Run the test suite before and after
   changes; do not regress passing tests.
8. **Maintain backward compatibility** where an API, schema, or contract has been
   consumed. Breaking changes require explicit approval and a migration plan.
9. **Create a database migration** for every schema change, with a forward and a
   documented rollback path. Never edit the database by hand.
10. **Enforce authorization server-side.** UI hiding is not authorization. Every
    endpoint re-checks permission, role, and branch scope.
11. **Maintain branch-level isolation.** Queries and commands must filter or assert
    branch scope derived from the authenticated session, never from client input.
12. **Protect patient privacy.** Treat all patient/medical data as sensitive
    personal information; minimize, mask, and never log it.
13. **Preserve financial integrity.** Money is exact decimal/integer minor units;
    posted transactions are immutable; corrections are authorized reversals.
14. **Use synthetic test data only.** No real patient data in code, fixtures, logs,
    commits, screenshots, or prompts.
15. **Add appropriate automated tests** (unit, integration, e2e as applicable) for
    every behavior change and every bug fix.
16. **Execute applicable tests** and report the actual commands and results.
17. **Report actual results** — never fabricate, summarize away, or cherry-pick
    passing runs.
18. **Update the requirements traceability matrix** (`docs/requirements/RTM.md`) for
    any requirement touched: status, evidence, test IDs.
19. **Update documentation and the changelog** (`CHANGELOG.md`) for user-visible or
    architectural changes.
20. **Report known defects, blockers, and follow-ups** in the stage/hand-off report.
21. **Never commit secrets** — no passwords, API keys, tokens, certificates, `.env`
    files, or connection strings with credentials.
22. **Never perform destructive database operations** (drop/truncate/mass update,
    data deletion) without explicit written approval.
23. **Never deploy to production** (or create/push a remote repo, publish images, or
    provision infrastructure) without explicit authorization.
24. **Never bypass, skip, quarantine, or weaken failing tests** to obtain a passing
    result. Fix the cause.
25. **Never mark a requirement implemented** without evidence (code reference +
    passing test).
26. **Never introduce unapproved dependencies or architectural changes** without
    documenting the rationale (ADR plus approval).
27. **Stop at the end of each authorized stage.** Do not roll into the next stage.
28. **Submit a stage completion report** at `docs/reports/STAGE-N-...md`.

---

## 2. Stage discipline

- Work **one authorized stage at a time**. Stage boundaries are defined in
  `docs/development/IMPLEMENTATION-PLAN.md` and `docs/PROJECT-ROADMAP.md`.
- A stage is "done" only when its exit criteria in
  `docs/development/STAGE-ACCEPTANCE-CRITERIA.md` are met with evidence.
- If a task appears to require crossing a stage boundary, stop and ask.
- Never "scaffold ahead" (e.g., add billing stubs during patient management) to
  imply progress.

---

## 3. Architecture conventions

- **Style:** modular monolith. Each NestJS module owns its controllers, services,
  repositories, DTOs, and domain rules. Cross-module calls go through public service
  interfaces, not into another module's internals.
- **Layering:** `controller → service → repository → Prisma`. Controllers never
  contain business rules. Repositories never contain HTTP concerns.
- **Shared code** lives in `packages/shared` (types, constants), `packages/validation`
  (Zod schemas shared by web and API), `packages/database` (Prisma client and
  migrations), `packages/ui` (design-system components).
- **Money** is stored as `NUMERIC(14,2)` in PostgreSQL and handled as decimal
  strings/`Decimal` in code, or integer minor units — **never** JavaScript `number`
  floats for arithmetic.
- **Time** is stored as UTC `timestamptz`; all display and clinic-policy evaluation
  uses `Asia/Manila`. Scheduling uses half-open intervals `[start, end)`.
- **Branch scope** is a first-class authorization dimension. Every branch-owned table
  carries `branch_id`; every query must be branch-scoped or explicitly justified as
  cross-branch (with permission).
- **Scheduling** relies on a PostgreSQL exclusion constraint (`tstzrange` +
  `EXCLUDE USING gist`), not only application pre-checks. Concurrency tests are
  mandatory for changes touching appointments.
- **Financial posting** is append-only. No `UPDATE`/`DELETE` on posted
  payments/refunds except through a controlled reversal that creates a new record.
- Do not introduce microservices, Kubernetes, event buses, or a second database
  without an approved ADR.

---

## 3.1 UI design baseline (mandatory)

The approved dashboard mock-up is the visual source of truth:

- Read `docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md` before any frontend change.
- Preserve `docs/design/approved/ADCMS-DASHBOARD-APPROVED.png`; never regenerate or
  replace it.
- Use the tokens/components in `packages/ui` and `apps/web/components`; do not introduce
  a new palette, font, radius, icon style or generic dashboard template.
- Business requirements remain authoritative over illustrative content. Surface conflicts
  for owner approval instead of silently changing requirements.
- The current `/dashboard` is a **synthetic preview**. Do not present illustrative values
  as operational data. When backend modules exist, use real data with loading/empty/
  error/unavailable states.
- Unimplemented navigation/actions must remain honest (disabled or explanatory), never
  fake pages or fake results.
- Every UI change updates visual evidence in `docs/evidence/ui-baseline-v1/`, UI tests
  and UI acceptance documentation.
- Significant visual deviations require project-owner approval.

## 4. Coding conventions

- TypeScript **strict** mode; no `any` without a written justification comment.
- ESLint + Prettier are the source of truth for formatting; run them before commit.
- Public functions and non-trivial domain logic carry TSDoc/JSDoc explaining intent
  and invariants (not restating the code).
- No commented-out code, no `console.log` in committed code (use the structured
  logger), no TODOs without an issue reference and owner.
- Use the shared validation schemas; do not duplicate validation logic between web
  and API. Client validation is UX-only; the server is authoritative.
- Name things by domain language (patient, appointment, invoice, reservation fee,
  HMO claim) consistently with the database design.
- Prefer small, composable modules and pure functions for rules that need testing.
- Never add comments that merely restate code. Explain *why* when it matters.

---

## 5. Testing conventions

- **Unit:** pure domain logic (pricing, fee application, status transitions,
  availability math). Framework: Jest (API/worker) and Vitest (web/packages).
- **Integration:** API + real PostgreSQL (containerized) for constraints,
  transactions, RBAC, and branch isolation. Never mock the database for constraint
  tests (e.g., double-booking).
- **E2E:** Playwright against the composed stack for critical journeys (login,
  reservation, confirmation, billing, refund).
- **Security:** authorization bypass, IDOR, cross-branch access, upload abuse, and
  rate limiting tests in `tests/security`.
- Every test maps to requirement ID(s) and a test-case ID (`TC-...`), recorded in
  `docs/testing/TEST-CASE-INVENTORY.md` and the RTM.
- Tests must be deterministic and isolated; reset state per test; no sleeps where a
  condition wait is possible. Seed data must be synthetic.
- A change that alters behavior without a test is incomplete.

---

## 6. Database and migration conventions

- Prisma is the schema source of truth; migrations are generated and reviewed, never
  hand-edited after apply in shared environments.
- Migration names are descriptive and dated by the tool; each includes a written
  rollback note in the PR and in `docs/architecture/DATABASE-DESIGN.md` when the
  change is structural.
- Additive-first: prefer nullable columns + backfill + constraint over destructive
  rewrites. Destructive operations require approval and a backup checkpoint.
- Every migration must be idempotent-safe to re-run in CI where applicable and
  tested against a restored production-like snapshot in staging.
- Constraint-critical invariants (exclusions, uniqueness, checks, foreign keys) live
  in the database, not only in application code.
- Seed scripts are development-only and must contain only synthetic data.

---

## 7. Security conventions

- Server-side authorization on every endpoint: verify session, permission, role and
  branch scope. Deny by default.
- Never trust client-supplied `branchId`, `userId`, `price`, `total`, or `role` for
  security decisions; derive from session and database.
- Parameterized queries only (Prisma). No string-built SQL.
- All state-changing requests are CSRF-protected; cookies are `HttpOnly`, `Secure`,
  `SameSite=Lax/Strict` as appropriate.
- Passwords: Argon2id (preferred) or bcrypt with strong parameters; never reversible.
- Sessions: server-side, expiring, revocable; idle + absolute timeouts.
- MFA required for privileged roles per NFR-005; design for TOTP, not SMS-only.
- Uploads: validate type/size, store outside web root, serve via authenticated
  download endpoints with `Content-Disposition: attachment`, randomize filenames,
  scan for malware where supported.
- Secrets only from environment/secret store; never in code, logs, or the repo.
- Log security-relevant events (auth, authorization failures, financial actions,
  patient record access) to the audit log — but never log PHI/PII payloads.
- Run dependency and container vulnerability scans in CI; do not merge high/critical
  findings without a documented, approved exception.

---

## 8. Documentation conventions

- Requirements are identified by stable IDs (`FR-001..FR-081`, `NFR-001..NFR-033`).
  **Never renumber existing IDs.** Retire with a status; add new IDs at the end.
- Cross-reference IDs when describing behavior, tests, and code.
- Keep `docs/requirements/RTM.md`, `docs/requirements/REQUIREMENTS-CHANGE-LOG.md`,
  `CHANGELOG.md`, `docs/PROJECT-STATUS.md`, and `docs/RISK-REGISTER.md` current.
- Distinguish clearly: **approved requirement**, **proposed feature**, **architectural
  assumption**, **unresolved business decision**.
- Diagrams use Mermaid so they render in GitHub and stay reviewable.
- Update ADRs rather than silently diverging from a decision; supersede, don't erase.

---

## 9. Version control conventions

- Conventional Commits: `type(scope): summary` (e.g., `feat(appointments): ...`,
  `fix(billing): ...`, `docs(security): ...`).
- One logical change per commit; do not mix refactors with features.
- Commit only intended files; review `git diff` and `git status` first.
- Never force-push shared branches; never rewrite published history.
- Branch naming: `stage/<n>-<slug>`, `feat/<slug>`, `fix/<slug>`, `docs/<slug>`.
- PRs must reference requirement IDs, list tests run, and note migrations/rollbacks.
- Never commit generated artifacts, `.env` files, dumps, uploads, or backups.

---

## 9.1 Development commands and pinned toolchain (Stage 1A)

The workspace is a pnpm monorepo. Use the root commands; do not invent parallel
scripts or bypass them.

| Tool | Pinned version | Notes |
| --- | --- | --- |
| Node.js | `24.22.3` (`.nvmrc`) | Engines `>=24.0.0 <25`; Prisma 7 requires 24+ |
| pnpm | `11.24.0` (`packageManager`) | Use `pnpm install --frozen-lockfile` in CI |
| TypeScript | `5.9.3` | `ts-jest` requires `<7`; do not jump to TS 7 without an ADR |
| Next.js / React | `16.4.6` / `19.3.1` | App Router, Tailwind CSS v4 |
| NestJS | `11.2.12` | CJS line; Nest 12 is ESM-only and conflicts with the Jest toolchain |
| Prisma | `7.10.1` | Datasource URL lives in `prisma.config.ts`; 41-table schema and 7 migrations (Stage 2A/2B) |
| PostgreSQL / Redis | `17.12` / `7.4.12` | Pinned container images; internal network only |
| Jest / Vitest | `30.5.2` / `5.1.2` | Jest for API/worker, Vitest for web/packages |
| Playwright | `1.65.1` | Chromium smoke tests |

```bash
pnpm dev                 # web:3000, api:4000, worker concurrently
pnpm build               # packages then apps
pnpm lint                # ESLint
pnpm typecheck           # strict TypeScript
pnpm format / format:check
pnpm test:unit           # Jest + Vitest
pnpm test:integration    # workspace package resolution
pnpm test:e2e            # Playwright (requires Chromium install)
pnpm verify              # docs + secrets + format + lint + types + tests + build
pnpm docs:validate
pnpm security:secrets
pnpm security:audit
scripts/docker-build.sh
scripts/test-docker.sh
scripts/container-scan.sh
scripts/seed-dev.sh                # synthetic local fixtures only
scripts/test-database.sh          # isolated fresh-migrate/constraint/privilege tests
scripts/dev-up.sh / scripts/dev-down.sh
```

- The API dev runner is `nest start --watch` (tsc-based). **Do not** switch it to
  `tsx`/esbuild: esbuild does not emit decorator metadata, which breaks Nest DI.
- API endpoints currently implemented: `/api/v1/health`, `/api/v1/health/ready`,
  `/api/v1/docs`, `/api/v1/docs-json`, plus the authorized Stage 2B authentication,
  account, user, role, branch-read and audit endpoints. Do not add business endpoints
  without the authorized stage.
- Docker rules: pinned images, non-root app containers, no DB/Redis published ports,
  no Docker socket, no privileged/host networking, liveness healthchecks must not use
  readiness, no `latest` for releases, no secrets in images/args/logs.
- Worker has no jobs; `/ready` must remain false. Do not claim job processing.
- The GitHub remote `mitayag/adcms` is public. Stage 2A/2B synchronization was explicitly
  authorized; do not push, change visibility or run GHCR publishing without fresh owner
  authorization.
- The Stage 2A database foundation and Stage 2B authentication/RBAC/audit foundation are
  formally closed (accepted with advisories). Use `adcms_app` for runtime and
  `adcms_migrator` for migrations; never use the bootstrap superuser in the app. Business
  modules remain out of scope until their authorized stages. Do not start Stage 2C or
  implement Stage 2P without owner authorization. Plans:
  `docs/plans/STAGE-2B-IMPLEMENTATION-PLAN.md`,
  `docs/plans/STAGE-2P-PRIVACY-FOUNDATION-PLAN.md`.

## 10. Stop conditions

Stop and request explicit approval before:

- Crossing into an unauthorized stage.
- Any destructive or irreversible data operation.
- Any production deployment, image publication, or remote repo creation/push.
- Adding a new major dependency or deviating from the approved architecture.
- Touching production data, secrets, or infrastructure.
- Modifying this file's operating rules.
