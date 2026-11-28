# Security Requirements and Controls

**Project:** ADCMS
**Status:** Design baseline (Stage 0)
**Related:** `THREAT-MODEL.md`, `RBAC-MATRIX.md`, `DATA-PRIVACY.md`, `DATA-CLASSIFICATION.md`, `INCIDENT-RESPONSE-PLAN.md`, NFR-001…033

> Architecture does **not** by itself constitute legal or regulatory compliance.
> Philippine Data Privacy Act (RA 10173) alignment requires legal review. See
> `DATA-PRIVACY.md`.

---

## 1. Control catalog

IDs (`SEC-xx`) are for reference in tests and reviews. Each maps to requirements.

### 1.1 Authentication

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-01 | Server-managed sessions with opaque IDs in `HttpOnly`, `Secure`, `SameSite` cookies | NFR-006 |
| SEC-02 | Passwords hashed with Argon2id (preferred) or strong bcrypt; never reversible | NFR-004 |
| SEC-03 | Idle and absolute session timeouts; server-side revocation on logout | NFR-006 |
| SEC-04 | MFA (TOTP) required for privileged roles; recovery codes hashed and single-use | NFR-005 |
| SEC-05 | Login rate limiting, lockout with backoff, generic error messages (no enumeration) | NFR-011 |
| SEC-06 | Password reset via time-limited single-use token; never reveals existence | NFR-004/006 |
| SEC-07 | Re-authentication required for high-risk operations (e.g., MFA reset, role changes) | NFR-002/005 |

### 1.2 Authorization

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-08 | Explicit permission keys enforced server-side on every endpoint | NFR-002 |
| SEC-09 | Branch scope derived from session; client-supplied branch cannot expand access | NFR-003 |
| SEC-10 | Object-level authorization (IDOR prevention) on every read/write | NFR-002/011 |
| SEC-11 | Deny by default; missing permission = deny | NFR-002 |
| SEC-12 | Separation of duties for refunds/adjustments/voids | FR-054, NFR-002 |
| SEC-13 | Cross-branch access requires explicit permission and is audited | FR-008, NFR-003 |

### 1.3 Application security (OWASP)

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-14 | Input validation with shared Zod schemas; server authoritative | NFR-011 |
| SEC-15 | Parameterized queries via Prisma; no string-built SQL | NFR-011 |
| SEC-16 | Output encoding; framework auto-escaping; CSP where feasible | NFR-011 |
| SEC-17 | CSRF tokens on state-changing requests; SameSite cookies | NFR-011 |
| SEC-18 | Security headers (HSTS, X-Content-Type-Options, frame-ancestors, Referrer-Policy) | NFR-011 |
| SEC-19 | Rate limiting on auth, search, export and write endpoints | NFR-011 |
| SEC-20 | Safe file uploads: type/size validation, randomized names, storage outside web root | FR-015, NFR-011 |
| SEC-21 | Downloads via authenticated endpoints with `Content-Disposition: attachment`; no direct storage exposure | FR-015, NFR-011 |
| SEC-22 | Server-side pagination/filter allow-lists to prevent abuse | NFR-011 |
| SEC-23 | No secrets or PHI in logs/error responses/stack traces | NFR-007/011/030 |
| SEC-24 | Dependency and container vulnerability scanning in CI | NFR-031 |
| SEC-25 | Least-privilege container users; read-only filesystems where possible | NFR-016 |

### 1.4 Data protection

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-26 | HTTPS/TLS in production; HTTP redirects; HSTS | NFR-001 |
| SEC-27 | Encryption at rest for volumes and backups (LUKS/disk encryption + encrypted archives) | NFR-009/015 |
| SEC-28 | Application-level encryption for narrative medical notes and MFA secrets | NFR-015 |
| SEC-29 | Encrypted backups stored off-site; restore verified | NFR-009/010/028 |
| SEC-30 | Secrets from environment/secret store; never in source or `system_settings` | NFR-030 |
| SEC-31 | Data minimization: collect only necessary PHI/PII | NFR-015 |
| SEC-32 | No card numbers/PIN/CVV stored; only last-4/reference where needed | BUSINESS-RULES BR-FIN-10 |

### 1.5 Audit and monitoring

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-33 | Audit patient record access and changes | FR-016, NFR-007 |
| SEC-34 | Audit financial transactions (post, reverse, refund, adjust, settle) | NFR-008 |
| SEC-35 | Append-only audit log; access restricted; no PHI payloads | NFR-007/008 |
| SEC-36 | Log auth success/failure and authorization denials without sensitive data | NFR-007/011 |
| SEC-37 | Structured logs with request IDs; centralized in production | NFR-032 |
| SEC-38 | Health/readiness checks and alerting | NFR-027 |

### 1.6 Supply chain and deployment

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-39 | CI gates: format, lint, typecheck, tests, secret scan, dependency scan | NFR-020/031 |
| SEC-40 | Versioned images; production deploys use immutable digests | NFR-021/025 |
| SEC-41 | Production deployment requires explicit approval; secrets not exposed to untrusted PRs | NFR-029 |
| SEC-42 | Restricted deploy credentials; no unrestricted root SSH; encrypted connection | NFR-029/030 |
| SEC-43 | Database/Redis on internal network; no public DB/Redis ports | NFR-017 |
| SEC-44 | Backups and dumps encrypted and access-controlled | NFR-009/030 |

### 1.7 Privacy and governance

| ID | Control | Requirements |
| --- | --- | --- |
| SEC-45 | Privacy notice and lawful basis documented before production | NFR-015 |
| SEC-46 | Data subject request procedure defined | NFR-015 |
| SEC-47 | Retention and disposal policy (configurable) | NFR-015 |
| SEC-48 | Breach response plan and notification path | NFR-015 |
| SEC-49 | Vendor/processor review for future integrations | NFR-015 |
| SEC-50 | Synthetic data only in dev/test/demos | AGENTS.md rule 14 |

---

## 2. OWASP Top 10 mapping

| OWASP category | Primary controls |
| --- | --- |
| A01 Broken Access Control | SEC-08…13, SEC-10 (IDOR), SEC-09 (branch) |
| A02 Cryptographic Failures | SEC-26…29, SEC-02 (hashing) |
| A03 Injection | SEC-15 (parameterized), SEC-14 (validation), SEC-16 (encoding) |
| A04 Insecure Design | Business rules, separation of duties, threat model |
| A05 Security Misconfiguration | SEC-18 (headers), SEC-25 (containers), SEC-43 |
| A06 Vulnerable Components | SEC-24, SEC-39 |
| A07 Identification/Auth Failures | SEC-01…07 |
| A08 Data/Software Integrity Failures | SEC-40 (immutable images), SEC-39 |
| A09 Logging/Monitoring Failures | SEC-33…38 |
| A10 SSRF | Outbound allow-list; no user-supplied URLs fetched server-side |

---

## 3. Environment-specific requirements

| Environment | Requirements |
| --- | --- |
| Development | Synthetic data; no production secrets; HTTPS optional locally but auth/CSRF behavior preserved |
| Testing | Isolated DB; real PostgreSQL for constraint tests; secrets injected, never committed |
| Staging | Production-like; HTTPS; restricted access; used for UAT, migration and restore drills |
| Production | HTTPS mandatory; secrets from store; DB/Redis internal only; backups encrypted; approval-gated deploys |

---

## 4. Verification

Controls are verified by test cases in `../testing/TEST-CASE-INVENTORY.md`
(`TC-AUTH-*`, `TC-RBAC-*`, `TC-BRANCH-*`, `TC-SEC-*`, `TC-AUD-*`, `TC-OPS-*`) and by
the security test plan `../testing/SECURITY-TEST-PLAN.md`. No security control is
considered implemented until it has a passing test and evidence recorded in the RTM.

---

## 5. Residual risk and exceptions

- Any accepted security exception must document the risk, compensating control,
  approver and expiry in the stage report.
- High/critical dependency or container findings block merge unless an approved,
  time-bounded exception exists.
- Security design decisions that diverge from this document require an ADR.
