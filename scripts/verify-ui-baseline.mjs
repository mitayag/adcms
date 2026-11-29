/* global document, window, getComputedStyle */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.ADCMS_BASE_URL ?? 'http://127.0.0.1:8080';
const evidenceDir = 'docs/evidence/ui-baseline-v1';
mkdirSync(evidenceDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1672, height: 941 } });
const page = await context.newPage();
const consoleErrors = [];
const pageErrors = [];
const serverErrors = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('response', (response) => {
  if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
});

await page.goto(`${baseUrl}/dashboard`, { waitUntil: 'networkidle' });
await page.screenshot({ path: join(evidenceDir, 'dashboard-1672x941.png'), fullPage: false });
await page.screenshot({ path: join(evidenceDir, 'dashboard-fullpage.png'), fullPage: true });

const sidebar = await page.locator('aside').first().boundingBox();
const header = await page.locator('header').first().boundingBox();
const body = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  fontFamily: getComputedStyle(document.body).fontFamily,
}));

const metrics = {
  timestamp: new Date().toISOString(),
  baseUrl,
  viewport: { width: 1672, height: 941 },
  heading: (await page.locator('h1').first().textContent())?.trim() ?? '',
  sidebar,
  header,
  sidebarRatio: sidebar ? Number((sidebar.width / 1672).toFixed(4)) : null,
  headerRatio: header ? Number((header.height / 941).toFixed(4)) : null,
  referenceSidebarRatio: 0.1794,
  referenceHeaderRatio: 0.0701,
  kpiCount: await page.locator('[data-testid="kpi-card"]').count(),
  appointmentRows: await page.locator('tbody tr').count(),
  pendingReservations: await page.locator('ul li').count(),
  chartBars: await page.locator('svg rect').count(),
  sidebarNavLabels: await page.locator('nav a, nav button').allTextContents(),
  previewLabelVisible: await page
    .getByText('UI Design Baseline v1.0', { exact: false })
    .first()
    .isVisible(),
  fontFamily: body.fontFamily,
  noHorizontalOverflow: body.scrollWidth <= body.innerWidth + 1,
  consoleErrors,
  pageErrors,
  serverErrors,
};

await page.getByRole('button', { name: 'Open user profile menu' }).click();
metrics.profileMenu = {
  logoutVisible: await page.getByRole('menuitem', { name: 'Logout' }).isVisible(),
  accountSettingsVisible: await page
    .getByRole('menuitem', { name: 'Account settings' })
    .isVisible(),
};
await page.screenshot({ path: join(evidenceDir, 'dashboard-profile-menu.png'), fullPage: false });
await page.keyboard.press('Escape');

await page.setViewportSize({ width: 1440, height: 1000 });
await page.screenshot({ path: join(evidenceDir, 'dashboard-1440x1000.png'), fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: 'networkidle' });
metrics.mobile = {
  scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
  innerWidth: await page.evaluate(() => window.innerWidth),
  menuButtonVisible: await page.getByRole('button', { name: 'Open navigation' }).isVisible(),
  overflowing: await page.evaluate(() =>
    Array.from(document.querySelectorAll('*'))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className.slice(0, 120) : '',
          width: Math.round(rect.width),
          right: Math.round(rect.right),
        };
      })
      .filter((item) => item.width > window.innerWidth || item.right > window.innerWidth + 1)
      .slice(0, 15),
  ),
};
await page.screenshot({ path: join(evidenceDir, 'dashboard-390x844.png'), fullPage: true });
await page.getByRole('button', { name: 'Open navigation' }).click();
metrics.mobile.drawerVisible = await page
  .getByRole('complementary', { name: 'Mobile sidebar' })
  .isVisible();
await page.screenshot({ path: join(evidenceDir, 'dashboard-mobile-drawer.png'), fullPage: false });

writeFileSync(join(evidenceDir, 'verification.json'), JSON.stringify(metrics, null, 2));
console.log(JSON.stringify(metrics, null, 2));
await browser.close();
