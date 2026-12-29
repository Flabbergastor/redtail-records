import { NextRequest, NextResponse } from 'next/server';
import {
  SB_ACCESS_COOKIE,
  adminDeleteUser,
  clearAuthCookies,
  isSupabaseAuthConfigured,
  resolveAuthenticatedSession,
  revokeAccessToken,
} from '@/lib/supabaseAuthServer';

export async function POST(req: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Authentication service is not configured.' },
      { status: 503 },
    );
  }

  const session = await resolveAuthenticatedSession(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: 'You must be signed in to delete your account.' },
      { status: 401 },
    );
  }

  let body: { confirmation?: unknown };
  try {
    body = (await req.json()) as { confirmation?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400 },
    );
  }

  const confirmation =
    typeof body.confirmation === 'string'
      ? body.confirmation.trim().toUpperCase()
      : '';
  if (confirmation !== 'DELETE') {
    return NextResponse.json(
      { ok: false, error: 'Type DELETE to confirm permanent account deletion.' },
      { status: 400 },
    );
  }

  const deleted = await adminDeleteUser(session.user.id);
  if (!deleted.ok) {
    return NextResponse.json(
      { ok: false, error: deleted.error },
      { status: deleted.status },
    );
  }

  const accessToken = req.cookies.get(SB_ACCESS_COOKIE)?.value ?? '';
  if (accessToken) {
    await revokeAccessToken(accessToken);
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearAuthCookies(req, res);
  return res;
}
