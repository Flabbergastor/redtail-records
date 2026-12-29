'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, Flag, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  LOGO_ALT,
  LOGO_PATH,
  MASCOT_NAME,
} from '@/config/brand';
import { ALL_CASES } from '@/data/cases';
import { playClueFound, playUiClick, playWrongGuess } from '@/lib/gameAudio';
import { getDetectiveRankSummary, isCaseClearedPassing } from '@/lib/ranks';
import { StartInvestigatingButton } from './StartInvestigatingButton';

interface SampleRow {
  id: string;
  date: string;
  merchant: string;
  amount: string;
  isFlag: boolean;
  note: string;
}

const SAMPLE_EXHIBIT_ROWS: SampleRow[] = [
  {
    id: 'coffee',
    date: 'Oct 11',
    merchant: 'Campus Coffee Roasters',
    amount: '-$6.40',
    isFlag: false,
    note: 'Matches student coffee routine.',
  },
  {
    id: 'test-charge',
    date: 'Oct 12',
    merchant: 'OAKRIDGE-VERIFY CARD TEST',
    amount: '-$1.00',
    isFlag: true,
    note: '$1.00 micro-charge proves a stolen card check before draining the account.',
  },
  {
    id: 'wire',
    date: 'Oct 13',
    merchant: 'EXTERNAL WIRE #8841',
    amount: '-$640.00',
    isFlag: true,
    note: 'Unverified overnight transfer sent immediately after the phishing click.',
  },
];

export function TitleScreenHero() {
  const { isHydrated, isGateConfirmed, store } = usePlayer();
  const [spottedIds, setSpottedIds] = useState<string[]>([]);
  const [cleanChecked, setCleanChecked] = useState(false);

  const rankSummary = useMemo(
    () =>
      isHydrated
        ? getDetectiveRankSummary(store.caseProgress)
        : getDetectiveRankSummary({}),
    [isHydrated, store.caseProgress],
  );

  const nextMission = useMemo(() => {
    return (
      ALL_CASES.find((c) => !isCaseClearedPassing(store.caseProgress[c.id])) ??
      ALL_CASES[0]
    );
  }, [store.caseProgress]);

  const unlocked = isHydrated && isGateConfirmed && Boolean(store.player);

  const handleSampleClick = (row: SampleRow) => {
    if (row.isFlag) {
      if (!spottedIds.includes(row.id)) {
        const nextCount = spottedIds.length + 1;
        setSpottedIds((prev) => [...prev, row.id]);
        playClueFound(nextCount);
      }
      return;
    }
    setCleanChecked(true);
    playWrongGuess();
  };

  return (
    <section
      aria-label="Redtail Records Game Introduction"
      className="grid grid-cols-1 items-center gap-10 border-b border-ink-charcoal/20 py-4 pb-12 sm:py-6 sm:pb-14 lg:grid-cols-12"
    >
      {/* Left: Asymmetric Editorial Headline + Primary Play CTA */}
      <div className="space-y-6 lg:col-span-6">
        <div className="space-y-1">
          <p className="text-sm font-bold text-brand-rust">
            {BRAND_NAME} &middot; {ALL_CASES.length} Playable Fraud Cases
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-ink-charcoal sm:text-5xl lg:text-6xl">
            Crack the ledger. Catch the scammer.
          </h1>
          <p className="pt-1 font-display text-xl font-bold text-brand-primary sm:text-2xl">
            &ldquo;{BRAND_TAGLINE}&rdquo;
          </p>
        </div>

        <p className="max-w-[65ch] text-base leading-relaxed text-ink-charcoal/90">
          Inspect bank statements, spoofed texts, hacker IP logs, and balance
          sheets alongside <strong>{MASCOT_NAME}</strong>. Every real red flag
          earns XP toward your Detective Certification.
        </p>

        <div className="flex flex-wrap items-center gap-5 pt-1">
          <StartInvestigatingButton />
          <Link
            href="/learn"
            onClick={() => playUiClick()}
            className="inline-flex min-h-[44px] items-center text-sm font-bold text-ink-charcoal underline decoration-brand-primary decoration-2 underline-offset-4 hover:text-brand-rust"
          >
            Read Field Guide
          </Link>
        </div>

        {unlocked && store.player ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-charcoal/20 pt-4 text-xs text-ink-charcoal">
            <span className="font-mono font-bold">
              File: {store.player.alias} &middot; Lv.{rankSummary.level} &middot;{' '}
              {rankSummary.clearedCasesCount}/{ALL_CASES.length} cleared
            </span>
            {nextMission ? (
              <Link
                href={`/cases/${nextMission.slug}`}
                onClick={() => playUiClick()}
                className="font-bold text-brand-rust underline underline-offset-2 hover:text-brand-primary"
              >
                Resume Case #{String(nextMission.caseNumber).padStart(2, '0')}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Right: Real Playable Evidence Desk Preview on Matte Charcoal Blotter */}
      <div className="lg:col-span-6">
        <div className="detective-desk-mat rounded-2xl border-2 border-ink-charcoal p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3 text-surface-cream">
            <div>
              <p className="font-stamp text-xs font-bold text-brand-coral">
                TRY THE SCANNER &middot; SAMPLE EXHIBIT #01
              </p>
              <p className="text-xs text-surface-cream/80">
                Click suspicious bank entries below to spot red flags
              </p>
            </div>
            <div className="preserve-paper h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-surface-cream/30 bg-surface-paper p-0.5">
              <Image
                src={LOGO_PATH}
                alt={LOGO_ALT}
                width={48}
                height={48}
                priority
                className="h-full w-full rounded-lg object-contain"
              />
            </div>
          </div>

          {/* Physical Bank Statement Exhibit */}
          <div className="preserve-paper rounded-xl border-2 border-ink-charcoal bg-surface-paper p-4 text-ink-charcoal">
            <div className="flex items-center justify-between border-b border-ink-charcoal/20 pb-2.5">
              <div>
                <p className="font-stamp text-sm font-extrabold uppercase">
                  Oakridge Bank &middot; Checking Ledger
                </p>
                <p className="font-mono text-[11px] text-ink-charcoal/70">
                  ACCT ****-4910 &middot; Jordan Mercer (Fictional)
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-brand-rust">
                {spottedIds.length}/2 Clues
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {SAMPLE_EXHIBIT_ROWS.map((row) => {
                const isSpotted = spottedIds.includes(row.id);
                return (
                  <div key={row.id}>
                    <button
                      type="button"
                      onClick={() => handleSampleClick(row)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        isSpotted
                          ? 'border-semantic-verified bg-semantic-verified/10'
                          : !row.isFlag && cleanChecked
                            ? 'border-ink-charcoal/15 bg-surface-cream/60'
                            : 'cursor-pointer border-ink-charcoal/20 bg-white hover:border-brand-primary hover:bg-surface-cream/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="mr-2 font-mono text-[11px] text-ink-charcoal/65">
                          {row.date}
                        </span>
                        <span className="font-semibold text-ink-charcoal">
                          {row.merchant}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono font-bold text-brand-rust">
                          {row.amount}
                        </span>
                        <Search
                          className="h-3.5 w-3.5 text-ink-charcoal/55"
                          aria-hidden="true"
                        />
                      </div>
                    </button>

                    {isSpotted ? (
                      <div className="animate-stamp-in mt-1 flex items-start gap-2 rounded-lg border border-semantic-verified bg-semantic-verified/10 px-3 py-1.5 text-[11px] text-ink-charcoal">
                        <Flag
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-semantic-verified"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-mono text-semantic-verified">
                            CLUE SPOTTED (+25 XP):
                          </strong>{' '}
                          {row.note}
                        </span>
                      </div>
                    ) : null}
                  </div>
                );
              })}

              {cleanChecked && spottedIds.length === 0 ? (
                <p className="animate-pop-in flex items-center gap-1.5 px-1 text-[11px] font-medium text-ink-charcoal/75">
                  <CheckCircle2 className="h-3.5 w-3.5 text-ink-charcoal/60" aria-hidden="true" />
                  <span>That coffee run checks out cleanly. Look closer at the $1.00 test charge.</span>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
