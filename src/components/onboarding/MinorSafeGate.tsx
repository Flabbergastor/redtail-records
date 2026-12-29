'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AlertCircle, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import {
  AGE_CONFIRMATION_CHECKBOX_LABEL,
  AGE_CONFIRMATION_STATEMENT,
  BRAND_NAME,
  LEGAL_DISCLAIMERS,
  LOGO_ALT,
  LOGO_PATH,
} from '@/config/brand';
import { DEFAULT_DETECTIVE_ALIAS, MAX_ALIAS_LENGTH } from '@/lib/privacy';

export interface MinorSafeGateProps {
  onSuccess?: () => void;
  title?: string;
}

export function MinorSafeGate({
  onSuccess,
  title = 'Detective Clearance & Minor-Safe Check',
}: MinorSafeGateProps) {
  const { store, submitOnboarding } = usePlayer();
  const [alias, setAlias] = useState(
    store.player?.alias && store.player.alias !== DEFAULT_DETECTIVE_ALIAS
      ? store.player.alias
      : '',
  );
  const [ageConfirmed, setAgeConfirmed] = useState(
    store.player?.ageConfirmed === true,
  );
  const [error, setError] = useState<{
    field: 'alias' | 'ageConfirmed';
    message: string;
  } | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = submitOnboarding({ alias, ageConfirmed });
    if (!result.ok) {
      setError({ field: result.field, message: result.error });
      return;
    }
    setError(null);
    onSuccess?.();
  };

  return (
    <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal shadow-[6px_6px_0_#282D2C] sm:p-7">
      <div className="mb-5 flex items-center gap-4">
        <div className="preserve-paper h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink-charcoal bg-white p-1">
          <Image
            src={LOGO_PATH}
            alt={LOGO_ALT}
            width={64}
            height={64}
            className="h-full w-full rounded-lg object-contain"
          />
        </div>
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-coral px-3 py-0.5 text-xs font-bold text-ink-charcoal">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>13+ Student Clearance</span>
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
            {title}
          </h2>
        </div>
      </div>

      <div className="mb-5 rounded-xl border-2 border-ink-charcoal bg-surface-cream p-4">
        <h3 className="font-display text-base font-bold text-ink-charcoal">
          Educational Simulation &amp; 100% Fake Data
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-ink-charcoal sm:text-sm">
          <li>{LEGAL_DISCLAIMERS.educationalNotice}</li>
          <li>{LEGAL_DISCLAIMERS.fictionalDataNotice}</li>
          <li>{LEGAL_DISCLAIMERS.coincidentalNameNotice}</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="detective-alias"
            className="block text-sm font-bold text-ink-charcoal"
          >
            Optional Detective Alias (Leave blank for {DEFAULT_DETECTIVE_ALIAS})
          </label>
          <p className="mt-1 text-xs text-ink-charcoal/80">
            Choose a non-identifying detective alias (do not enter an email address or phone number here).
          </p>
          <input
            id="detective-alias"
            name="alias"
            type="text"
            value={alias}
            onChange={(e) => {
              setAlias(e.target.value);
              if (error?.field === 'alias') setError(null);
            }}
            maxLength={MAX_ALIAS_LENGTH}
            autoComplete="off"
            placeholder={DEFAULT_DETECTIVE_ALIAS}
            aria-invalid={error?.field === 'alias'}
            aria-describedby={
              error?.field === 'alias' ? 'alias-validation-error' : undefined
            }
            className={`mt-2 block min-h-[44px] w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-sm text-ink-charcoal placeholder:text-ink-charcoal/70 ${
              error?.field === 'alias'
                ? 'border-brand-rust bg-brand-rust/5'
                : 'border-ink-charcoal'
            }`}
          />
          {error?.field === 'alias' ? (
            <p
              id="alias-validation-error"
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-brand-rust"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error.message}</span>
            </p>
          ) : null}
        </div>

        <div
          className={`rounded-xl border-2 p-4 transition-colors ${
            error?.field === 'ageConfirmed'
              ? 'border-brand-rust bg-brand-rust/10'
              : 'border-ink-charcoal bg-white'
          }`}
        >
          <p
            id="age-confirmation-statement"
            className="text-sm font-medium leading-relaxed text-ink-charcoal"
          >
            {AGE_CONFIRMATION_STATEMENT}
          </p>

          <label
            htmlFor="age-permission-checkbox"
            className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg px-1 py-1"
          >
            <input
              id="age-permission-checkbox"
              name="ageConfirmed"
              type="checkbox"
              checked={ageConfirmed}
              onChange={(e) => {
                setAgeConfirmed(e.target.checked);
                if (error?.field === 'ageConfirmed') setError(null);
              }}
              aria-describedby="age-confirmation-statement"
              className="h-5 w-5 rounded border-2 border-ink-charcoal accent-brand-rust"
            />
            <span className="text-sm font-bold text-ink-charcoal">
              {AGE_CONFIRMATION_CHECKBOX_LABEL}
            </span>
          </label>

          {error?.field === 'ageConfirmed' ? (
            <p
              role="alert"
              aria-live="polite"
              className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-brand-rust"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error.message}</span>
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-rust px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#8B2F22]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Enter Case HQ</span>
          </button>

          <Link
            href="/legal"
            className="text-xs font-semibold text-brand-rust underline underline-offset-4 hover:text-ink-charcoal"
          >
            Read {BRAND_NAME} Privacy &amp; Legal Policy
          </Link>
        </div>
      </form>
    </div>
  );
}
