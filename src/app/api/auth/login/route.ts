import { NextRequest, NextResponse } from 'next/server';
import {
  extractCloudSnapshots,
  findSupabaseUserByUsername,
  isSupabaseAuthConfigured,
  setAuthCookies,
  signInWithPassword,
  toPublicAuthUser,
} from '@/lib/supabaseAuthServer';

export async function POST(req: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Authentication service is not configured.' },
      { status: 503 },
    );
  }

  let body: { identifier?: unknown; password?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400 },
    );
  }

  const identifier =
    typeof body.identifier === 'string' ? body.identifier.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!identifier) {
    return NextResponse.json(
      { ok: false, field: 'identifier', error: 'Enter your email or username.' },
      { status: 400 },
    );
  }
  if (!password) {
    return NextResponse.json(
      { ok: false, field: 'password', error: 'Enter your password.' },
      { status: 400 },
    );
  }

  let emailToUse = identifier.toLowerCase();
  if (!identifier.includes('@')) {
    const matched = await findSupabaseUserByUsername(identifier);
    if (!matched || !matched.email) {
      return NextResponse.json(
        { ok: false, error: 'Invalid username/email or password.' },
        { status: 401 },
      );
    }
    emailToUse = matched.email.toLowerCase();
  }

  const signedIn = await signInWithPassword({ email: emailToUse, password });
  if (!signedIn.ok) {
    return NextResponse.json(
      { ok: false, error: 'Invalid username/email or password.' },
      { status: 401 },
    );
  }

  const snapshots = extractCloudSnapshots(signedIn.user);
  const res = NextResponse.json(
    {
      ok: true,
      user: toPublicAuthUser(signedIn.user),
      progress: snapshots.progress,
      cosmetics: snapshots.cosmetics,
    },
    { status: 200 },
  );
  setAuthCookies(
    req,
    res,
    signedIn.accessToken,
    signedIn.refreshToken,
    signedIn.expiresIn,
  );
  return res;
}
