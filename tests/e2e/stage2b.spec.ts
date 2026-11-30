import { expect, test } from '@playwright/test';

test('login screen exposes accessible credential controls', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Alejandrino Dental Clinic');
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
});

test('dashboard redirects unauthenticated visitors and 403 is data-safe', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  const page = await context.newPage();
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/403');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('You do not have access');
  await context.close();
});
