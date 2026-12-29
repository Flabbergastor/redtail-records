import type { Metadata } from 'next';
import Image from 'next/image';
import { Cookie, Lock, Scale, ShieldAlert, Trash2 } from 'lucide-react';
import { DeleteAccountSection } from '@/components/legal/DeleteAccountSection';
import { ResetProgressButton } from '@/components/legal/ResetProgressButton';
import {
  AGE_CONFIRMATION_STATEMENT,
  BRAND_NAME,
  LEGAL_DISCLAIMERS,
  LOGO_ALT,
  LOGO_PATH,
} from '@/config/brand';

export const metadata: Metadata = {
  title: 'Privacy & Legal Disclaimers',
};

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col items-start gap-5 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[5px_5px_0_#282D2C] sm:flex-row sm:items-center">
        <div className="preserve-paper h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-ink-charcoal bg-white p-1.5">
          <Image
            src={LOGO_PATH}
            alt={LOGO_ALT}
            width={96}
            height={96}
            className="h-full w-full rounded-xl object-contain"
          />
        </div>
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink-charcoal sm:text-4xl">
            Privacy, Safety &amp; Legal Disclaimers
          </h1>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-ink-charcoal sm:text-base">
            How {BRAND_NAME} handles student accounts, cloud sync, browser
            storage, age restrictions, and 100% fictional investigation files.
          </p>
        </div>
      </header>

      <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[4px_4px_0_#282D2C]">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-ink-charcoal">
          <Scale className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <span>1. Educational Purpose Notice</span>
        </h2>
        <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-ink-charcoal sm:text-base">
          {LEGAL_DISCLAIMERS.educationalNotice}
        </p>
      </section>

      <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[4px_4px_0_#282D2C]">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-ink-charcoal">
          <ShieldAlert className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <span>2. 100% Fictional Data &amp; Coincidental Names Policy</span>
        </h2>
        <div className="mt-3 max-w-[70ch] space-y-3 text-sm leading-relaxed text-ink-charcoal sm:text-base">
          <p>{LEGAL_DISCLAIMERS.fictionalDataNotice}</p>
          <p>{LEGAL_DISCLAIMERS.coincidentalNameNotice}</p>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[4px_4px_0_#282D2C]">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-ink-charcoal">
          <Lock className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <span>3. Account Data, Privacy &amp; Age Policy (13+)</span>
        </h2>
        <div className="mt-3 max-w-[70ch] space-y-4 text-sm leading-relaxed text-ink-charcoal sm:text-base">
          <p>{LEGAL_DISCLAIMERS.accountPrivacyNotice}</p>

          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              What we collect
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Full name (used only to print on your Official Certificate),
                username, and email address.
              </li>
              <li>
                Password (managed and hashed by Supabase Auth; {BRAND_NAME} never
                stores plaintext passwords).
              </li>
              <li>
                Cloud-synced game progress, XP, solved cases, and Detective
                Locker cosmetics saved in Supabase{' '}
                <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                  user_metadata
                </code>
                .
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              What we never collect
            </h3>
            <p className="mt-1">
              We do not ask for or store phone numbers, street addresses,
              government IDs, or real bank and card numbers.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              Where sign-in is required
            </h3>
            <p className="mt-1">
              The home screen (
              <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                /
              </code>
              ), sign-in page (
              <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                /login
              </code>
              ), and this policy page (
              <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                /legal
              </code>
              ) are public. All other sections (Dashboard, Case HQ, Story Mode,
              Arena, Learning Hub, Guide, Metrics, and Certification) require an
              active account.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              Age 13+ restriction (COPPA)
            </h3>
            <p className="mt-1">
              Independent accounts are restricted to users aged 13 and older.
              During signup, every user must confirm:{' '}
              <strong>&ldquo;{AGE_CONFIRMATION_STATEMENT}&rdquo;</strong>
            </p>
            <p className="mt-2">
              Students under 13 should not register a personal email address on
              their own and may only participate through an educator- or
              parent-administered classroom setup.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[4px_4px_0_#282D2C]">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-ink-charcoal">
          <Cookie className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <span>4. Cookies, Local Storage &amp; Third-Party Processors</span>
        </h2>
        <div className="mt-3 max-w-[70ch] space-y-4 text-sm leading-relaxed text-ink-charcoal sm:text-base">
          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              HTTP-only authentication cookies
            </h3>
            <p className="mt-1">
              Signing in sets two HTTP-only session cookies so protected routes
              can verify your session:{' '}
              <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                redtail_sb_access
              </code>{' '}
              and{' '}
              <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                redtail_sb_refresh
              </code>{' '}
              (persists up to 30 days until you sign out or delete your
              account).
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              Browser local storage keys
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                  redtail_records_state_v1
                </code>
                : cached case scores, XP, and player progress.
              </li>
              <li>
                <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                  redtail_cosmetics_v1
                </code>
                : Detective Locker frames, gear, and titles.
              </li>
              <li>
                <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                  redtail_case_drafts_v1
                </code>
                : in-progress investigation drafts on this device.
              </li>
              <li>
                <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                  redtail_theme_v1
                </code>
                : your light or dark display preference.
              </li>
              <li>
                <code className="rounded bg-surface-cream px-1.5 py-0.5 font-mono text-xs">
                  redtail_tutorial_v1
                </code>
                : your first-visit tutorial step progress and whether you completed or skipped it.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-bold text-ink-charcoal">
              Third-party service providers
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Supabase:</strong> authentication and cloud storage of
                your profile and progress metadata.
              </li>
              <li>
                <strong>Vercel:</strong> web hosting, serverless API routes,
                content delivery, and cookie-free Vercel Web Analytics for
                aggregate page-view counts.
              </li>
              <li>
                <strong>Cloudflare Web Analytics:</strong> cookie-free aggregate
                page-view and performance analytics.
              </li>
              <li>
                <strong>Stripe:</strong> payment processing only if paid
                certification checkout is enabled later. Paid checkout currently
                runs in simulated local placeholder mode for free founder slots,
                so no real payment data is collected.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[4px_4px_0_#282D2C]">
        <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-ink-charcoal">
          <Trash2 className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <span>5. Data Controls: Reset Local Cache or Delete Account</span>
        </h2>

        <div className="space-y-3 border-b border-ink-charcoal/15 pb-6">
          <h3 className="font-display text-lg font-bold text-ink-charcoal">
            Reset Local Browser Cache
          </h3>
          <p className="max-w-[70ch] text-sm leading-relaxed text-ink-charcoal">
            Students, parents, or educators can clear cached progress,
            cosmetics, and drafts stored in this browser at any time. This does
            not delete your Supabase account or cloud-synced progress.
          </p>
          <ResetProgressButton />
        </div>

        <div className="space-y-3">
          <h3 className="font-display text-lg font-bold text-ink-charcoal">
            Permanently Delete Your Account
          </h3>
          <DeleteAccountSection />
        </div>
      </section>
    </div>
  );
}
