'use client';

import Image from 'next/image';
import { Lightbulb, X } from 'lucide-react';
import { LOGO_ALT, LOGO_PATH, MASCOT_NAME } from '@/config/brand';

export type FinnickMood =
  | 'dispatch'
  | 'clue'
  | 'combo'
  | 'gadget'
  | 'alert'
  | 'hint'
  | 'verdict';

export interface FinnickCommsBoxProps {
  mood: FinnickMood;
  message: string;
  onRequestHint?: () => void;
  onDismiss?: () => void;
}

const MOOD_STYLES: Record<
  FinnickMood,
  { badge: string; rail: string; badgeClass: string }
> = {
  dispatch: {
    badge: 'Dispatch',
    rail: 'border-l-brand-primary',
    badgeClass: 'bg-surface-cream text-ink-charcoal',
  },
  clue: {
    badge: 'Clue Spotted',
    rail: 'border-l-semantic-verified',
    badgeClass: 'bg-semantic-verified/15 text-semantic-verified',
  },
  combo: {
    badge: 'Hot Streak',
    rail: 'border-l-brand-primary',
    badgeClass: 'bg-brand-primary text-white',
  },
  gadget: {
    badge: 'Gadget Solved',
    rail: 'border-l-semantic-verified',
    badgeClass: 'bg-semantic-verified/15 text-semantic-verified',
  },
  alert: {
    badge: 'Check Again',
    rail: 'border-l-brand-rust',
    badgeClass: 'bg-brand-rust/15 text-brand-rust',
  },
  hint: {
    badge: "Finnick's Hint",
    rail: 'border-l-brand-primary',
    badgeClass: 'bg-brand-coral/35 text-ink-charcoal',
  },
  verdict: {
    badge: 'Case Debrief',
    rail: 'border-l-ink-charcoal',
    badgeClass: 'bg-surface-cream text-ink-charcoal',
  },
};

export function FinnickCommsBox({
  mood,
  message,
  onRequestHint,
  onDismiss,
}: FinnickCommsBoxProps) {
  const style = MOOD_STYLES[mood];

  return (
    <div
      role="status"
      className={`animate-pop-in flex flex-col gap-2.5 rounded-2xl border-2 border-ink-charcoal border-l-8 ${style.rail} bg-surface-paper p-2.5 text-ink-charcoal sm:flex-row sm:items-center sm:justify-between sm:p-3`}
    >
      <div className="flex items-start gap-2.5">
        <div className="preserve-paper h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-ink-charcoal/30 bg-white p-0.5">
          <Image
            src={LOGO_PATH}
            alt={LOGO_ALT}
            width={36}
            height={36}
            className="h-full w-full rounded-md object-contain"
          />
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-brand-rust">
              {MASCOT_NAME}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${style.badgeClass}`}
            >
              {style.badge}
            </span>
          </div>

          <p className="text-xs font-medium leading-relaxed text-ink-charcoal sm:text-sm">
            {message}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        {onRequestHint ? (
          <button
            type="button"
            onClick={onRequestHint}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-ink-charcoal/30 bg-surface-cream px-3 py-1.5 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal hover:bg-brand-coral/30"
          >
            <Lightbulb className="h-3.5 w-3.5 text-brand-rust" aria-hidden="true" />
            <span>Hint</span>
          </button>
        ) : null}
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Hide Finnick message"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-ink-charcoal/25 bg-white text-ink-charcoal/70 hover:border-ink-charcoal hover:text-ink-charcoal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
