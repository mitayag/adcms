/* global document, window */
import { chromium } from '@playwright/test';
import { createHmac } from 'node:crypto';
import { mkdirSync } from 'node:fs';

const baseUrl = process.env.ADCMS_BASE_URL ?? 'http://localhost:8080';
const evidenceDir = process.env.ADCMS_EVIDENCE_DIR ?? 'docs/evidence/stage-2b/screenshots';
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
const secret = process.env.E2E_TOTP_SECRET;
if (!email || !password || !secret) {
  throw new Error('E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD and E2E_TOTP_SECRET are required');
}
mkdirSync(evidenceDir, { recursive: true });

const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function totp(secretValue) {
  const s = secretValue.replace(/=+$/g, '').toUpperCase();
  let bits = 0,
    acc = 0;
  const out = [];
  for (const ch of s) {
    const i = B.indexOf(ch);
    acc = (acc << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((acc >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', Buffer.from(out)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);
  return String(binary % 1000000).padStart(6, '0');
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const results = {};
const consoleErrors = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});

await page.goto(`${baseUrl}/login`, { waitUntil: 'networkidle' });
await page.screenshot({ path: `${evidenceDir}/login.png`, fullPage: true });
await page.getByLabel('Email').fill(email);
await page.getByLabel('Password').fill(password);
await page.getByRole('button', { name: 'Sign in' }).click();
await page.waitForURL(/\/login\/mfa/);
await page.screenshot({ path: `${evidenceDir}/login-mfa.png`, fullPage: true });
await page.getByLabel('Authenticator code').fill(totp(secret));
await page.getByRole('button', { name: 'Verify' }).click();
await page.waitForURL(/\/dashboard/);
await page.waitForLoadState('networkidle');
results.dashboard = await page.getByRole('heading', { level: 1 }).textContent();
await page.screenshot({ path: `${evidenceDir}/dashboard-authenticated.png`, fullPage: true });

await page.goto(`${baseUrl}/account`, { waitUntil: 'networkidle' });
results.account = await page.getByRole('heading', { level: 1 }).textContent();
await page.screenshot({ path: `${evidenceDir}/account.png`, fullPage: true });

await page.goto(`${baseUrl}/admin/users`, { waitUntil: 'networkidle' });
results.users = await page.getByRole('heading', { level: 1 }).textContent();
await page.screenshot({ path: `${evidenceDir}/admin-users.png`, fullPage: true });

await page.goto(`${baseUrl}/admin/roles`, { waitUntil: 'networkidle' });
results.roles = await page.getByRole('heading', { level: 1 }).textContent();
await page.screenshot({ path: `${evidenceDir}/admin-roles.png`, fullPage: true });

await page.goto(`${baseUrl}/admin/audit`, { waitUntil: 'networkidle' });
results.audit = await page.getByRole('heading', { level: 1 }).textContent();
await page.screenshot({ path: `${evidenceDir}/admin-audit.png`, fullPage: true });

await page.goto(`${baseUrl}/403`, { waitUntil: 'networkidle' });
results.forbidden = await page.getByRole('heading', { level: 1 }).textContent();
await page.screenshot({ path: `${evidenceDir}/403.png`, fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${baseUrl}/account`, { waitUntil: 'networkidle' });
await page.screenshot({ path: `${evidenceDir}/account-mobile.png`, fullPage: true });
results.mobileOverflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));
results.consoleErrors = consoleErrors;
await browser.close();
console.log(JSON.stringify(results, null, 2));
