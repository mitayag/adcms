import { expect, test } from '@playwright/test';

test('web health endpoint reports liveness', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.app).toBe('adcms-web');
  expect(JSON.stringify(body)).not.toContain('DATABASE_URL');
});

test('API health endpoint reports liveness with restricted CORS', async ({ request }) => {
  const response = await request.get('http://127.0.0.1:4000/api/v1/health', {
    headers: { Origin: 'http://127.0.0.1:3000' },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.app).toBe('adcms-api');
  expect(response.headers()['access-control-allow-origin']).toBe('http://127.0.0.1:3000');
});

test('API readiness does not claim unconfigured dependencies are ready', async ({ request }) => {
  const response = await request.get('http://127.0.0.1:4000/api/v1/health/ready');
  expect(response.status()).toBe(503);
  const body = await response.json();
  expect(body.ready).toBe(false);
  expect(body.dependencies.database.status).toBe('not_configured');
});
