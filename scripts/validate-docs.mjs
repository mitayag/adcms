#!/usr/bin/env node
/**
 * Stage documentation validation.
 *
 * Verifies the required Stage 0/1A artifacts exist, the requirement IDs are
 * complete and unique, the RTM covers every requirement, every requirement has a
 * planned test, and internal Markdown links resolve. Exits non-zero on failure.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), '..'));
process.chdir(ROOT);

const REQUIRED = `
README.md AGENTS.md CHANGELOG.md .gitignore
docs/requirements/PROJECT-OVERVIEW.md docs/requirements/SRS.md docs/requirements/RTM.md
docs/requirements/BUSINESS-RULES.md docs/requirements/OPEN-QUESTIONS.md
docs/requirements/SCOPE-AND-PRIORITIES.md docs/requirements/REQUIREMENTS-CHANGE-LOG.md
docs/architecture/SDD.md docs/architecture/DATABASE-DESIGN.md docs/architecture/DATA-DICTIONARY.md docs/architecture/DATABASE-REQUIREMENTS-TRACEABILITY.md docs/architecture/API-DESIGN.md
docs/architecture/SYSTEM-ARCHITECTURE.md docs/architecture/INTEGRATION-DESIGN.md
docs/design/UI-UX-SPECIFICATION.md docs/design/BRANDING-GUIDELINES.md
docs/design/NAVIGATION-STRUCTURE.md docs/design/SCREEN-INVENTORY.md
docs/design/WORKFLOW-WIREFRAMES.md
assets/branding/clinic-logo.png
docs/security/SECURITY-REQUIREMENTS.md docs/security/THREAT-MODEL.md
docs/security/RBAC-MATRIX.md docs/security/DATABASE-SECURITY.md docs/security/DATA-PRIVACY.md
docs/security/DATA-CLASSIFICATION.md docs/security/INCIDENT-RESPONSE-PLAN.md
docs/development/IMPLEMENTATION-PLAN.md docs/development/DATABASE-MIGRATIONS.md docs/development/DATABASE-SEEDING.md docs/development/DEVELOPMENT-STANDARDS.md
docs/development/GIT-WORKFLOW.md docs/development/DEFINITION-OF-DONE.md
docs/development/STAGE-ACCEPTANCE-CRITERIA.md
docs/testing/TESTING-STRATEGY.md docs/testing/TEST-CASE-INVENTORY.md
docs/testing/ACCEPTANCE-TEST-PLAN.md docs/testing/SECURITY-TEST-PLAN.md
docs/deployment/DOCKER-ARCHITECTURE.md docs/deployment/DEPLOYMENT-GUIDE.md
docs/deployment/CI-CD-DESIGN.md docs/deployment/BACKUP-RESTORE-PLAN.md
docs/deployment/DISASTER-RECOVERY-PLAN.md docs/deployment/ENVIRONMENT-CONFIGURATION.md
docs/decisions/ADR-001-MODULAR-MONOLITH.md docs/decisions/ADR-002-POSTGRESQL.md
docs/decisions/ADR-003-MULTI-BRANCH-ARCHITECTURE.md docs/decisions/ADR-004-DOCKER-DEPLOYMENT.md
docs/decisions/ADR-005-GITHUB-CICD.md docs/decisions/ADR-006-SCHEDULING-CONCURRENCY.md
docs/decisions/ADR-007-FINANCIAL-TRANSACTION-INTEGRITY.md
docs/decisions/ADR-008-AUTHENTICATION-AND-AUTHORIZATION.md
docs/decisions/ADR-009-DEVELOPMENT-TOOLCHAIN.md
docs/decisions/ADR-010-NODE-LTS-AND-CONTAINER-RUNTIME.md
docs/decisions/ADR-011-DATABASE-AND-REDIS-CONTAINER-VERSIONS.md
docs/PROJECT-STATUS.md docs/PROJECT-ROADMAP.md docs/RISK-REGISTER.md
docs/reports/STAGE-0-COMPLETION-REPORT.md docs/reports/STAGE-1A-COMPLETION-REPORT.md docs/reports/STAGE-1B-COMPLETION-REPORT.md docs/reports/STAGE-2A-COMPLETION-REPORT.md docs/reports/STAGE-2A-ACCEPTANCE-REVIEW.md docs/reports/STAGE-2A-FORMAL-CLOSURE-REPORT.md docs/reports/STAGE-2B-COMPLETION-REPORT.md docs/reports/STAGE-2B-ACCEPTANCE-REVIEW.md docs/reports/STAGE-2B-FORMAL-CLOSURE-REPORT.md docs/plans/STAGE-2B-IMPLEMENTATION-PLAN.md docs/reports/UI-DESIGN-BASELINE-V1-REPORT.md docs/reports/UI-BASELINE-V1-FORMAL-CLOSURE-REPORT.md
docs/development/LOCAL-DEVELOPMENT-GUIDE.md docs/development/DEPENDENCY-INVENTORY.md
docs/deployment/LOCAL-DOCKER-GUIDE.md docs/deployment/GITHUB-REPOSITORY-SETUP.md
docs/deployment/CONTAINER-REGISTRY-GUIDE.md docs/security/CONTAINER-SECURITY-BASELINE.md
docs/design/UI-DESIGN-SOURCE-OF-TRUTH.md docs/design/UI-DESIGN-SYSTEM.md
docs/design/UI-COMPONENT-STANDARDS.md docs/design/UI-ACCEPTANCE-CRITERIA.md
docs/design/UI-REQUIREMENTS-TRACEABILITY.md docs/design/approved/ADCMS-DASHBOARD-APPROVED.png
compose.yaml compose.development.yaml compose.test.yaml compose.production.yaml
infrastructure/docker/Dockerfile.web infrastructure/docker/Dockerfile.api infrastructure/docker/Dockerfile.migrate
infrastructure/docker/Dockerfile.worker infrastructure/docker/Dockerfile.dev
.github/workflows/ci.yml .github/workflows/security.yml .github/workflows/release.yml
assets/branding/clinic-logo.png
`
  .trim()
  .split(/\s+/);

const failures = [];
const missing = REQUIRED.filter((p) => !existsSync(p));
if (missing.length) failures.push(`Missing required artifacts: ${missing.join(', ')}`);

const srs = readFileSync('docs/requirements/SRS.md', 'utf8');
const rtm = readFileSync('docs/requirements/RTM.md', 'utf8');
const fr = new Set(srs.match(/FR-\d{3}/g) ?? []);
const nfr = new Set(srs.match(/NFR-\d{3}/g) ?? []);
if (fr.size !== 81) failures.push(`Expected 81 functional requirements, found ${fr.size}`);
if (nfr.size !== 33) failures.push(`Expected 33 non-functional requirements, found ${nfr.size}`);
if (new Set([...fr, ...nfr]).size !== 114) failures.push('Requirement IDs are not unique');

const rtmRows = [...rtm.matchAll(/^\| ((?:FR|NFR)-\d{3}) \|/gm)].map((m) => m[1]);
if (rtmRows.length !== 114) failures.push(`Expected 114 RTM rows, found ${rtmRows.length}`);
if (new Set(rtmRows).size !== 114) failures.push('RTM contains duplicate requirement rows');

const rowsWithoutTests = rtm
  .split('\n')
  .filter((line) => /^\| (?:FR|NFR)-\d{3} \|/.test(line))
  .filter((line) => {
    const cols = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    return cols.length > 9 && ['—', '', '-'].includes(cols[9]);
  });
if (rowsWithoutTests.length) failures.push('Some RTM rows have no planned test case');

const testInventory = readFileSync('docs/testing/TEST-CASE-INVENTORY.md', 'utf8');
const testIds = new Set(testInventory.match(/TC-[A-Z]+-\d{3}/g) ?? []);
if (testIds.size < 121) failures.push(`Expected at least 121 test cases, found ${testIds.size}`);

// Internal Markdown link validation.
const linkPattern = /\[[^\]]+\]\(([^)]+)\)/g;
const skipDirs = new Set(['.git', 'node_modules', '.next', 'dist', 'coverage']);
let linksChecked = 0;
const broken = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    if (skipDirs.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else if (entry.endsWith('.md')) {
      const text = readFileSync(full, 'utf8');
      for (const match of text.matchAll(linkPattern)) {
        const target = match[1];
        if (!target || /^(https?:|mailto:|#)/.test(target)) continue;
        const pathPart = target.split('#')[0].trim();
        if (!pathPart) continue;
        linksChecked += 1;
        if (!existsSync(normalize(join(dirname(full), pathPart)))) {
          broken.push(`${relative(ROOT, full)} -> ${target}`);
        }
      }
    }
  }
};
walk(ROOT);
if (broken.length) failures.push(`Broken internal links:\n  ${broken.join('\n  ')}`);

console.log('Documentation validation');
console.log(`  required artifacts: ${REQUIRED.length - missing.length}/${REQUIRED.length}`);
console.log(`  FR: ${fr.size}  NFR: ${nfr.size}  unique: ${new Set([...fr, ...nfr]).size}`);
console.log(`  RTM rows: ${rtmRows.length}  without tests: ${rowsWithoutTests.length}`);
console.log(`  test cases: ${testIds.size}`);
console.log(`  internal links: ${linksChecked}  broken: ${broken.length}`);

if (failures.length) {
  console.error('\nFAILED');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log('\nPASS');
