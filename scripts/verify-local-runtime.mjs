/* global document, window */
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const baseUrl = process.env.ADCMS_BASE_URL ?? 'http://127.0.0.1:8080';
const evidenceDir = process.env.ADCMS_EVIDENCE_DIR ?? 'docs/evidence/local-runtime-verification';
mkdirSync(evidenceDir, { recursive: true });

const expectedLogo = '296359130670ca45abd9cb6d236037a8f87a9e3caeb4fb545e1a89373ba6dac0';
const routes = [
  '/login',
  '/dashboard',
  '/patients',
  '/appointments',
  '/reservations/queue',
  '/services',
  '/billing',
  '/hmo',
  '/reports',
  '/admin/users',
  '/settings',
  '/account',
];

const consoleErrors = [];
const pageErrors = [];
const serverErrors = [];
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('response', (response) => {
  if (response.status() >= 500) serverErrors.push(`${response.status()} ${response.url()}`);
});

const summary = { timestamp: new Date().toISOString(), baseUrl, checks: {}, routes: {} };

async function checkHttp(path, expected = 200) {
  const response = await context.request.get(`${baseUrl}${path}`);
  const body = await response.text();
  summary.checks[path] = {
    status: response.status(),
    expected,
    ok: response.status() === expected,
  };
  return { response, body };
}

// Landing page
const landing = await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
const heading = (await page.locator('h1').first().textContent())?.trim() ?? '';
const logo = page.getByRole('img', { name: 'Alejandrino Dental Clinic logo' });
const logoDimensions = await logo.evaluate((image) => ({
  naturalWidth: image.naturalWidth,
  naturalHeight: image.naturalHeight,
}));
summary.checks.landing = {
  status: landing?.status() ?? null,
  heading,
  headingOk: heading.includes('Alejandrino Dental Clinic Management System'),
  logoVisible: await logo.isVisible(),
  logoDimensions,
  noPatientDataText: await page
    .getByText('No patient data')
    .isVisible()
    .catch(() => false),
};
await page.screenshot({ path: join(evidenceDir, 'landing-desktop.png'), fullPage: true });

// Mobile
await page.setViewportSize({ width: 375, height: 812 });
await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
const overflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));
summary.checks.mobile = {
  ...overflow,
  noCriticalOverflow: overflow.scrollWidth <= overflow.innerWidth + 1,
};
await page.screenshot({ path: join(evidenceDir, 'landing-mobile.png'), fullPage: true });
summary.landingConsoleErrors = [...consoleErrors];

// Reset viewport
await page.setViewportSize({ width: 1440, height: 1000 });

// HTTP surface
await checkHttp('/api/health');
const apiHealth = await checkHttp('/api/v1/health');
const readiness = await checkHttp('/api/v1/health/ready');
const apiBase = await context.request.get(`${baseUrl}/api/v1`, { maxRedirects: 0 });
const apiBaseLocation = apiBase.headers()['location'] ?? null;
summary.checks['/api/v1'] = {
  status: apiBase.status(),
  expected: 404,
  location: apiBaseLocation,
  ok: apiBase.status() === 404 && apiBaseLocation === null,
};
const docsJson = await checkHttp('/api/v1/docs-json');
await checkHttp('/api/v1/docs');
summary.checks.apiHealthBody = apiHealth.body;
summary.checks.readinessBody = readiness.body;
summary.checks.openapi = JSON.parse(docsJson.body).openapi;

// Logo checksum over HTTP
const logoResponse = await context.request.get(`${baseUrl}/branding/clinic-logo.png`);
const logoBody = await logoResponse.body();
summary.checks.logo = {
  status: logoResponse.status(),
  sha256: createHash('sha256').update(logoBody).digest('hex'),
  expected: expectedLogo,
};

// Security headers
const rootResponse = await context.request.get(`${baseUrl}/`);
const corsResponse = await context.request.get(`${baseUrl}/api/v1/health`, {
  headers: { Origin: 'http://localhost:8080' },
});
summary.checks.cors = {
  status: corsResponse.status(),
  allowOrigin: corsResponse.headers()['access-control-allow-origin'] ?? null,
  allowCredentials: corsResponse.headers()['access-control-allow-credentials'] ?? null,
};
const browserFetch = await page.evaluate(async () => {
  const response = await fetch('/api/v1/health');
  return { status: response.status, body: await response.json() };
});
summary.checks.browserFetch = browserFetch;
summary.checks.securityHeaders = {
  xContentTypeOptions: rootResponse.headers()['x-content-type-options'] ?? null,
  xFrameOptions: rootResponse.headers()['x-frame-options'] ?? null,
  referrerPolicy: rootResponse.headers()['referrer-policy'] ?? null,
  xPoweredBy: rootResponse.headers()['x-powered-by'] ?? null,
};

// API documentation screenshot
await page.goto(`${baseUrl}/api/v1/docs`, { waitUntil: 'domcontentloaded' });
await page.screenshot({ path: join(evidenceDir, 'api-docs.png'), fullPage: true });

// Module route probes
for (const path of routes) {
  const response = await page.goto(`${baseUrl}${path}`, { waitUntil: 'domcontentloaded' });
  const bodyText =
    (await page
      .locator('body')
      .innerText()
      .catch(() => '')) || '';
  summary.routes[path] = {
    status: response?.status() ?? null,
    heading:
      (
        await page
          .locator('h1')
          .first()
          .textContent()
          .catch(() => '')
      )?.trim() ?? '',
    notFound:
      bodyText.includes('Page not found') ||
      bodyText.includes('This route does not exist') ||
      response?.status() === 404,
  };
}
await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
await page.screenshot({ path: join(evidenceDir, 'login-not-implemented.png'), fullPage: true });

summary.consoleErrors = consoleErrors;
summary.routeProbe404Errors = consoleErrors.length - summary.landingConsoleErrors.length;
summary.pageErrors = pageErrors;
summary.serverErrors = serverErrors;
summary.browserVerification = {
  implementedSurface:
    summary.checks.landing.status === 200 &&
    summary.checks.landing.headingOk &&
    summary.checks.landing.logoDimensions.naturalWidth > 0 &&
    summary.checks.logo.sha256 === expectedLogo &&
    summary.checks['/api/health'].ok &&
    summary.checks['/api/v1/health'].ok &&
    summary.checks['/api/v1/health/ready'].ok &&
    summary.checks['/api/v1'].ok &&
    summary.serverErrors.length === 0 &&
    pageErrors.length === 0,
  authentication: 'NOT_IMPLEMENTED',
  adminAccount: 'NOT_IMPLEMENTED',
  loginPage: 'NOT_IMPLEMENTED',
  dashboard: 'NOT_IMPLEMENTED',
  businessModules: 'NOT_IMPLEMENTED',
  databaseBackedOperations: 'NOT_IMPLEMENTED',
};

writeFileSync(join(evidenceDir, 'browser-verification.json'), JSON.stringify(summary, null, 2));
await browser.close();
console.log(JSON.stringify(summary, null, 2));
