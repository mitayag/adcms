import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const evidenceDir = 'docs/evidence/stage-1a';

test.beforeAll(() => {
  mkdirSync(evidenceDir, { recursive: true });
});

test('landing page renders clinic identity and the original logo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Alejandrino Dental Clinic Management System',
  );
  await expect(page.getByText('Healthy Smile & Cosmetic Excellence')).toBeVisible();
  const logo = page.getByRole('img', { name: 'Alejandrino Dental Clinic logo' });
  await expect(logo).toBeVisible();
  const dimensions = await logo.evaluate((image: HTMLImageElement) => ({
    naturalWidth: image.naturalWidth,
    naturalHeight: image.naturalHeight,
  }));
  expect(dimensions.naturalWidth).toBeGreaterThan(0);
  expect(dimensions.naturalHeight).toBeGreaterThan(0);
  await expect(page.getByText('No patient data')).toBeVisible();

  await page.screenshot({ path: `${evidenceDir}/landing-desktop.png`, fullPage: true });
});

test('landing page has no critical layout overflow at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 1);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await page.screenshot({ path: `${evidenceDir}/landing-mobile.png`, fullPage: true });
});
