'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import React from 'react';
import { LoginGateCard } from '@/components/dashboard/LoginGateCard';
import { useAuth } from '@/components/providers/AuthProvider';
import { isPublicRoute } from '@/lib/routeGuard';

export function AuthRouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const { user, isLoading, accountDeleted, clearAccountDeleted } = useAuth();

  if (isPublicRoute(pathname)) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-8 text-center">
          <p className="font-display text-lg font-bold text-ink-charcoal">
            Checking detective session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (accountDeleted) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div
            role="status"
            className="space-y-4 rounded-2xl border-2 border-semantic-verified bg-surface-paper p-6 text-center shadow-[4px_4px_0_#2E6F40] sm:p-8"
          >
            <CheckCircle2
              className="mx-auto h-10 w-10 text-semantic-verified"
              aria-hidden="true"
            />
            <h1 className="font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl">
              Account Permanently Deleted
            </h1>
            <p className="mx-auto max-w-[56ch] text-sm leading-relaxed text-ink-charcoal/85">
              Your Supabase account, certificate name, email address,
              cloud-synced progress, session cookies, and local browser cache
              have been permanently deleted.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link
                href="/"
                onClick={clearAccountDeleted}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-rust"
              >
                Return to Home Screen
              </Link>
              <Link
                href="/login"
                onClick={clearAccountDeleted}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-ink-charcoal bg-surface-cream px-5 py-2.5 text-sm font-bold text-ink-charcoal hover:bg-ink-charcoal hover:text-surface-paper"
              >
                Create New Account
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return <LoginGateCard redirectTo={pathname} />;
  }

  return <>{children}</>;
}
