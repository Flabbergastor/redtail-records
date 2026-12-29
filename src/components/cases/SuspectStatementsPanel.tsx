'use client';

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Quote,
  UserCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { playUiClick } from '@/lib/gameAudio';
import type { SuspectInterrogationSpec } from '@/types';

export interface SuspectStatementsPanelProps {
  spec?: SuspectInterrogationSpec;
  suspectSolved: boolean;
  onVerifySuspect: (suspectId: string) => void;
}

export function SuspectStatementsPanel({
  spec,
  suspectSolved,
  onVerifySuspect,
}: SuspectStatementsPanelProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  if (!spec) {
    return (
      <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 text-sm text-ink-charcoal">
        No suspect interviews are attached to this case file. Use Documents,
        Compare, Timeline, IP Trail, or Math Audit to uncover the fraud.
      </div>
    );
  }

  const handleSubmit = () => {
    if (!selectedId) {
      setLocalNotice('Select the suspect whose alibi or statement contradicts the evidence.');
      return;
    }
    setLocalNotice(null);
    onVerifySuspect(selectedId);
  };

  return (
    <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-charcoal/20 pb-3">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <h3 className="font-display text-lg font-extrabold text-ink-charcoal">
            Suspect Statements
          </h3>
        </div>
        {suspectSolved ? (
          <span className="animate-stamp-in inline-flex items-center gap-1.5 rounded-lg bg-semantic-verified px-3 py-1 font-mono text-xs font-extrabold text-white">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Contradiction Proven (+75 XP)</span>
          </span>
        ) : (
          <span className="font-mono text-xs font-bold text-brand-rust">
            +75 XP
          </span>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-ink-charcoal/90 sm:text-sm">
        {spec.prompt}
      </p>

      <div
        role="radiogroup"
        aria-label="Suspect statements"
        className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {spec.suspects.map((suspect) => {
          const isSelected = selectedId === suspect.id;
          const isCaught = suspectSolved && suspect.isLying;

          return (
            <label
              key={suspect.id}
              className={`relative flex cursor-pointer flex-col justify-between rounded-xl border-2 p-4 transition-colors ${
                isCaught
                  ? 'border-semantic-verified bg-semantic-verified/10'
                  : isSelected
                    ? 'border-brand-rust bg-[#FAF0DC]'
                    : 'border-ink-charcoal/25 bg-white hover:border-ink-charcoal'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="suspect-choice"
                      value={suspect.id}
                      checked={isSelected || isCaught}
                      disabled={suspectSolved}
                      onChange={() => {
                        playUiClick();
                        setLocalNotice(null);
                        setSelectedId(suspect.id);
                      }}
                      className="mt-1 h-4 w-4 accent-brand-rust"
                    />
                    <div>
                      <p className="font-display text-base font-extrabold text-ink-charcoal">
                        {suspect.name}
                      </p>
                      <p className="text-xs font-bold text-brand-rust">
                        {suspect.role}
                      </p>
                    </div>
                  </div>

                  {isCaught ? (
                    <span className="animate-stamp-in rotate-[-3deg] rounded border-2 border-semantic-verified bg-semantic-verified px-2 py-0.5 font-mono text-[10px] font-extrabold text-white uppercase">
                      Caught Lying
                    </span>
                  ) : null}
                </div>

                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-ink-charcoal/75">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Statement Time: {suspect.alibiTime}</span>
                </p>

                <blockquote className="rounded-lg border border-ink-charcoal/15 bg-surface-cream/60 p-3 text-xs leading-relaxed text-ink-charcoal">
                  <Quote
                    className="mb-1 h-3.5 w-3.5 text-brand-rust"
                    aria-hidden="true"
                  />
                  &ldquo;{suspect.statement}&rdquo;
                </blockquote>
              </div>

              <p className="mt-3 border-t border-ink-charcoal/15 pt-2.5 text-[11px] font-medium text-ink-charcoal/80">
                <strong>Key Claim:</strong> {suspect.claimedDetail}
              </p>
            </label>
          );
        })}
      </div>

      {localNotice ? (
        <p
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-brand-rust bg-brand-rust/10 px-3 py-2 text-xs font-semibold text-brand-rust"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{localNotice}</span>
        </p>
      ) : null}

      <div className="mt-5">
        <button
          type="button"
          disabled={suspectSolved}
          onClick={handleSubmit}
          className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-brand-rust disabled:opacity-60"
        >
          <UserCheck className="h-4 w-4" aria-hidden="true" />
          <span>
            {suspectSolved
              ? 'Alibi Contradiction Confirmed'
              : 'Accuse Suspect & Verify Contradiction (+75 XP)'}
          </span>
        </button>
      </div>

      {suspectSolved ? (
        <div className="animate-pop-in mt-4 rounded-xl border border-semantic-verified bg-semantic-verified/15 p-3.5 text-xs text-ink-charcoal sm:text-sm">
          <p className="font-mono font-extrabold text-semantic-verified uppercase">
            Statement Contradiction Exposed:
          </p>
          <p className="mt-1">{spec.contradictionExplanation}</p>
        </div>
      ) : null}
    </div>
  );
}
