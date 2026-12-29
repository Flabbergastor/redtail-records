import { NextResponse } from 'next/server';
import { getServerEnvConfig } from '@/config/env';

export async function POST(request: Request) {
  const env = getServerEnvConfig();
  let payload: Record<string, unknown> = {};

  try {
    const parsed: unknown = await request.json();
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      payload = parsed as Record<string, unknown>;
    }
  } catch {
    payload = {};
  }

  return NextResponse.json(
    {
      ok: true,
      mode: env.capabilities.hasBackendApi || env.capabilities.hasDatabase ? 'hybrid' : 'local-fallback',
      recorded: true,
      receivedKeys: Object.keys(payload).filter(
        (k) => !['email', 'phone', 'address', 'ssn'].includes(k.toLowerCase()),
      ),
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
