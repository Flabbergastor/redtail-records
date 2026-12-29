import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { GameHomeHub } from '@/components/landing/GameHomeHub';
import { LEGAL_DISCLAIMERS } from '@/config/brand';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-9">
      <GameHomeHub />

      {/* Quiet Single-Row Educational & Fictional Notice */}
      <section
        aria-label="Educational and fictional data disclaimers"
        className="flex flex-col gap-3 border-t border-ink-charcoal/20 pt-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-charcoal/85">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-rust"
            aria-hidden="true"
          />
          <p>
            <strong>Educational Simulation:</strong>{' '}
            {LEGAL_DISCLAIMERS.fictionalDataNotice}{' '}
            {LEGAL_DISCLAIMERS.coincidentalNameNotice} Account login stores only
            your email, username, and certificate name; no phone number, street
            address, or real banking data is collected.
          </p>
        </div>
        <Link
          href="/legal"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-ink-charcoal/40 bg-surface-paper px-4 py-2 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
        >
          Privacy &amp; Legal
        </Link>
      </section>
    </div>
  );
}
