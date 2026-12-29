import type { NextRequest, NextResponse } from 'next/server';
import { isPlaceholderValue } from '@/config/env';

export const SB_ACCESS_COOKIE = 'redtail_sb_access';
export const SB_REFRESH_COOKIE = 'redtail_sb_refresh';

export interface SupabaseAuthUserRaw {
  id: string;
  email?: string;
  created_at?: string;
  email_confirmed_at?: string | null;
  user_metadata?: Record<string, unknown>;
}

export interface SupabaseTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: SupabaseAuthUserRaw;
  error?: string;
  error_description?: string;
  msg?: string;
}

export interface PublicAuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export function normalizeSupabaseBaseUrl(raw?: string | null): string | null {
  if (!raw || isPlaceholderValue(raw)) return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  const withoutRest = trimmed.replace(/\/rest\/v1$/i, '').replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(withoutRest)) return null;
  return withoutRest;
}

export function getSupabaseServerConfig(): {
  baseUrl: string;
  publishableKey: string;
  secretKey: string;
} | null {
  const baseUrl = normalizeSupabaseBaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim() ?? '';

  if (
    !baseUrl ||
    isPlaceholderValue(publishableKey) ||
    isPlaceholderValue(secretKey)
  ) {
    return null;
  }

  return { baseUrl, publishableKey, secretKey };
}

export function isSupabaseAuthConfigured(): boolean {
  return getSupabaseServerConfig() !== null;
}

export function toPublicAuthUser(raw: SupabaseAuthUserRaw): PublicAuthUser {
  const meta = raw.user_metadata ?? {};
  const fallbackName =
    typeof raw.email === 'string' && raw.email.includes('@')
      ? raw.email.split('@')[0]!
      : 'Detective';
  const username =
    typeof meta.username === 'string' && meta.username.trim().length > 0
      ? meta.username.trim()
      : fallbackName;
  const fullName =
    typeof meta.full_name === 'string' && meta.full_name.trim().length > 0
      ? meta.full_name.trim()
      : username;

  return {
    id: raw.id,
    username,
    fullName,
    email: typeof raw.email === 'string' ? raw.email : '',
    createdAt: typeof raw.created_at === 'string' ? raw.created_at : '',
  };
}

export function extractCloudSnapshots(raw: SupabaseAuthUserRaw): {
  progress: unknown | null;
  cosmetics: unknown | null;
} {
  const meta = raw.user_metadata ?? {};
  return {
    progress:
      meta.redtail_progress && typeof meta.redtail_progress === 'object'
        ? meta.redtail_progress
        : null,
    cosmetics:
      meta.redtail_cosmetics && typeof meta.redtail_cosmetics === 'object'
        ? meta.redtail_cosmetics
        : null,
  };
}

function isSecureCookieRequest(req: NextRequest): boolean {
  const proto = req.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0]?.trim() === 'https';
  return req.url.startsWith('https://');
}

export function setAuthCookies(
  req: NextRequest,
  res: NextResponse,
  accessToken: string,
  refreshToken: string,
  expiresInSec = 3600,
): void {
  const secure = isSecureCookieRequest(req);
  res.cookies.set(SB_ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: Math.max(300, expiresInSec),
  });
  res.cookies.set(SB_REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export function clearAuthCookies(req: NextRequest, res: NextResponse): void {
  const secure = isSecureCookieRequest(req);
  res.cookies.set(SB_ACCESS_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 0,
  });
  res.cookies.set(SB_REFRESH_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 0,
  });
}

export async function findSupabaseUserByUsername(
  username: string,
): Promise<SupabaseAuthUserRaw | null> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return null;
  const target = username.trim().toLowerCase();
  if (!target) return null;

  const res = await fetch(
    `${cfg.baseUrl}/auth/v1/admin/users?page=1&per_page=1000`,
    {
      method: 'GET',
      headers: {
        apikey: cfg.secretKey,
        Authorization: `Bearer ${cfg.secretKey}`,
      },
      cache: 'no-store',
    },
  );
  if (!res.ok) return null;

  const data = (await res.json()) as { users?: SupabaseAuthUserRaw[] };
  const users = Array.isArray(data.users) ? data.users : [];
  return (
    users.find((u) => {
      const meta = u.user_metadata ?? {};
      const lower =
        typeof meta.username_lower === 'string'
          ? meta.username_lower
          : typeof meta.username === 'string'
            ? meta.username.toLowerCase()
            : '';
      return lower === target;
    }) ?? null
  );
}

export async function adminCreateConfirmedUser(input: {
  email: string;
  password: string;
  username: string;
  fullName: string;
  progress?: unknown;
  cosmetics?: unknown;
}): Promise<
  | { ok: true; user: SupabaseAuthUserRaw }
  | { ok: false; status: number; error: string }
> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) {
    return { ok: false, status: 503, error: 'Supabase Auth is not configured.' };
  }

  const res = await fetch(`${cfg.baseUrl}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: cfg.secretKey,
      Authorization: `Bearer ${cfg.secretKey}`,
    },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        username: input.username,
        username_lower: input.username.toLowerCase(),
        full_name: input.fullName,
        redtail_progress: input.progress ?? null,
        redtail_cosmetics: input.cosmetics ?? null,
      },
    }),
    cache: 'no-store',
  });

  const payload = (await res.json().catch(() => ({}))) as {
    id?: string;
    msg?: string;
    message?: string;
    error_description?: string;
  } & SupabaseAuthUserRaw;

  if (!res.ok || !payload.id) {
    const rawMsg =
      payload.msg ??
      payload.message ??
      payload.error_description ??
      'Could not create account.';
    const friendly = rawMsg.toLowerCase().includes('already')
      ? 'An account with this email already exists. Try Sign In instead.'
      : rawMsg;
    return { ok: false, status: res.status || 400, error: friendly };
  }

  return { ok: true, user: payload };
}

export async function signInWithPassword(input: {
  email: string;
  password: string;
}): Promise<
  | {
      ok: true;
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
      user: SupabaseAuthUserRaw;
    }
  | { ok: false; status: number; error: string }
> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) {
    return { ok: false, status: 503, error: 'Supabase Auth is not configured.' };
  }

  const res = await fetch(`${cfg.baseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: cfg.publishableKey,
    },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
    }),
    cache: 'no-store',
  });

  const payload = (await res.json().catch(() => ({}))) as SupabaseTokenResponse;
  if (!res.ok || !payload.access_token || !payload.refresh_token || !payload.user) {
    return {
      ok: false,
      status: 401,
      error:
        payload.error_description ??
        payload.msg ??
        'Invalid email/username or password.',
    };
  }

  return {
    ok: true,
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    expiresIn: payload.expires_in ?? 3600,
    user: payload.user,
  };
}

export async function getUserByAccessToken(
  accessToken: string,
): Promise<SupabaseAuthUserRaw | null> {
  const cfg = getSupabaseServerConfig();
  if (!cfg || !accessToken) return null;

  const res = await fetch(`${cfg.baseUrl}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: cfg.publishableKey,
      Authorization: `Bearer ${accessToken}`,
    },
    cache: 'no-store',
  });
  if (!res.ok) return null;

  const user = (await res.json().catch(() => null)) as SupabaseAuthUserRaw | null;
  return user && typeof user.id === 'string' ? user : null;
}

export async function refreshAccessToken(refreshToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: SupabaseAuthUserRaw;
} | null> {
  const cfg = getSupabaseServerConfig();
  if (!cfg || !refreshToken) return null;

  const res = await fetch(
    `${cfg.baseUrl}/auth/v1/token?grant_type=refresh_token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.publishableKey,
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    },
  );
  if (!res.ok) return null;

  const payload = (await res.json().catch(() => null)) as SupabaseTokenResponse | null;
  if (
    !payload ||
    !payload.access_token ||
    !payload.refresh_token ||
    !payload.user
  ) {
    return null;
  }

  return {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token,
    expiresIn: payload.expires_in ?? 3600,
    user: payload.user,
  };
}

export async function resolveAuthenticatedSession(req: NextRequest): Promise<{
  user: SupabaseAuthUserRaw;
  refreshed?: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
} | null> {
  const accessToken = req.cookies.get(SB_ACCESS_COOKIE)?.value ?? '';
  const refreshToken = req.cookies.get(SB_REFRESH_COOKIE)?.value ?? '';

  if (accessToken) {
    const user = await getUserByAccessToken(accessToken);
    if (user) return { user };
  }

  if (refreshToken) {
    const refreshed = await refreshAccessToken(refreshToken);
    if (refreshed) {
      return {
        user: refreshed.user,
        refreshed: {
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
          expiresIn: refreshed.expiresIn,
        },
      };
    }
  }

  return null;
}

export async function adminUpdateUserMetadata(
  user: SupabaseAuthUserRaw,
  updates: { progress?: unknown; cosmetics?: unknown },
): Promise<boolean> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) return false;

  const existingMeta = user.user_metadata ?? {};
  const nextMeta: Record<string, unknown> = { ...existingMeta };
  if (updates.progress !== undefined) {
    nextMeta.redtail_progress = updates.progress;
  }
  if (updates.cosmetics !== undefined) {
    nextMeta.redtail_cosmetics = updates.cosmetics;
  }

  const res = await fetch(`${cfg.baseUrl}/auth/v1/admin/users/${user.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      apikey: cfg.secretKey,
      Authorization: `Bearer ${cfg.secretKey}`,
    },
    body: JSON.stringify({ user_metadata: nextMeta }),
    cache: 'no-store',
  });

  return res.ok;
}

export async function adminUpdateUserAccount(
  userId: string,
  updates: {
    email?: string;
    password?: string;
    email_confirm?: boolean;
    user_metadata?: Record<string, unknown>;
  },
): Promise<
  | { ok: true; user: SupabaseAuthUserRaw }
  | { ok: false; status: number; error: string }
> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) {
    return {
      ok: false,
      status: 503,
      error: 'Authentication service is not configured.',
    };
  }

  const res = await fetch(
    `${cfg.baseUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.secretKey,
        Authorization: `Bearer ${cfg.secretKey}`,
      },
      body: JSON.stringify(updates),
      cache: 'no-store',
    },
  );

  const payload = (await res.json().catch(() => ({}))) as {
    msg?: string;
    message?: string;
    error_description?: string;
  } & SupabaseAuthUserRaw;

  if (!res.ok || !payload.id) {
    const rawMsg =
      payload.msg ??
      payload.message ??
      payload.error_description ??
      'Could not update account.';
    const friendly = rawMsg.toLowerCase().includes('already')
      ? 'An account with this email already exists.'
      : rawMsg;
    return { ok: false, status: res.status || 400, error: friendly };
  }

  return { ok: true, user: payload };
}

export async function adminDeleteUser(
  userId: string,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const cfg = getSupabaseServerConfig();
  if (!cfg) {
    return {
      ok: false,
      status: 503,
      error: 'Authentication service is not configured.',
    };
  }

  const res = await fetch(
    `${cfg.baseUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`,
    {
      method: 'DELETE',
      headers: {
        apikey: cfg.secretKey,
        Authorization: `Bearer ${cfg.secretKey}`,
      },
      cache: 'no-store',
    },
  );

  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as {
      msg?: string;
      message?: string;
      error_description?: string;
    };
    const error =
      payload.msg ??
      payload.message ??
      payload.error_description ??
      'Could not delete account.';
    return { ok: false, status: res.status || 500, error };
  }

  return { ok: true };
}

export async function revokeAccessToken(accessToken: string): Promise<void> {
  const cfg = getSupabaseServerConfig();
  if (!cfg || !accessToken) return;
  try {
    await fetch(`${cfg.baseUrl}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: cfg.publishableKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });
  } catch {
    // Best-effort revoke
  }
}
