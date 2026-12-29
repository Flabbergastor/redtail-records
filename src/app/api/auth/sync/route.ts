import { NextRequest, NextResponse } from 'next/server';
import {
  adminUpdateUserMetadata,
  isSupabaseAuthConfigured,
  resolveAuthenticatedSession,
  setAuthCookies,
} from '@/lib/supabaseAuthServer';

export async function POST(req: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Authentication service is not configured.' },
      { status: 503 },
    );
  }

  const resolved = await resolveAuthenticatedSession(req);
  if (!resolved) {
    return NextResponse.json(
      { ok: false, error: 'Not authenticated.' },
      { status: 401 },
    );
  }

  let body: { progress?: unknown; cosmetics?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON payload.' },
      { status: 400 },
    );
  }

  const saved = await adminUpdateUserMetadata(resolved.user, {
    progress: body.progress,
    cosmetics: body.cosmetics,
  });

  if (!saved) {
    return NextResponse.json(
      { ok: false, error: 'Failed to sync progress to cloud.' },
      { status: 502 },
    );
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  if (resolved.refreshed) {
    setAuthCookies(
      req,
      res,
      resolved.refreshed.accessToken,
      resolved.refreshed.refreshToken,
      resolved.refreshed.expiresIn,
    );
  }
  return res;
}
