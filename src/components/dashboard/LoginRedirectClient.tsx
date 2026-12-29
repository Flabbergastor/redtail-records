'use client';

import { useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { sanitizeNextPath } from '@/lib/routeGuard';
import { LoginGateCard } from './LoginGateCard';

export function LoginRedirectClient() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user && typeof window !== 'undefined') {
      const nextParam = new URLSearchParams(window.location.search).get('next');
      const target = sanitizeNextPath(nextParam);
      if (window.location.pathname === '/login') {
        window.location.assign(target);
      }
    }
  }, [isLoading, user]);

  if (isLoading || user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-8 text-center">
          <p className="font-display text-lg font-bold text-ink-charcoal">
            {user ? 'Signing you in...' : 'Checking detective session...'}
          </p>
        </div>
      </div>
    );
  }

  return <LoginGateCard />;
}
