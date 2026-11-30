import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { installAuth } from './support/auth';

const evidenceDir = 'docs/evidence/ui-baseline-v1';

installAuth(test);

test.beforeAll(() => {
  mkdirSync(evidenceDir, { recursive: true });
});

test('dashboard reproduces the approved reference structure', async ({ page }) => {
  const consoleErrors: string[] = [];
  const serverErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.setViewportSize({ width: 1672, height: 941 });
  await page.goto('/dashboard', { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard');
  await expect(page.getByTestId('kpi-card')).toHaveCount(6);
  await expect(page.locator('tbody tr')).toHaveCount(5);
  await expect(page.getByText('For Confirmation')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Weekly Appointments' })).toBeVisible();

  const sidebar = await page.locator('aside').first().boundingBox();
  const header = await page.locator('header').first().boundingBox();
  expect(sidebar?.width).toBe(300);
  expect(header?.height).toBeGreaterThanOrEqual(66);
  expect(header?.height).toBeLessThanOrEqual(68);

  await page.screenshot({ path: `${evidenceDir}/dashboard-e2e-1672x941.png`, fullPage: false });
  expect(consoleErrors).toEqual([]);
  expect(serverErrors).toEqual([]);
});

test('profile dropdown exposes account settings and logout', async ({ page }) => {
  await page.goto('/dashboard', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open user profile menu' }).click();
  await expect(page.getByRole('menuitem', { name: 'Account settings' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeHidden();
});

test('dashboard is responsive and has no page-level horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dashboard', { waitUntil: 'networkidle' });

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);

  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('complementary', { name: 'Mobile sidebar' })).toBeVisible();
  await page.screenshot({ path: `${evidenceDir}/dashboard-e2e-390x844.png`, fullPage: false });
});

test('keyboard skip link is available', async ({ page }) => {
  await page.goto('/dashboard', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
  expect(focusedText).toContain('Skip to main content');
});

test('visual regression baseline for the dashboard', async ({ page }) => {
  test.skip(
    process.env.E2E_EXTERNAL === '1',
    'Visual baseline is host-specific; skipped in container E2E',
  );
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.goto('/dashboard', { waitUntil: 'networkidle' });
  await expect(page).toHaveScreenshot('dashboard-1672x941.png', {
    fullPage: false,
    animations: 'disabled',
    maxDiffPixelRatio: 0.01,
  });
});
