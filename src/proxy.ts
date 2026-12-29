import { NextRequest, NextResponse } from 'next/server';
import { isPublicRoute } from '@/lib/routeGuard';
import {
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
} from '@/lib/supabaseAuthServer';

const STATIC_EXT_RE =
  /\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|woff|woff2|ttf|txt|xml|json)$/i;
const LEGACY_HOST = 'redtail-record.vercel.app';
const CANONICAL_ORIGIN = 'https://redtail-records.vercel.app';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const rawHost =
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    request.nextUrl.host;
  const host = (rawHost.split(',')[0] ?? '').trim().toLowerCase().replace(/:\d+$/, '');

  if (host === LEGACY_HOST) {
    return NextResponse.redirect(
      new URL(`${pathname}${search}`, CANONICAL_ORIGIN),
      308,
    );
  }

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/_vercel') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/images') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    STATIC_EXT_RE.test(pathname) ||
    isPublicRoute(pathname) ||
    request.headers.has('rsc') ||
    request.headers.has('next-router-prefetch') ||
    request.headers.has('next-router-segment-prefetch') ||
    request.nextUrl.searchParams.has('_rsc')
  ) {
    return NextResponse.next();
  }

  const hasAccess = Boolean(request.cookies.get(SB_ACCESS_COOKIE)?.value);
  const hasRefresh = Boolean(request.cookies.get(SB_REFRESH_COOKIE)?.value);

  if (!hasAccess && !hasRefresh) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    const res = NextResponse.redirect(loginUrl);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
