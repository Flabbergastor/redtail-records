import { NextRequest, NextResponse } from 'next/server';
import {
  SB_ACCESS_COOKIE,
  clearAuthCookies,
  revokeAccessToken,
} from '@/lib/supabaseAuthServer';

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get(SB_ACCESS_COOKIE)?.value ?? '';
  if (accessToken) {
    await revokeAccessToken(accessToken);
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearAuthCookies(req, res);
  return res;
}
