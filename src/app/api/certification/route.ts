import { NextResponse } from 'next/server';
import { getServerEnvCapabilities } from '@/config/env';

export async function GET() {
  const capabilities = getServerEnvCapabilities();
  const freeSlotsTotal = capabilities.certFreeLimit || 250;

  return NextResponse.json(
    {
      ok: true,
      mode: capabilities.mode,
      freeSlotsTotal,
      freeSlotsRemaining: freeSlotsTotal,
      claimedCount: 0,
      stripeMode: capabilities.stripe ? 'live' : 'placeholder',
    },
    { status: 200 },
  );
}

export async function POST(request: Request) {
  const capabilities = getServerEnvCapabilities();
  let alias = 'Guest Detective';
  let scorePercent = 0;

  try {
    const parsed: unknown = await request.json();
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const rec = parsed as Record<string, unknown>;
      if (typeof rec.alias === 'string' && rec.alias.trim()) {
        alias = rec.alias.trim().slice(0, 32);
      }
      if (typeof rec.scorePercent === 'number' && Number.isFinite(rec.scorePercent)) {
        scorePercent = Math.max(0, Math.min(100, Math.round(rec.scorePercent)));
      }
    }
  } catch {
    // fallback defaults
  }

  return NextResponse.json(
    {
      ok: true,
      mode: capabilities.mode,
      alias,
      scorePercent,
      stripeMode: capabilities.stripe ? 'live' : 'placeholder',
      freeSlotsTotal: capabilities.certFreeLimit || 250,
    },
    { status: 200 },
  );
}
