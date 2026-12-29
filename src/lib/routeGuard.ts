const PUBLIC_ROUTES = new Set(['/', '/login', '/legal']);

export function isPublicRoute(pathname: string): boolean {
  if (!pathname) return false;
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PUBLIC_ROUTES.has(clean);
}

export function sanitizeNextPath(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '/dashboard';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return '/dashboard';
  }
  if (trimmed === '/login' || trimmed.startsWith('/login?')) {
    return '/dashboard';
  }
  return trimmed;
}
