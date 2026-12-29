import { NextRequest, NextResponse } from 'next/server';
import {
  adminUpdateUserAccount,
  findSupabaseUserByUsername,
  isSupabaseAuthConfigured,
  resolveAuthenticatedSession,
  setAuthCookies,
  signInWithPassword,
  toPublicAuthUser,
} from '@/lib/supabaseAuthServer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9 _-]+$/;

export async function PATCH(req: NextRequest) {
  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Authentication service is not configured.' },
      { status: 503 },
    );
  }

  const session = await resolveAuthenticatedSession(req);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: 'You must be signed in to update your account.' },
      { status: 401 },
    );
  }

  let body: {
    action?: unknown;
    fullName?: unknown;
    username?: unknown;
    email?: unknown;
    currentPassword?: unknown;
    newPassword?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400 },
    );
  }

  const applyRefreshedCookies = (res: NextResponse) => {
    if (session.refreshed) {
      setAuthCookies(
        req,
        res,
        session.refreshed.accessToken,
        session.refreshed.refreshToken,
        session.refreshed.expiresIn,
      );
    }
    return res;
  };

  if (body.action === 'profile') {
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

    if (rawFullName.length < 2 || rawFullName.length > 60) {
      return NextResponse.json(
        {
          ok: false,
          field: 'fullName',
          error:
            'Full name must be 2-60 characters so it prints accurately on your Official Certificate.',
        },
        { status: 400 },
      );
    }

    if (
      rawUsername.length < 3 ||
      rawUsername.length > 24 ||
      !USERNAME_RE.test(rawUsername)
    ) {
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

    const existingByUsername = await findSupabaseUserByUsername(rawUsername);
    if (existingByUsername && existingByUsername.id !== session.user.id) {
      return NextResponse.json(
        {
          ok: false,
          field: 'username',
          error: 'That username is already taken. Choose another.',
        },
        { status: 409 },
      );
    }

    const existingMeta = session.user.user_metadata ?? {};
    const nextMeta: Record<string, unknown> = {
      ...existingMeta,
      username: rawUsername,
      username_lower: rawUsername.toLowerCase(),
      full_name: rawFullName,
    };

    const updated = await adminUpdateUserAccount(session.user.id, {
      email: rawEmail,
      email_confirm: true,
      user_metadata: nextMeta,
    });
    if (!updated.ok) {
      return NextResponse.json(
        { ok: false, field: 'email', error: updated.error },
        { status: updated.status },
      );
    }

    const res = NextResponse.json(
      { ok: true, user: toPublicAuthUser(updated.user) },
      { status: 200 },
    );
    return applyRefreshedCookies(res);
  }

  if (body.action === 'password') {
    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword =
      typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword) {
      return NextResponse.json(
        {
          ok: false,
          field: 'currentPassword',
          error: 'Enter your current password.',
        },
        { status: 400 },
      );
    }

    if (newPassword.length < 6 || newPassword.length > 72) {
      return NextResponse.json(
        {
          ok: false,
          field: 'newPassword',
          error: 'New password must be 6-72 characters.',
        },
        { status: 400 },
      );
    }

    const currentEmail = session.user.email ?? '';
    const verified = await signInWithPassword({
      email: currentEmail,
      password: currentPassword,
    });
    if (!verified.ok) {
      return NextResponse.json(
        {
          ok: false,
          field: 'currentPassword',
          error: 'Current password is incorrect.',
        },
        { status: 400 },
      );
    }

    const updated = await adminUpdateUserAccount(session.user.id, {
      password: newPassword,
    });
    if (!updated.ok) {
      return NextResponse.json(
        { ok: false, field: 'newPassword', error: updated.error },
        { status: updated.status },
      );
    }

    const reauthed = await signInWithPassword({
      email: currentEmail,
      password: newPassword,
    });
    if (!reauthed.ok) {
      return NextResponse.json(
        { ok: true, user: toPublicAuthUser(updated.user) },
        { status: 200 },
      );
    }

    const res = NextResponse.json(
      { ok: true, user: toPublicAuthUser(reauthed.user) },
      { status: 200 },
    );
    setAuthCookies(
      req,
      res,
      reauthed.accessToken,
      reauthed.refreshToken,
      reauthed.expiresIn,
    );
    return res;
  }

  if (body.action === 'clear_progress') {
    const existingMeta = session.user.user_metadata ?? {};
    const nextMeta: Record<string, unknown> = {
      ...existingMeta,
      redtail_progress: null,
      redtail_cosmetics: null,
    };

    const updated = await adminUpdateUserAccount(session.user.id, {
      user_metadata: nextMeta,
    });
    if (!updated.ok) {
      return NextResponse.json(
        { ok: false, error: updated.error },
        { status: updated.status },
      );
    }

    const res = NextResponse.json({ ok: true }, { status: 200 });
    return applyRefreshedCookies(res);
  }

  return NextResponse.json(
    { ok: false, error: 'Unsupported account action.' },
    { status: 400 },
  );
}
