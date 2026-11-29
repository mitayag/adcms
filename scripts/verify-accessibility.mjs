/* global document, window */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const baseUrl = process.env.ADCMS_BASE_URL ?? 'http://127.0.0.1:8080';
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1672, height: 941 } });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text());
});

await page.goto(`${baseUrl}/dashboard`, { waitUntil: 'networkidle' });

const semantics = await page.evaluate(() => {
  const accessibleName = (el) =>
    (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ');
  const buttons = Array.from(document.querySelectorAll('button')).map((b) => ({
    name: accessibleName(b),
    disabled: b.disabled || b.getAttribute('aria-disabled') === 'true',
  }));
  const links = Array.from(document.querySelectorAll('a')).map((a) => accessibleName(a));
  return {
    landmarks: {
      header: document.querySelectorAll('header').length,
      nav: document.querySelectorAll('nav').length,
      main: document.querySelectorAll('main').length,
      aside: document.querySelectorAll('aside').length,
    },
    h1Count: document.querySelectorAll('h1').length,
    h1: document.querySelector('h1')?.textContent?.trim() ?? '',
    tableCaption: document.querySelector('table caption')?.textContent?.trim() ?? '',
    tableHeaderScopes: Array.from(document.querySelectorAll('th')).map((th) =>
      th.getAttribute('scope'),
    ),
    chart: (() => {
      const svg = document.querySelector('svg[role="img"]');
      return svg ? { role: svg.getAttribute('role'), label: svg.getAttribute('aria-label') } : null;
    })(),
    unlabeledButtons: buttons.filter((b) => !b.name),
    buttons,
    links,
  };
});

// Keyboard sequence (first 8 stops)
await page
  .locator('body')
  .click({ position: { x: 800, y: 900 } })
  .catch(() => {});
await page.keyboard.press('Home').catch(() => {});
const keyboard = [];
for (let i = 0; i < 8; i += 1) {
  await page.keyboard.press('Tab');
  keyboard.push(
    await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return null;
      return {
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        label: (el.getAttribute('aria-label') || el.textContent || '')
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 80),
      };
    }),
  );
}

// Profile menu keyboard open/close
await page.getByRole('button', { name: 'Open user profile menu' }).focus();
await page.keyboard.press('Enter');
const menuOpen = await page.getByRole('menuitem', { name: 'Logout' }).isVisible();
await page.keyboard.press('Escape');
const menuClosed = await page.getByRole('menuitem', { name: 'Logout' }).isHidden();

// 200% zoom approximation by halving the CSS viewport
await page.setViewportSize({ width: 836, height: 471 });
await page.reload({ waitUntil: 'networkidle' });
const zoom = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  noOverflow: document.documentElement.scrollWidth <= window.innerWidth + 1,
}));

// Reduced motion
await page.setViewportSize({ width: 1672, height: 941 });
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.reload({ waitUntil: 'networkidle' });
const reducedMotion = await page.evaluate(() => ({
  matches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  runningAnimations: document.getAnimations().filter((a) => a.playState === 'running').length,
}));

function luminance(hex) {
  const rgb = hex
    .replace('#', '')
    .match(/.{2}/g)
    .map((v) => parseInt(v, 16) / 255);
  const [r, g, b] = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return Number(((a + 0.05) / (b + 0.05)).toFixed(2));
}
const contrast = [
  ['sidebar text', '#E8F0F6', '#0E2336'],
  ['sidebar muted', '#9FB0C0', '#0E2336'],
  ['primary text', '#0B1F33', '#FFFFFF'],
  ['muted text', '#64748B', '#FFFFFF'],
  ['teal link text', '#078F8F', '#FFFFFF'],
  ['white on teal', '#FFFFFF', '#078F8F'],
  ['success chip', '#166534', '#DCFCE7'],
  ['warning chip', '#92400E', '#FEF3C7'],
  ['info chip', '#1E40AF', '#DBEAFE'],
  ['purple chip', '#5B21B6', '#EDE9FE'],
].map(([name, fg, bg]) => ({
  name,
  fg,
  bg,
  ratio: ratio(fg, bg),
  aaNormal: ratio(fg, bg) >= 4.5,
  aaLarge: ratio(fg, bg) >= 3,
}));

const result = {
  timestamp: new Date().toISOString(),
  url: `${baseUrl}/dashboard`,
  semantics,
  keyboard,
  profileMenu: { menuOpen, menuClosed },
  zoom200: zoom,
  reducedMotion,
  contrast,
  consoleErrors,
};
writeFileSync(
  'docs/evidence/ui-baseline-v1/accessibility-verification.json',
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result, null, 2));
await browser.close();
