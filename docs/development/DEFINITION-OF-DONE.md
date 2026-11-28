# Definition of Done (DoD)

**Project:** ADCMS
**Status:** Baseline (Stage 0)
**Related:** `STAGE-ACCEPTANCE-CRITERIA.md`, `DEVELOPMENT-STANDARDS.md`, `../testing/TESTING-STRATEGY.md`

A work item is **Done** only when every applicable item below is satisfied with
evidence. "Implemented" is not "Done". Evidence means code references, test commands
and actual results, not assertions.

---

## 1. Feature / change DoD

### Requirements and scope
- [ ] Requirement IDs identified and referenced (FR/NFR).
- [ ] Change is within the authorized stage scope; no scaffold-ahead.
- [ ] Acceptance criteria for the requirement are met.

### Design and code
- [ ] Follows modular-monolith layering and module boundaries.
- [ ] TypeScript strict; no unjustified `any`.
- [ ] Lint and format clean.
- [ ] TSDoc on public/non-trivial logic.
- [ ] No dead/commented-out code; no unexplained TODOs.
- [ ] Backward compatibility considered; breaking changes approved and documented.

### Security
- [ ] Server-side authorization with explicit permission keys.
- [ ] Branch scope derived from session; object-level authorization.
- [ ] Input validated with shared schemas; server authoritative.
- [ ] No secrets, tokens, card data or PHI in code/logs.
- [ ] Uploads/downloads protected (if applicable).
- [ ] Security-relevant actions audited.

### Data and financial integrity
- [ ] Schema change has a reviewed migration with rollback note (if applicable).
- [ ] DB constraints enforce critical invariants (if applicable).
- [ ] Money uses decimal/integer arithmetic; no floats.
- [ ] Financial postings are append-only; corrections via reversal.
- [ ] Idempotency enforced where retries are possible.
- [ ] Price snapshots preserved (if billing).

### Testing
- [ ] Unit tests for domain logic.
- [ ] Integration tests against real PostgreSQL for constraints/transactions.
- [ ] E2E/security tests where applicable.
- [ ] Concurrency tests for scheduling.
- [ ] Tests deterministic, isolated, synthetic data.
- [ ] **Actual** test commands and results reported; no fabrications.

### Documentation
- [ ] Docs updated (architecture/security/UI/deployment as applicable).
- [ ] `CHANGELOG.md` updated for user-visible changes.
- [ ] RTM updated (implementation/evidence/test IDs).
- [ ] `TEST-CASE-INVENTORY.md` updated.
- [ ] ADR added/superseded for architectural decisions.
- [ ] Open questions/risks updated.

### Review and integration
- [ ] PR references requirements and lists tests run.
- [ ] Required CI checks pass.
- [ ] Reviewed and approved; no unresolved threads.
- [ ] No unrelated changes.
- [ ] Deployed to staging and verified (when stage requires).

---

## 2. Stage DoD

A stage is complete only when:

- [ ] All stage objectives delivered.
- [ ] All stage requirements are `IMPLEMENTED` with passing tests (or explicitly
  deferred with owner approval).
- [ ] Exit criteria in `STAGE-ACCEPTANCE-CRITERIA.md` met.
- [ ] Full applicable test suite executed; results recorded.
- [ ] RTM, changelog, docs, risks updated.
- [ ] Stage completion report written in `docs/reports/`.
- [ ] Known defects/blockers/follow-ups documented.
- [ ] Owner authorization obtained before the next stage.

---

## 3. What does NOT count as Done

- Code merged without tests for changed behavior.
- A requirement marked implemented without code + passing test evidence.
- Tests skipped/quarantined/weakened to get green.
- "Works on my machine" without reproducible commands/results.
- UI hiding used instead of server-side authorization.
- A migration without a tested rollback path.
- Secrets or synthetic-data violations.
- Documentation left stale.
