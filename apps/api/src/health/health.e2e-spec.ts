import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { loadServerConfig } from '@adcms/config/server';
import { createApp } from '../bootstrap/create-app';

const config = loadServerConfig({
  NODE_ENV: 'test',
  CORS_ORIGINS: 'http://localhost:3000',
  APP_VERSION: '0.1.0',
});

describe('ADCMS API health and error foundation', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp(config);
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports liveness at GET /api/v1/health without leaking secrets', async () => {
    process.env.ADCMS_TEST_SECRET = 'must-not-appear-in-response';
    const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

    expect(response.body.status).toBe('ok');
    expect(response.body.app).toBe('adcms-api');
    expect(response.body.version).toBe('0.1.0');
    expect(response.headers['x-request-id']).toBeTruthy();
    expect(JSON.stringify(response.body)).not.toContain('must-not-appear-in-response');
    expect(JSON.stringify(response.body)).not.toContain('ADCMS_TEST_SECRET');
  });

  it('does not claim readiness when dependencies are not configured', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health/ready').expect(503);

    expect(response.body.ready).toBe(false);
    expect(response.body.status).toBe('degraded');
    expect(response.body.dependencies.database.status).toBe('not_configured');
    expect(response.body.dependencies.redis.status).toBe('not_configured');
  });

  it('returns the documented error envelope for unknown routes', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/does-not-exist').expect(404);

    expect(response.body.error.code).toBe('NOT_FOUND');
    expect(response.body.error.message).not.toContain('Cannot GET');
    expect(response.body.error.requestId).toBeTruthy();
  });

  it('allows configured CORS origins only', async () => {
    const allowed = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('Origin', 'http://localhost:3000')
      .expect(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');

    const denied = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('Origin', 'http://malicious.example')
      .expect(200);
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('honours a safe client request id and replaces an unsafe one', async () => {
    const safe = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('x-request-id', 'req-12345678')
      .expect(200);
    expect(safe.headers['x-request-id']).toBe('req-12345678');

    const unsafe = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('x-request-id', 'bad id with spaces and a very long value that is rejected')
      .expect(200);
    expect(unsafe.headers['x-request-id']).not.toContain(' ');
    expect(unsafe.headers['x-request-id']).toBeTruthy();
  });

  it('publishes an OpenAPI document foundation', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/docs-json').expect(200);
    expect(String(response.body.openapi)).toMatch(/^3\./);
    expect(response.body.info.title).toContain('Alejandrino');
  });
});
