import { NextRequest, NextResponse } from 'next/server';
import {
  clearAuthCookies,
  extractCloudSnapshots,
  isSupabaseAuthConfigured,
  resolveAuthenticatedSession,
  setAuthCookies,
  toPublicAuthUser,
} from '@/lib/supabaseAuthServer';

export async function GET(req: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: true, authenticated: false, user: null, configured: false },
      { status: 200 },
    );
  }

  const resolved = await resolveAuthenticatedSession(req);
  if (!resolved) {
    const res = NextResponse.json(
      { ok: true, authenticated: false, user: null, configured: true },
      { status: 200 },
    );
    clearAuthCookies(req, res);
    return res;
  }

  const snapshots = extractCloudSnapshots(resolved.user);
  const res = NextResponse.json(
    {
      ok: true,
      authenticated: true,
      configured: true,
      user: toPublicAuthUser(resolved.user),
      progress: snapshots.progress,
      cosmetics: snapshots.cosmetics,
    },
    { status: 200 },
  );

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
