import { NextResponse } from 'next/server';
import { getServerEnvCapabilities } from '@/config/env';

export async function POST(request: Request) {
  const capabilities = getServerEnvCapabilities();
  let alias = 'Guest Detective';

  try {
    const parsed: unknown = await request.json();
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const rec = parsed as Record<string, unknown>;
      if (typeof rec.alias === 'string' && rec.alias.trim()) {
        alias = rec.alias.trim().slice(0, 32);
      }
    }
  } catch {
    // ignore malformed json
  }

  return NextResponse.json(
    {
      ok: true,
      mode: capabilities.stripe ? 'hybrid' : 'local-fallback',
      stripeMode: capabilities.stripe ? 'live' : 'placeholder',
      sessionId: `cs_placeholder_${Date.now()}`,
      alias,
      amountCents: 1900,
      currency: 'usd',
      message: capabilities.stripe
        ? 'Stripe checkout configured.'
        : 'Stripe keys are placeholders; simulated local checkout completed cleanly.',
    },
    { status: 200 },
  );
}
