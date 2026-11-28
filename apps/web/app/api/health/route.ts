import { NextResponse } from 'next/server';
import { APP_VERSION, type LivenessPayload } from '@adcms/shared';

export const dynamic = 'force-dynamic';

/**
 * Web liveness endpoint. Reports only non-sensitive process metadata; it never
 * exposes environment variables, secrets or infrastructure details.
 */
export async function GET() {
  const payload: LivenessPayload = {
    status: 'ok',
    app: 'adcms-web',
    version: APP_VERSION,
    environment: process.env.NODE_ENV ?? 'unknown',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
