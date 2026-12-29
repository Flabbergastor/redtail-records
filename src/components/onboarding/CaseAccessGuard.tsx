'use client';

import React from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { MinorSafeGate } from './MinorSafeGate';

export function CaseAccessGuard({ children }: { children: React.ReactNode }) {
  const { isHydrated, isGateConfirmed } = usePlayer();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-8 text-center">
          <p className="font-display text-lg font-bold text-ink-charcoal">
            Checking detective clearance...
          </p>
        </div>
      </div>
    );
  }

  if (!isGateConfirmed) {
    return (
      <section
        aria-label="Minor-safe access clearance required"
        className="mx-auto max-w-2xl px-4 py-10 sm:px-6"
      >
        <MinorSafeGate title="Confirm Age or Permission to Enter Case HQ" />
      </section>
    );
  }

  return <>{children}</>;
}
