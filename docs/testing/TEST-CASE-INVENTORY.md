# Test Case Inventory

**Project:** ADCMS  
**Stage:** 0 (planned inventory only — **no tests have been executed**)  
**Related:** `docs/testing/TESTING-STRATEGY.md`, `docs/requirements/RTM.md`

Every test case maps to one or more requirement IDs. Test IDs are stable. When a
test is implemented and executed in a later stage, results must be recorded against
the same ID in the stage report and reflected in the RTM.

Test types: `Unit`, `Integration`, `E2E`, `Security`, `Ops`, `CI`, `Process`.
Framework mapping: Jest (API/worker unit/integration), Vitest (web/packages unit),
Playwright (E2E), shell/container checks (Ops/CI).

**Total planned test cases:** 121

| ID | Title | Requirements | Type | Stage | Preconditions | Steps (summary) | Expected result |
|---|---|---|---|---|---|---|---|
| TC-AUTH-001 | Valid login issues a server-side session | NFR-004, NFR-006 | Integration | 2B | A seeded synthetic user with a known strong password hash exists. | POST valid credentials to the login endpoint; inspect Set-Cookie and server session store. | 200 response, HttpOnly/Secure cookie issued, session persisted server-side, no password material returned. |
| TC-AUTH-002 | Invalid credentials rejected and rate-limited | NFR-011 | Security | 2B | Login endpoint reachable; rate limiter configured. | Submit repeated wrong passwords beyond the threshold. | Generic 401 responses, no user enumeration, subsequent attempts throttled (429). |
| TC-AUTH-003 | Idle and absolute session timeouts | NFR-006 | Integration | 2B | Authenticated session exists. | Advance clock past idle timeout, then past absolute timeout. | Session invalidated at each threshold; user must re-authenticate. |
| TC-AUTH-004 | Logout revokes the session | NFR-006 | Integration | 2B | Authenticated session exists. | Call logout; replay the old cookie. | Server session revoked; replayed cookie is rejected. |
| TC-AUTH-005 | Passwords stored with a strong one-way hash | NFR-004 | Unit | 2B | Password service available. | Hash and verify a synthetic password; inspect stored value. | Argon2id (or approved bcrypt) hash; plaintext never stored or logged; verification succeeds. |
| TC-RBAC-001 | Permission enforcement is server-side | NFR-002 | Security | 2B | A user lacking a permission calls a protected endpoint directly. | Call the endpoint bypassing the UI. | 403 forbidden; action not performed; denial audited. |
| TC-RBAC-002 | Deny-by-default on missing permission | NFR-002 | Unit | 2B | A route is registered without an explicit permission. | Attempt access as any user. | Access denied by the guard; route cannot be reached without explicit permission. |
| TC-RBAC-003 | Multiple roles combine permissions | NFR-002 | Integration | 2B | User holds two roles with different permissions and branch assignments. | Access resources allowed by either role. | Union of permitted actions is available; branch scope still enforced. |
| TC-RBAC-004 | Privileged roles require MFA | NFR-005 | Integration | 2B | A privileged account without a completed MFA challenge. | Log in with password only, then attempt privileged action. | MFA challenge required before privileged session is granted; TOTP verified. |
| TC-BRANCH-001 | Branch create/update/activate/deactivate | FR-003 | Integration | 3A | Super Administrator authenticated. | Create a branch, update it, deactivate and reactivate it. | State transitions persist, are audited, and inactive branches cannot receive new work. |
| TC-BRANCH-002 | Branch hours and holidays affect availability | FR-004 | Integration | 3A | Branch hours and a holiday are configured. | Request availability on a holiday and outside operating hours. | No slots returned outside hours or on holidays. |
| TC-BRANCH-003 | Branch-scoped data isolation | FR-008, NFR-003 | Security | 2B | Two branches each own records; a branch user is assigned to one. | Attempt to read/write the other branch's records via API. | Access denied; no cross-branch data leaked. |
| TC-BRANCH-004 | Cross-branch access requires explicit permission | FR-006, FR-008, NFR-003 | Security | 2B | A user without cross-branch permission. | Search for a patient known to exist in another branch. | Not found / forbidden unless explicit cross-branch grant exists. |
| TC-BRANCH-005 | Employees and dentists assigned to multiple branches | FR-005, FR-018 | Integration | 3A/3C | Two active branches and one dentist. | Assign the dentist to both branches and verify schedule visibility. | Both assignments persist; branch-scoped views reflect only authorized branches. |
| TC-BRANCH-006 | Branch vs consolidated report scope | FR-007, FR-070 | Integration | 7 | Two branches with synthetic transactions; a consolidated-permission user. | Run branch report and consolidated report. | Branch report limits to one branch; consolidated aggregates only authorized branches. |
| TC-BRANCH-007 | Centralized patient identity visible to authorized branches | FR-002, FR-006 | Integration | 3B | Patient registered at branch A; user authorized for branch B. | Search the patient from branch B. | Same single patient record is found; no duplicate identity created. |
| TC-PAT-001 | Register patient with unique immutable identifier | FR-009 | Integration | 3B | Authorized secretary authenticated. | Register a synthetic patient; attempt to change the identifier. | Patient persisted with a unique, immutable identifier; mutation rejected. |
| TC-PAT-002 | Patient search across authorized branches | FR-010 | Integration | 3B | Patients exist at multiple branches. | Search by name/identifier with branch-scoped and cross-branch permissions. | Results respect authorization scope; no unauthorized records returned. |
| TC-PAT-003 | Duplicate detection flags potential duplicates | FR-011 | Unit | 3B | Two synthetic patients share name and birth date. | Create the second record. | Potential duplicate flagged for authorized review; no automatic merge occurs. |
| TC-PAT-004 | Patient update is audited | FR-012, FR-016 | Integration | 3B | Existing patient record. | Update demographic fields. | Change persists and an audit entry records actor, branch, before/after summary without unnecessary PHI. |
| TC-PAT-005 | View appointment and payment history | FR-013, FR-014 | Integration | 4A/5C | Patient with synthetic appointments and payments. | Open patient history views. | Appointment and payment history display, branch-scoped and complete. |
| TC-PAT-006 | Document upload validated and download protected | FR-015, NFR-011 | Security | 3B | Authorized user with an allowed document type. | Upload a valid file, then an oversized/disallowed file; download via endpoint. | Valid upload stored outside web root with randomized name; invalid rejected; download requires auth and uses attachment disposition. |
| TC-PAT-007 | Patient records are not hard-deleted | FR-016, NFR-015 | Integration | 3B | Existing patient record. | Attempt ordinary administrative deletion. | No hard delete; archival/retention applies; attempt audited. |
| TC-DENT-001 | Dentist profile and specializations | FR-017, FR-074 | Integration | 3C | Branch administrator authenticated. | Create a dentist profile with specializations. | Profile saved; specializations selectable from managed list; audited. |
| TC-DENT-002 | Working hours, breaks, leaves block availability | FR-019, FR-020 | Unit | 3C | Dentist schedule with a break and an approved leave day. | Compute availability across those periods. | No slots offered during breaks, leaves, or outside working hours. |
| TC-DENT-003 | Cross-branch dentist conflict detection | FR-022, FR-028 | Integration | 4A | Dentist assigned to two branches with an existing appointment. | Request an overlapping slot at the other branch. | Conflict detected and rejected; no second appointment created. |
| TC-DENT-004 | Reassign appointment to an available dentist | FR-023 | Integration | 4A | An appointment and a second eligible dentist with availability. | Reassign the appointment. | Appointment moves, history retained, conflicts re-checked. |
| TC-DENT-005 | Service eligibility enforced for assignment | FR-027, FR-075 | Unit | 3C/5A | A dentist not eligible for a service. | Attempt to assign that dentist to the service. | Assignment rejected; only eligible, branch-assigned dentists are offered. |
| TC-DENT-006 | View dentist appointment schedule | FR-021 | Integration | 4A | Dentist with synthetic appointments across branches. | Open dentist schedule view. | Schedule displays authorized appointments with branch context. |
| TC-APPT-001 | Availability computed from hours and schedules | FR-025 | Unit | 4A | Branch hours, dentist hours, breaks and holidays configured. | Compute availability for a date range. | Only valid half-open slots are returned; all constraints applied. |
| TC-APPT-002 | Default 60-minute slot allocation | FR-026 | Unit | 4A | Service with default duration. | Allocate an appointment. | A 60-minute interval is reserved by default; longer procedures use consecutive slots. |
| TC-APPT-003 | Concurrent requests: only one wins | FR-028, NFR-013 | Integration | 4A | Two concurrent requests for the same dentist and slot; real PostgreSQL. | Submit both within the same window. | Exactly one commits; the other fails on the DB exclusion constraint; no double booking. |
| TC-APPT-004 | Half-open interval adjacency allowed | FR-028, NFR-013 | Integration | 4A | An appointment ends at 10:00. | Book another starting at 10:00. | Adjacent booking succeeds (no false conflict). |
| TC-APPT-005 | Cross-branch overlap prevented | FR-028 | Integration | 4A | Dentist booked at branch A for a slot. | Attempt same slot at branch B. | Rejected by conflict check and DB constraint. |
| TC-APPT-006 | Status transition rules and history | FR-034 | Unit | 4B | Appointment in each status. | Attempt allowed and disallowed transitions. | Only permitted transitions succeed; every change appended to status history with actor. |
| TC-APPT-007 | Cancel/reschedule preserves original schedule history | FR-033, FR-034 | Integration | 4C | Confirmed appointment. | Reschedule then cancel. | New schedule recorded; original retained in schedule history; availability re-checked. |
| TC-APPT-008 | Reassignment re-checks conflicts | FR-023, FR-022 | Integration | 4A | Appointment being reassigned to a dentist who is busy. | Attempt reassignment. | Rejected; no overlapping assignment created. |
| TC-RES-001 | Create reservation holds the slot | FR-024 | Integration | 4B | Availability exists. | Create a reservation. | Slot is temporarily held; status PENDING_PAYMENT/ PENDING_CONFIRMATION per workflow. |
| TC-RES-002 | Secretary confirms or rejects | FR-029 | Integration | 4B | Pending reservation with recorded fee. | Confirm one, reject another as an authorized secretary. | Confirmation and rejection applied with audit; unauthorized users denied. |
| TC-RES-003 | Unpaid reservation expires and releases hold | FR-035 | Integration | 4C | Unpaid reservation past configured hold duration. | Run expiry job. | Status EXPIRED, hold released, no silent confiscation or refund. |
| TC-RES-004 | Reservation fee recorded with reference | FR-030 | Integration | 4C | Reservation pending payment. | Record fee payment with reference. | Payment recorded, linked to reservation, idempotent. |
| TC-RES-005 | Reservation fee deducted from bill exactly once | FR-031, FR-045 | Integration | 5C | Bill with an applied deposit. | Generate bill and attempt to apply the same deposit again. | Deduction applied once; second application rejected. |
| TC-RES-006 | Deposit cannot be applied twice | FR-031, FR-045, NFR-014 | Integration | 5C | Deposit already allocated to invoice A. | Attempt allocation to invoice B. | Rejected; allocation is single-use and auditable. |
| TC-RES-007 | Expiration does not silently confiscate or refund paid fee | FR-035, FR-032 | Integration | 4C | Expired reservation with a paid fee. | Run expiry; inspect fee state. | Fee remains traceable; any refund/forfeit requires the configured approved policy, not silent mutation. |
| TC-RES-008 | Refund cannot exceed refundable balance | FR-032, FR-050, NFR-014 | Unit | 4C/5C | Reservation with partial prior refund. | Request a refund above the remaining balance. | Request rejected; balances remain consistent. |
| TC-RES-009 | Refund requires authorization | FR-032, FR-054, NFR-002 | Security | 5C | A user without refund permission. | Attempt a refund. | Denied and audited; only authorized roles succeed. |
| TC-RES-010 | Reschedule re-runs availability and applies fee policy | FR-033, FR-030 | Integration | 4C | Confirmed appointment with deposit. | Reschedule to a new slot. | Availability re-validated; fee transfer/refund follows configurable policy and is recorded. |
| TC-SVC-001 | Service catalog CRUD with categories | FR-037, FR-073 | Integration | 5A | Authorized manager. | Create/update services across the six clinic categories. | Services persist with category; invalid data rejected. |
| TC-SVC-002 | Standard and branch pricing with snapshot | FR-038, FR-039 | Integration | 5A | Service with standard and branch price overrides. | Create an invoice. | Correct branch price applied and price snapshot stored with the invoice. |
| TC-SVC-003 | Duration and reservation fee configuration | FR-040, FR-041 | Unit | 5A | Service configuration. | Set duration and reservation fee; allocate appointment. | Duration drives slots; reservation fee is configurable (not hard-coded). |
| TC-SVC-004 | Deactivation preserves history | FR-042 | Integration | 5A | Active service used by historical invoices. | Deactivate the service. | No new use allowed; historical records remain intact. |
| TC-SVC-005 | Branch-specific service availability | FR-081 | Integration | 5A | Service available in branch A but not B. | Attempt booking in branch B. | Service not offered in B; booking rejected. |
| TC-BILL-001 | Itemized bill with multiple services | FR-043, FR-044 | Integration | 5B | Patient and multiple services. | Generate an itemized bill. | Line items, quantities, prices and totals are exact and itemized. |
| TC-BILL-002 | Discounts and adjustments require authorization and audit | FR-046, FR-054 | Integration | 5C | Bill with an authorized approver and an unauthorized user. | Apply a discount as each user. | Authorized succeeds with audit; unauthorized denied; totals recomputed exactly. |
| TC-BILL-003 | Historical price snapshot is immutable on invoice | FR-038, FR-043 | Integration | 5B | Invoice created at a given price; price later changed. | View the historical invoice. | Invoice retains original price snapshot; later changes do not alter it. |
| TC-BILL-004 | Outstanding balance computation | FR-049, FR-068 | Unit | 5C | Invoices, payments, adjustments, refunds, HMO allocations. | Compute outstanding balance. | Balance equals charges minus payments/adjustments/refunds with exact decimal arithmetic. |
| TC-PAY-001 | Split payment across methods | FR-047 | Integration | 5C | Invoice with balance; cash + card. | Record a split payment. | Both payment legs recorded, allocated, and summed exactly to the amount. |
| TC-PAY-002 | Partial payment updates balance | FR-048, FR-049 | Integration | 5C | Invoice with a balance. | Record a partial payment. | Balance decreases by exact amount; invoice remains open. |
| TC-PAY-003 | Duplicate/idempotent payment submission | NFR-014, FR-047 | Integration | 5C | Client retries a payment with the same idempotency key. | Submit the same payment twice. | Only one payment posted; retry returns the original result. |
| TC-PAY-004 | Posted payment immutable; correction via reversal | FR-052, FR-054, NFR-014 | Integration | 5C | A posted payment. | Attempt update/delete; then perform an authorized reversal. | Direct mutation rejected; reversal creates a new linked record and audit entry. |
| TC-PAY-005 | Branch and employee attribution | FR-053 | Integration | 5C | Payment recorded by a branch employee. | Inspect payment record. | Branch and employee are recorded from session, not client input. |
| TC-PAY-006 | Printable payment acknowledgment | FR-051 | Integration | 5C | Posted payment. | Generate the acknowledgment. | A printable acknowledgment is produced, explicitly not a tax invoice. |
| TC-PAY-007 | Financial transaction history immutability | FR-052, NFR-008 | Integration | 5C | Posted transactions. | Attempt to alter history; inspect audit log. | History cannot be silently altered; all financial actions are audited. |
| TC-PAY-008 | Exact decimal money arithmetic | NFR-014 | Unit | 5C | Prices and payments with fractional centavos. | Compute totals and allocations. | No floating-point drift; NUMERIC/Decimal or integer minor units used. |
| TC-HMO-001 | HMO provider and membership records | FR-055, FR-056 | Integration | 6 | Authorized staff. | Register provider and patient membership. | Records persist with verification fields and audit. |
| TC-HMO-002 | LOA reference and covered amounts | FR-057, FR-058 | Integration | 6 | Membership exists. | Record an LOA and covered/non-covered amounts. | Authorization reference and amounts stored; patient co-payment computed. |
| TC-HMO-003 | Claim is a receivable, not cash collected | FR-059 | Integration | 6 | Invoice with HMO coverage. | Submit a claim. | HMO receivable recorded; it is excluded from cash collected until settlement. |
| TC-HMO-004 | Partial and full settlement allocation | FR-060 | Integration | 6 | Open HMO receivable. | Post a partial settlement, then the remainder. | Receivable reduces exactly; status closes on full settlement; variances handled by adjustment. |
| TC-HMO-005 | Rejected claim does not auto-become patient debt | FR-058, FR-059, FR-068 | Integration | 6 | Claim rejected by HMO. | Inspect patient balance. | No automatic patient charge; requires an approved clinic policy/adjustment. |
| TC-HMO-006 | HMO receivable and settlement report | FR-061, FR-069 | Integration | 7 | HMO transactions across branches. | Run the report. | Receivables and settlements reconcile to the ledger; branch-scoped as authorized. |
| TC-RPT-001 | Daily appointment report | FR-062 | Integration | 7 | Synthetic appointments for a day. | Run the daily appointment report. | Counts and statuses match source data. |
| TC-RPT-002 | Daily collection report | FR-063 | Integration | 7 | Synthetic payments for a day. | Run the daily collection report. | Collections reconcile to posted payments by method and branch. |
| TC-RPT-003 | Branch financial report | FR-064 | Integration | 7 | Transactions at a branch. | Run the branch financial report. | Totals reconcile; branch scope enforced. |
| TC-RPT-004 | Dentist utilization report | FR-065 | Integration | 7 | Dentist appointments and capacity. | Run the utilization report. | Utilization computed from appointments vs available slots. |
| TC-RPT-005 | Payment method breakdown | FR-066 | Integration | 7 | Mixed-method payments. | Run the breakdown report. | Totals per method reconcile exactly. |
| TC-RPT-006 | Reservation fee and refund report | FR-067 | Integration | 7 | Fees and refunds recorded. | Run the report. | Fees collected, refunded and outstanding reconcile with the ledger. |
| TC-RPT-007 | Outstanding balances report | FR-068 | Integration | 7 | Open invoices and HMO receivables. | Run the report. | Balances match computed ledger state. |
| TC-RPT-008 | HMO receivable and settlement report | FR-069, FR-061 | Integration | 7 | HMO claims and settlements. | Run the report. | Receivables and settlements reconcile; no double counting. |
| TC-RPT-009 | Consolidated multi-branch report | FR-070, FR-007 | Integration | 7 | Multiple branches with authorization. | Run the consolidated report. | Only authorized branches included; totals reconcile. |
| TC-RPT-010 | Cancelled and no-show report | FR-071 | Integration | 7 | Cancelled and no-show appointments. | Run the report. | Records match status history; categories correct. |
| TC-AUD-001 | Patient access and change audit | FR-016, NFR-007 | Integration | 2B | Patient record accessed and modified. | Inspect audit log. | Access and changes are logged with actor, time, branch and action; no unnecessary PHI payloads. |
| TC-AUD-002 | Financial action audit | FR-052, NFR-008 | Integration | 5C | Payments, refunds, adjustments posted. | Inspect audit log. | Every financial action is logged and immutable. |
| TC-AUD-003 | Audit log immutability and PHI minimization | NFR-007, NFR-008 | Security | 2B | Audit entries exist. | Attempt to modify/delete an entry; inspect payloads. | Append-only enforced; no secrets or full clinical payloads logged. |
| TC-AUD-004 | Authentication and authorization failure logging | NFR-007, NFR-011 | Security | 2B | Failed logins and denied requests. | Inspect security logs. | Failures are logged without credentials or sensitive payloads. |
| TC-OPS-001 | Docker Compose startup and health checks | NFR-016, NFR-017, NFR-018, NFR-027 | Ops | 1B | Composed stack on a Linux host. | Start all services. | Containers become healthy; readiness checks pass; non-root where required. |
| TC-OPS-002 | Persistent storage survives container recreation | NFR-024 | Ops | 1B | Data in volumes. | Recreate containers. | Database, uploads and Redis state that must persist remain available. |
| TC-OPS-003 | Backup and restore verification | NFR-009, NFR-010, NFR-028 | Ops | 11 | Synthetic data and uploaded file. | Run backup, then restore into a clean environment. | Restore reproduces records and files; backup encrypted; verification recorded. |
| TC-OPS-004 | Migration forward and rollback | NFR-026 | Ops | 2A | Baseline schema. | Apply a migration, then execute the documented rollback. | Forward applies cleanly; rollback restores prior schema; notes accurate. |
| TC-OPS-005 | Deployment rollback to previous image | NFR-025 | Ops | 11 | Two versioned images. | Deploy new version, then roll back. | Rollback selects the prior immutable image/digest and restores service. |
| TC-OPS-006 | Database and Redis are not publicly exposed | NFR-017, NFR-011 | Security | 1B | Composed stack running. | Scan public interfaces from outside the Docker network. | DB and Redis ports are not reachable externally. |
| TC-OPS-007 | Secrets are outside source control | NFR-030 | Security | 1B | Repository and deployment config. | Search repo/history for secrets; inspect runtime injection. | No secrets in repo; injected from environment/secret store. |
| TC-OPS-008 | Dependency and container vulnerability scanning gate | NFR-031 | CI | 1B | CI pipeline configured with scanners. | Introduce a known-vulnerable dependency/image in a test branch. | Pipeline fails on high/critical findings without an approved exception. |
| TC-OPS-009 | Post-deployment verification | NFR-032 | Ops | 11 | Deployment completed. | Run healthcheck and smoke checks. | Health, migrations and critical endpoints verified; failure triggers rollback. |
| TC-OPS-010 | Production deployment requires explicit approval | NFR-029 | CI | 11 | Production deploy workflow. | Attempt deployment without approval. | Deployment blocked (environment protection / manual approval); only approved image digest deploys. |
| TC-OPS-011 | HTTPS enforced in production | NFR-001 | Ops | 11 | Production reverse proxy configured. | Request over HTTP and HTTPS; inspect headers. | HTTP redirects to HTTPS; secure headers/HSTS present; no plaintext production access. |
| TC-OPS-012 | Repository and documentation maintained in GitHub | NFR-019 | Process | 1A | Repository configured. | Verify source, docs and PR template exist in the private repo. | All artifacts tracked in GitHub; no unmanaged external copies. |
| TC-OPS-013 | CI pipeline validates source | NFR-020 | CI | 1B | CI workflow configured. | Open a PR with a failing lint/type/test. | Pipeline runs format, lint, typecheck and tests and fails on violations. |
| TC-OPS-014 | Versioned images published to GHCR | NFR-021 | CI | 1B | Release workflow configured. | Tag a release candidate. | Versioned images are published to GHCR; production references immutable digests. |
| TC-OPS-015 | Environment separation | NFR-022 | Ops | 1B | Dev/staging/prod configurations. | Inspect configs and credentials. | Separate configs, secrets and data; no production secret reachable from dev/staging. |
| TC-OPS-016 | Installation and deployment scripts | NFR-023 | Ops | 11 | Fresh VM. | Run install/deploy scripts in staging. | Scripts provision, configure secrets, migrate and start the stack idempotently. |
| TC-OPS-017 | Deployment and disaster recovery documentation | NFR-033 | Process | 0/11 | Documentation set. | Review docs against an executed staging drill. | Documented procedures match observed behavior; recovery steps validated. |
| TC-UI-001 | Keyboard accessibility | NFR-012 | E2E | 2C | Application shell rendered. | Navigate core screens using only the keyboard. | All interactive elements reachable; focus visible; no keyboard traps. |
| TC-UI-002 | Responsive layouts | FR-001, NFR-012 | E2E | 2C | Application shell rendered. | Render at desktop, tablet and mobile widths. | Layouts adapt without loss of function; tables scroll or collapse appropriately. |
| TC-UI-003 | Accessible forms and validation | NFR-012 | E2E | 2C | A form screen. | Submit invalid data; inspect labels and errors. | Labels associated, errors announced, server is authoritative. |
| TC-UI-004 | Status indicators and destructive confirmations | FR-034, NFR-012 | E2E | 2C | Appointment/financial screens. | Observe status chips; trigger a destructive action. | Statuses are visually distinct; destructive/financial actions require confirmation. |
| TC-SEC-001 | Authorization bypass attempts blocked | NFR-002 | Security | 9 | Authenticated low-privilege user. | Attempt to invoke privileged endpoints and tamper with role claims. | All attempts denied; no privilege escalation; denials audited. |
| TC-SEC-002 | Cross-branch IDOR blocked | NFR-003, FR-008 | Security | 9 | Object IDs from another branch. | Request/update objects by direct ID. | Denied; branch scope derived from session. |
| TC-SEC-003 | Malicious upload rejected | FR-015, NFR-011 | Security | 9 | Upload endpoint. | Upload executables, polyglots, oversized and spoofed MIME files. | Rejected; stored files are non-executable and served as attachments. |
| TC-SEC-004 | CSRF protection on state-changing requests | NFR-011 | Security | 9 | Authenticated browser session. | Forge a state-changing request without the CSRF token. | Request rejected; SameSite cookie policy enforced. |
| TC-SEC-005 | XSS and SQL injection input handling | NFR-011 | Security | 9 | Input fields and APIs. | Submit script payloads and injection strings. | Output encoded; parameterized queries; no injection or script execution. |
| TC-SEC-006 | Authentication rate limiting/brute force | NFR-011 | Security | 9 | Login endpoint. | Attempt credential stuffing/brute force. | Rate limiting and lockout protections engage; generic errors. |
| TC-SEC-007 | Document download authorization | FR-015, NFR-011 | Security | 9 | Patient document owned by branch A. | Attempt download as unauthorized branch B user. | Denied; authorized download uses authenticated endpoint and attachment disposition. |
| TC-BRAND-001 | Branding and logo configuration preserved | FR-072 | E2E | 2C | Official logo asset present. | Render shell; change configurable branding fields. | Official logo displayed unmodified; configuration persisted; fallback text accessible. |
| TC-BRAND-002 | Service categorization | FR-073 | Integration | 5A | Clinic category list. | Assign services to the six categories. | Categories applied consistently across catalog and reports. |
| TC-BRAND-003 | Dentist specialization management | FR-074 | Integration | 3C | Specialization catalog. | Add/assign specializations. | Specializations managed and reflected in dentist profiles. |
| TC-FUT-001 | Reminder integration contract (future) | FR-036 | Integration | Future | Notification adapter interface. | Enqueue a reminder event against a fake adapter. | Event contract validated; no external provider required in 1.0. |
| TC-FUT-002 | Recurring appointments (proposed) | FR-076 | Integration | Future | Recurring series definition. | Generate occurrences. | Occurrences respect conflicts and policy; feature gated off until approved. |
| TC-FUT-003 | Multi-session treatment management (proposed) | FR-077 | Integration | Future | Treatment plan with sessions. | Link sessions to appointments. | Sessions tracked; requires scope approval before implementation. |
| TC-FUT-004 | Installment payments (proposed) | FR-078 | Integration | Future | Treatment balance. | Record installments. | Installments reconcile with ledger; requires policy approval. |
| TC-FUT-005 | Referral management (proposed) | FR-079 | Integration | Future | Patient referral record. | Record referrer and outcome. | Referral tracked; scope approval required. |
| TC-FUT-006 | Follow-up appointment scheduling (proposed) | FR-080 | Integration | Future | Completed appointment. | Schedule a follow-up linked to the original. | Follow-up links to origin; availability enforced. |

## Coverage notes

- Concurrency and double-booking (TC-APPT-003/004/005) must run against a real
  PostgreSQL instance using the exclusion constraint; the database must not be mocked.
- Financial integrity tests (TC-PAY-003/004/008, TC-RES-005/006/008) assert exact
  decimal arithmetic, idempotency and append-only posting.
- Security tests (TC-SEC-*, TC-RBAC-*, TC-BRANCH-003/004) are negative-path tests that
  must prove denial, not merely absence of UI affordances.
- Operational tests (TC-OPS-*) are executed in staging during Stage 11 unless noted.
- Proposed-feature tests (TC-FUT-*) remain deferred until scope approval; they must
  not be implemented as part of Release 1.0 without authorization.

## Stage 2B execution status (2026-11-30)

| Area | Result | Evidence |
| --- | --- | --- |
| Database/migration regression | PASS — 84/84 (41 tables, 7 migrations) | `docs/evidence/stage-2b/database-tests.txt` |
| Authentication/MFA/RBAC/security | PASS — 42/42 checks | `docs/evidence/stage-2b/security-tests.txt` |
| Host Playwright + visual regression | PASS — 12/12 | `docs/evidence/stage-2b/e2e-host.txt` |
| External authenticated Playwright | PASS — 11, 1 visual baseline skipped by design | `docs/evidence/stage-2b/e2e-external.txt` |
| Stage 2B UI workflows | PASS — login/MFA/account/admin/403 | `docs/evidence/stage-2b/screenshots/` |

## Stage 2A execution status (2026-11-29)

| Test ID | Stage 2A result | Evidence |
| --- | --- | --- |
| TC-OPS-002 | PASS — persistence remains verified from Stage 1B | `docs/evidence/stage-1b/docker-test-suite.txt` |
| TC-OPS-004 | PASS WITH ADVISORY — forward deploy, repeat deploy, drift and backup/restore rollback pass; Prisma is forward-only and no destructive down migration exists | `docs/evidence/stage-2a/database-tests.txt`, `migration-history.txt` |
| TC-OPS-008 | PASS — app and migration images scan clean after remediation | `docs/evidence/stage-2a/container-scan.txt` |

The Stage 2A database suite is 84/84 passing (`scripts/test-database.sh`), covering
fresh migration, repeat deploy, drift, constraints, cross-branch rejection, decimal and
timezone behavior, transaction rollback, backup/restore, seed repeatability and runtime
privileges.

## Stage 1B execution status (2026-11-28)

These are actual Stage 1B results for foundation/operational cases. Business cases
remain planned and unexecuted.

| Test ID | Stage 1B result | Evidence |
| --- | --- | --- |
| TC-OPS-001 | PASS — Compose startup and healthchecks (dev/test/prod-like) | `docs/evidence/stage-1b/docker-test-suite.txt` |
| TC-OPS-002 | PASS — PostgreSQL/Redis persistence across restarts | `docs/evidence/stage-1b/docker-test-suite.txt` |
| TC-OPS-003 | NOT RUN — backup/restore not implemented | — |
| TC-OPS-004 | NOT RUN — migrations not implemented (Stage 2A) | — |
| TC-OPS-005 | NOT RUN — deployment rollback not implemented | — |
| TC-OPS-006 | PASS — DB/Redis no host ports, internal network | `docs/evidence/stage-1b/docker-test-suite.txt` |
| TC-OPS-007 | PASS — secrets outside source; required-secret failure | `docs/evidence/stage-1b/missing-secret.txt` |
| TC-OPS-008 | PASS — Trivy/SBOM/dependency audit | `docs/evidence/stage-1b/container-scan-summary.txt` |
| TC-OPS-009 | NOT RUN — no deployment | — |
| TC-OPS-010 | NOT RUN — no production deployment | — |
| TC-OPS-011 | NOT RUN — local HTTP only; no TLS | — |
| TC-OPS-012 | BLOCKED — GitHub remote is public; no push | `docs/evidence/stage-1b/github-status.txt` |
| TC-OPS-013 | BLOCKED — CI not executed on GitHub | `docs/evidence/stage-1b/ci-validation.txt` |
| TC-OPS-014 | BLOCKED — GHCR publication not authorized/executed | `docs/security/CONTAINER-REGISTRY-GUIDE.md` |
| TC-OPS-015 | PASS — dev/test/prod-like separation | `docs/evidence/stage-1b/compose-validation.txt` |
| TC-OPS-016 | NOT RUN — install/deploy scripts future | — |
| TC-OPS-017 | PARTIAL — docs exist; recovery not validated | `docs/deployment/` |

Additional Stage 1B checks executed outside the original TC inventory: non-root UID,
read-only filesystem, graceful shutdown exit 0, worker `/ready` 503 with zero jobs,
linux/amd64 image build/run, and Dockerfile config scan. Results are in the Stage 1B
completion report.
