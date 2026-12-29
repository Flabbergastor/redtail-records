import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  LEGAL_DISCLAIMERS,
} from '@/config/brand';

export function Footer() {
  return (
    <footer className="mt-auto border-t-4 border-brand-primary bg-ink-charcoal text-surface-cream">
      <div className="mx-auto max-w-7xl px-4 pb-[calc(env(safe-area-inset-bottom,0px)+96px)] pt-6 sm:px-6 lg:pb-6">
        <div className="flex flex-col justify-between gap-4 border-b border-surface-slate pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg font-extrabold tracking-tight text-surface-cream">
              {BRAND_NAME}
            </p>
            <p className="text-xs text-brand-coral">{BRAND_TAGLINE}</p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium sm:text-sm"
          >
            <Link href="/dashboard" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Dashboard
            </Link>
            <Link href="/cases" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Cases
            </Link>
            <Link href="/guide" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Full Guide
            </Link>
            <Link href="/learn" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Learning Hub
            </Link>
            <Link href="/metrics" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Metrics
            </Link>
            <Link href="/certification" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Certification
            </Link>
            <Link href="/legal" className="inline-flex min-h-[44px] items-center hover:text-brand-coral">
              Privacy &amp; Legal
            </Link>
          </nav>
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-surface-cream/85">
          <ShieldAlert
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-coral"
            aria-hidden="true"
          />
          <span>
            <strong>Educational Simulation:</strong>{' '}
            {LEGAL_DISCLAIMERS.fictionalDataNotice}{' '}
            {LEGAL_DISCLAIMERS.coincidentalNameNotice} Account login stores only
            your email, username, and certificate name; no phone number, street
            address, or real banking data is collected.
          </span>
        </p>
      </div>
    </footer>
  );
}
