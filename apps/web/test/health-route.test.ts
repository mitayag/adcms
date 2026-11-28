// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { GET } from '../app/api/health/route';

describe('GET /api/health', () => {
  it('reports liveness without exposing secrets or environment values', async () => {
    process.env.API_SECRET = 'do-not-leak-this-value';
    const response = await GET();
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(body.status).toBe('ok');
    expect(body.app).toBe('adcms-web');
    expect(body.version).toBe('0.1.0');
    expect(typeof body.timestamp).toBe('string');
    expect(JSON.stringify(body)).not.toContain('do-not-leak-this-value');
    expect(JSON.stringify(body)).not.toContain('API_SECRET');
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
