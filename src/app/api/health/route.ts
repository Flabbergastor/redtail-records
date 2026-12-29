import { NextResponse } from 'next/server';
import { getServerEnvCapabilities } from '@/config/env';

export async function GET() {
  const capabilities = getServerEnvCapabilities();

  return NextResponse.json(
    {
      ok: true,
      status: 'healthy',
      service: 'redtail-records',
      mode: capabilities.mode,
      capabilities: {
        database: capabilities.database,
        analytics: capabilities.analytics,
        stripe: capabilities.stripe,
        aiTutor: capabilities.aiTutor,
        certFreeLimit: capabilities.certFreeLimit,
      },
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
