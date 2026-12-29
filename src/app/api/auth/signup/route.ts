import { NextRequest, NextResponse } from 'next/server';
import {
  adminCreateConfirmedUser,
  extractCloudSnapshots,
  findSupabaseUserByUsername,
  isSupabaseAuthConfigured,
  setAuthCookies,
  signInWithPassword,
  toPublicAuthUser,
} from '@/lib/supabaseAuthServer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9 _-]+$/;

export async function POST(req: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Authentication service is not configured.' },
      { status: 503 },
    );
  }

  let body: {
    fullName?: unknown;
    username?: unknown;
    email?: unknown;
    password?: unknown;
    ageConfirmed?: unknown;
    progress?: unknown;
    cosmetics?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400 },
    );
  }

  const rawFullName =
    typeof body.fullName === 'string'
      ? body.fullName.trim().replace(/\s+/g, ' ')
      : '';
  const rawUsername =
    typeof body.username === 'string'
      ? body.username.trim().replace(/\s+/g, ' ')
      : '';
  const rawEmail =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const ageConfirmed = body.ageConfirmed === true;

  if (rawFullName.length < 2 || rawFullName.length > 60) {
    return NextResponse.json(
      {
        ok: false,
        field: 'fullName',
        error:
          'Please enter your full name (2-60 characters) so it prints accurately on your Official Certificate.',
      },
      { status: 400 },
    );
  }

  if (rawUsername.length < 3 || rawUsername.length > 24 || !USERNAME_RE.test(rawUsername)) {
    return NextResponse.json(
      {
        ok: false,
        field: 'username',
        error:
          'Username must be 3-24 characters using letters, numbers, spaces, hyphens, or underscores.',
      },
      { status: 400 },
    );
  }

  if (!EMAIL_RE.test(rawEmail)) {
    return NextResponse.json(
      {
        ok: false,
        field: 'email',
        error: 'Please enter a valid email address.',
      },
      { status: 400 },
    );
  }

  if (password.length < 6 || password.length > 72) {
    return NextResponse.json(
      {
        ok: false,
        field: 'password',
        error: 'Password must be at least 6 characters.',
      },
      { status: 400 },
    );
  }

  if (!ageConfirmed) {
    return NextResponse.json(
      {
        ok: false,
        field: 'ageConfirmed',
        error: 'You must confirm that you are at least 13 years old to create an account.',
      },
      { status: 400 },
    );
  }

  const existingByUsername = await findSupabaseUserByUsername(rawUsername);
  if (existingByUsername) {
    return NextResponse.json(
      {
        ok: false,
        field: 'username',
        error: 'That username is already taken. Choose another or Sign In.',
      },
      { status: 409 },
    );
  }

  const created = await adminCreateConfirmedUser({
    email: rawEmail,
    password,
    username: rawUsername,
    fullName: rawFullName,
    progress: body.progress,
    cosmetics: body.cosmetics,
  });
  if (!created.ok) {
    return NextResponse.json(
      { ok: false, field: 'email', error: created.error },
      { status: created.status },
    );
  }

  const signedIn = await signInWithPassword({ email: rawEmail, password });
  if (!signedIn.ok) {
    return NextResponse.json(
      { ok: false, error: signedIn.error },
      { status: signedIn.status },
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
    { status: 201 },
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
