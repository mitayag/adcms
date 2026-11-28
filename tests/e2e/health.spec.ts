import { expect, test } from '@playwright/test';

test('web health endpoint reports liveness', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.app).toBe('adcms-web');
  expect(JSON.stringify(body)).not.toContain('DATABASE_URL');
});

const apiBaseUrl = process.env.API_BASE_URL ?? 'http://127.0.0.1:4200';
const webOrigin = process.env.E2E_WEB_ORIGIN ?? 'http://127.0.0.1:3200';

test('API health endpoint reports liveness with restricted CORS', async ({ request }) => {
  const response = await request.get(`${apiBaseUrl}/api/v1/health`, {
    headers: { Origin: webOrigin },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.app).toBe('adcms-api');
  expect(response.headers()['access-control-allow-origin']).toBe(webOrigin);
});

test('API readiness reflects actual configured dependencies', async ({ request }) => {
  const expectReady = process.env.E2E_EXPECT_READY === '1';
  const response = await request.get(`${apiBaseUrl}/api/v1/health/ready`);
  const body = await response.json();

  if (expectReady) {
    expect(response.status()).toBe(200);
    expect(body.ready).toBe(true);
    expect(body.dependencies.database.status).toBe('up');
    expect(body.dependencies.redis.status).toBe('up');
  } else {
    expect(response.status()).toBe(503);
    expect(body.ready).toBe(false);
    expect(body.dependencies.database.status).toBe('not_configured');
  }
});
