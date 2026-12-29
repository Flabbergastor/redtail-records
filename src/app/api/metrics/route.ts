import { NextResponse } from 'next/server';
import { getServerEnvCapabilities, getServerEnvConfig } from '@/config/env';

const PII_KEYS = new Set(['email', 'phone', 'phonenumber', 'address', 'streetaddress', 'ssn']);

function stripPii(payload: Record<string, unknown>): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (!PII_KEYS.has(key.toLowerCase())) {
      safe[key] = value;
    }
  }
  return safe;
}

export async function GET() {
  const capabilities = getServerEnvCapabilities();
  return NextResponse.json(
    {
      ok: true,
      mode: capabilities.mode,
      analyticsConfigured: capabilities.analytics,
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}

export async function POST(request: Request) {
  const env = getServerEnvConfig();
  let body: Record<string, unknown> = {};
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      body = stripPii(parsed as Record<string, unknown>);
    }
  } catch {
    body = {};
  }

  return NextResponse.json(
    {
      ok: true,
      mode: env.capabilities.hasAnalytics ? 'hybrid' : 'local-fallback',
      accepted: true,
      event: typeof body.event === 'string' ? body.event : 'telemetry_ping',
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
