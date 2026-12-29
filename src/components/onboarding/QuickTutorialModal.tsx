'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSearch,
  FolderOpen,
  Scale,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { BRAND_NAME } from '@/config/brand';
import { ALL_CASES } from '@/data/cases';
import { playUiClick } from '@/lib/gameAudio';
import {
  TUTORIAL_TOTAL_STEPS,
  getRawTutorialSnapshot,
  getServerRawTutorialSnapshot,
  parseTutorialProgressForUser,
  saveTutorialProgressForUser,
  subscribeTutorialProgress,
  type TutorialDealScenario,
  type TutorialInvoiceRowId,
} from '@/lib/tutorialStorage';

const PRACTICE_VOCAB = [
  {
    id: 'invoice-splitting',
    term: 'Invoice Splitting',
    definition:
      'Breaking one big purchase into smaller bills so each stays below a manager approval cap.',
    watchFor:
      'Multiple invoices from the same vendor dated the same week right under a round limit like $10,000.',
  },
  {
    id: 'shell-vendor',
    term: 'Shell Vendor',
    definition:
      'A fake company set up on paper with no real office, staff, or products to collect payouts.',
    watchFor:
      'Missing street address, personal webmail contact, or a newly created bank routing account.',
  },
] as const;

const MOCK_INVOICE_ROWS: ReadonlyArray<{
  id: TutorialInvoiceRowId;
  label: string;
  value: string;
  isFlag: boolean;
  feedback: string;
}> = [
  {
    id: 'date',
    label: 'Order Date',
    value: 'Oct 14, 2026',
    isFlag: false,
    feedback: 'Normal billing date. Check where the money is actually sent.',
  },
  {
    id: 'wire',
    label: 'Wire Routing',
    value: 'Changed via personal Gmail ($9,950, just under $10,000 review cap)',
    isFlag: true,
    feedback:
      'Bank changes sent from a personal email plus an amount tucked right under the approval limit are classic red flags.',
  },
  {
    id: 'item',
    label: 'Line Item',
    value: '40x Desk Lamps (Standard Office Stock)',
    isFlag: false,
    feedback:
      'Routine supply wording by itself is not proof of fraud. Keep scanning the payment instructions.',
  },
];

function subscribeHydration(): () => void {
  return () => {};
}

export function QuickTutorialModal() {
  const pathname = usePathname();
  const { user, isLoading: isAuthLoading } = useAuth();
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const rawSnapshot = useSyncExternalStore(
    subscribeTutorialProgress,
    getRawTutorialSnapshot,
    getServerRawTutorialSnapshot,
  );
  const userId = user?.id ?? null;
  const progress = useMemo(
    () => parseTutorialProgressForUser(rawSnapshot, userId),
    [rawSnapshot, userId],
  );

  const open =
    isHydrated &&
    !isAuthLoading &&
    Boolean(user) &&
    pathname !== '/login' &&
    (progress.status === 'unseen' || progress.status === 'in_progress');
  const { step, activeVocabId, selectedRowId, clueFound, dealScenario } =
    progress;

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const handleSkip = useCallback(() => {
    if (!userId) return;
    saveTutorialProgressForUser(userId, {
      ...progress,
      status: 'skipped',
    });
  }, [progress, userId]);

  const handleFinish = useCallback(() => {
    if (!userId) return;
    saveTutorialProgressForUser(userId, {
      ...progress,
      status: 'completed',
      step: TUTORIAL_TOTAL_STEPS - 1,
    });
  }, [progress, userId]);

  const handleSetStep = useCallback(
    (nextStep: number) => {
      if (!userId) return;
      const clamped = Math.max(0, Math.min(TUTORIAL_TOTAL_STEPS - 1, nextStep));
      saveTutorialProgressForUser(userId, {
        ...progress,
        status: 'in_progress',
        step: clamped,
      });
    },
    [progress, userId],
  );

  const handleSelectVocab = useCallback(
    (vocabId: string) => {
      if (!userId) return;
      saveTutorialProgressForUser(userId, {
        ...progress,
        status: 'in_progress',
        activeVocabId: vocabId,
      });
    },
    [progress, userId],
  );

  const handleSelectInvoiceRow = useCallback(
    (rowId: TutorialInvoiceRowId, isFlag: boolean) => {
      if (!userId) return;
      saveTutorialProgressForUser(userId, {
        ...progress,
        status: 'in_progress',
        selectedRowId: rowId,
        clueFound: progress.clueFound || isFlag,
      });
    },
    [progress, userId],
  );

  const handleSelectScenario = useCallback(
    (scenario: TutorialDealScenario) => {
      if (!userId) return;
      saveTutorialProgressForUser(userId, {
        ...progress,
        status: 'in_progress',
        dealScenario: scenario,
      });
    },
    [progress, userId],
  );

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (event.key === 'Escape') {
        event.preventDefault();
        handleSkip();
        return;
      }
      if (inField) return;
      if (event.key === 'ArrowRight') {
        handleSetStep(step + 1);
      } else if (event.key === 'ArrowLeft') {
        handleSetStep(step - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, step, handleSkip, handleSetStep]);

  if (!open) return null;

  const activeVocab =
    PRACTICE_VOCAB.find((item) => item.id === activeVocabId) ??
    PRACTICE_VOCAB[0];
  const selectedRow =
    MOCK_INVOICE_ROWS.find((row) => row.id === selectedRowId) ?? null;

  const revenue = 5_000_000;
  const claimedValuation = dealScenario === 'clean' ? 12_000_000 : 20_500_000;
  const multiple = (claimedValuation / revenue).toFixed(1);
  const benchmarkVal = revenue * 2.4;

  const startCaseHref = '/cases/case-01';
  const startCaseLabel = 'Start Case #1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-charcoal/75 p-3 sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleSkip();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-tutorial-title"
        data-testid="quick-tutorial-modal"
        className="animate-pop-in flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-ink-charcoal bg-surface-paper text-ink-charcoal shadow-[6px_6px_0_#282D2C]"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 border-b border-ink-charcoal/20 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs font-bold text-brand-rust">
              Step {step + 1} of {TUTORIAL_TOTAL_STEPS}
            </p>
            <div className="mt-2 grid grid-cols-5 gap-1.5" aria-hidden="true">
              {Array.from({ length: TUTORIAL_TOTAL_STEPS }).map((_, index) => (
                <span
                  key={index}
                  className={`h-1.5 rounded-full transition-colors ${
                    index <= step ? 'bg-brand-primary' : 'bg-ink-charcoal/15'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              playUiClick();
              handleSkip();
            }}
            aria-label="Skip and close tutorial"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-ink-charcoal/30 bg-surface-cream text-ink-charcoal transition-colors hover:border-ink-charcoal hover:bg-brand-coral/35"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Step Content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {step === 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Compass
                  className="h-6 w-6 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <h2
                  id="quick-tutorial-title"
                  className="font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl"
                >
                  Welcome to {BRAND_NAME}
                </h2>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-ink-charcoal/90 sm:text-base">
                Every case puts you at a forensic desk with 100% fictional records. Spot scams, verify math, and build real financial habits in a few minutes per file.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-ink-charcoal/20 bg-surface-cream p-3.5">
                  <FolderOpen
                    className="h-4 w-4 text-brand-rust"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 font-mono text-lg font-bold text-ink-charcoal">
                    {ALL_CASES.length} Cases
                  </p>
                  <p className="mt-0.5 text-xs text-ink-charcoal/80">
                    Business Accounting, Personal Finance, and Investment &amp; M&amp;A tracks.
                  </p>
                </div>
                <div className="rounded-xl border border-ink-charcoal/20 bg-surface-cream p-3.5">
                  <Calculator
                    className="h-4 w-4 text-brand-rust"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 font-mono text-lg font-bold text-ink-charcoal">
                    15 Calculators
                  </p>
                  <p className="mt-0.5 text-xs text-ink-charcoal/80">
                    Built-in Equation Lab for quick balance, margin, and valuation checks.
                  </p>
                </div>
                <div className="rounded-xl border border-ink-charcoal/20 bg-surface-cream p-3.5">
                  <Award
                    className="h-4 w-4 text-brand-rust"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 font-mono text-lg font-bold text-ink-charcoal">
                    Saved Progress
                  </p>
                  <p className="mt-0.5 text-xs text-ink-charcoal/80">
                    Sign in to save XP, badges, solved cases, and your certificate name.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <BookOpen
                  className="h-6 w-6 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <h2
                  id="quick-tutorial-title"
                  className="font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl"
                >
                  Built-In Vocab Help
                </h2>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-ink-charcoal/90 sm:text-base">
                New to accounting or fraud terms? Every case opens with plain-English glossary chips. Hover or tap a term anywhere to preview what it means.
              </p>

              <div className="space-y-3 rounded-xl border-2 border-ink-charcoal/25 bg-surface-cream p-4">
                <p className="text-xs font-bold text-ink-charcoal">
                  Try tapping a term chip below:
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRACTICE_VOCAB.map((item) => {
                    const isSelected = item.id === activeVocab.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          playUiClick();
                          handleSelectVocab(item.id);
                        }}
                        className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                          isSelected
                            ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                            : 'border-ink-charcoal/35 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
                        }`}
                      >
                        {item.term}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="region"
                  aria-live="polite"
                  aria-label={`${activeVocab.term} definition`}
                  className="rounded-xl border border-ink-charcoal/20 bg-surface-paper p-3.5 text-sm"
                >
                  <p className="font-display font-bold text-ink-charcoal">
                    {activeVocab.term}
                  </p>
                  <p className="mt-1 text-ink-charcoal/90">
                    {activeVocab.definition}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-brand-rust">
                    Watch for: {activeVocab.watchFor}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <FileSearch
                  className="h-6 w-6 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <h2
                  id="quick-tutorial-title"
                  className="font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl"
                >
                  Try Spotting a Red Flag
                </h2>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-ink-charcoal/90 sm:text-base">
                Inside a real case, you click suspicious lines on bank statements, emails, and invoices. Tap the suspicious line on this sample exhibit:
              </p>

              <div className="preserve-paper rounded-xl border-2 border-[#282D2C] bg-[#FFFDF9] p-4 text-[#282D2C]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#282D2C]/20 pb-2">
                  <div>
                    <p className="font-stamp text-sm font-bold text-[#282D2C]">
                      Apex Supply Co. - Invoice #409
                    </p>
                    <p className="font-mono text-[11px] text-[#282D2C]/75">
                      Fictional Training Exhibit
                    </p>
                  </div>
                  {clueFound ? (
                    <span className="inline-flex items-center gap-1 rounded border-2 border-[#2E6F40] bg-[#2E6F40]/10 px-2.5 py-1 font-stamp text-xs font-bold text-[#2E6F40]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>CLUE FOUND</span>
                    </span>
                  ) : (
                    <span className="rounded border border-[#282D2C]/30 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#282D2C]/80">
                      1 Flag Hidden
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {MOCK_INVOICE_ROWS.map((row) => {
                    const isPicked = selectedRowId === row.id;
                    const rowTone = isPicked
                      ? row.isFlag
                        ? 'border-[#2E6F40] bg-[#2E6F40]/10'
                        : 'border-[#A23A2A] bg-[#A23A2A]/10'
                      : 'border-[#282D2C]/25 bg-[#FAF0DC]/60 hover:border-[#282D2C]';
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => {
                          playUiClick();
                          handleSelectInvoiceRow(row.id, row.isFlag);
                        }}
                        className={`flex min-h-[44px] w-full flex-col items-start gap-0.5 rounded-lg border-2 px-3 py-2.5 text-left text-xs transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:text-sm ${rowTone}`}
                      >
                        <span className="shrink-0 font-mono text-xs font-bold text-[#282D2C]/80">
                          {row.label}
                        </span>
                        <span className="font-semibold text-[#282D2C] sm:text-right">
                          {row.value}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedRow ? (
                  <p
                    role="status"
                    className={`mt-3 text-xs font-semibold leading-relaxed sm:text-sm ${
                      selectedRow.isFlag ? 'text-[#2E6F40]' : 'text-[#A23A2A]'
                    }`}
                  >
                    {selectedRow.feedback}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Scale
                  className="h-6 w-6 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <h2
                  id="quick-tutorial-title"
                  className="font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl"
                >
                  Timeline, IP Trail &amp; Equation Lab
                </h2>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-ink-charcoal/90 sm:text-base">
                After inspecting documents, cases test event timelines, IP trails, and quick math checks in the 15-calculator Equation Lab. Compare two HealthTech M&amp;A deals against the 2.4x benchmark:
              </p>

              <div className="space-y-3 rounded-xl border-2 border-ink-charcoal/25 bg-surface-cream p-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={dealScenario === 'clean'}
                    onClick={() => {
                      playUiClick();
                      handleSelectScenario('clean');
                    }}
                    className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      dealScenario === 'clean'
                        ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                        : 'border-ink-charcoal/35 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
                    }`}
                  >
                    Clean Deal (2.4x)
                  </button>
                  <button
                    type="button"
                    aria-pressed={dealScenario === 'inflated'}
                    onClick={() => {
                      playUiClick();
                      handleSelectScenario('inflated');
                    }}
                    className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      dealScenario === 'inflated'
                        ? 'border-brand-rust bg-brand-rust text-white'
                        : 'border-ink-charcoal/35 bg-surface-paper text-ink-charcoal hover:border-brand-rust'
                    }`}
                  >
                    Inflated Pitch (4.1x)
                  </button>
                </div>

                <div
                  role="region"
                  aria-live="polite"
                  className="space-y-2 rounded-xl border border-ink-charcoal/20 bg-surface-paper p-3.5 font-mono text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-ink-charcoal/80">Annual Revenue</span>
                    <span className="font-bold text-ink-charcoal">
                      ${revenue.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-ink-charcoal/80">
                      Benchmark Value (2.4x)
                    </span>
                    <span className="font-bold text-ink-charcoal">
                      ${benchmarkVal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-charcoal/15 pt-2">
                    <span className="text-ink-charcoal/80">Claimed Price</span>
                    <span
                      className={`font-bold ${
                        dealScenario === 'clean'
                          ? 'text-semantic-verified'
                          : 'text-brand-rust'
                      }`}
                    >
                      ${claimedValuation.toLocaleString()} ({multiple}x)
                    </span>
                  </div>
                  <p className="pt-1 font-sans text-xs font-semibold text-ink-charcoal/90">
                    {dealScenario === 'clean'
                      ? 'Status: Aligned with the Hamilton Partners 2.4x HealthTech M&A benchmark.'
                      : 'Status: Red flag. Valuation sits far above the 2.4x benchmark without proof of matching revenue.'}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Award
                  className="h-6 w-6 shrink-0 text-brand-primary"
                  aria-hidden="true"
                />
                <h2
                  id="quick-tutorial-title"
                  className="font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl"
                >
                  Earn Ranks &amp; Your Official Certificate
                </h2>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-ink-charcoal/90 sm:text-base">
                Score 70% or higher to clear a case, unlock Detective Locker cosmetics, and climb ranks toward the 40-question Certification Exam (80%+ passes and prints your full name on the Official Certificate).
              </p>

              <ul className="space-y-2 rounded-xl border-2 border-ink-charcoal/20 bg-surface-cream p-4 text-sm text-ink-charcoal">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-semantic-verified"
                    aria-hidden="true"
                  />
                  <span>
                    Need a refresher later? Open the Full Guide or Learning Hub anytime from the navigation bar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-semantic-verified"
                    aria-hidden="true"
                  />
                  <span>
                    Check your track mastery and active drafts on the Dashboard.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-semantic-verified"
                    aria-hidden="true"
                  />
                  <span>
                    Ready to open your first file? Jump straight into Case #1 below.
                  </span>
                </li>
              </ul>

              <div className="pt-1">
                <Link
                  href={startCaseHref}
                  onClick={() => {
                    playUiClick();
                    handleFinish();
                  }}
                  className="arcade-press inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-rust sm:w-auto"
                >
                  <FolderOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{startCaseLabel}</span>
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        {/* Bottom navigation bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-charcoal/20 bg-surface-cream/60 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  handleSetStep(step - 1);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border-2 border-ink-charcoal/35 bg-surface-paper px-4 py-2 text-xs font-bold text-ink-charcoal transition-colors hover:border-ink-charcoal sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>
            ) : null}

            {step < TUTORIAL_TOTAL_STEPS - 1 ? (
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  handleSkip();
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-ink-charcoal/25 bg-surface-paper px-3.5 py-2 text-xs font-bold text-ink-charcoal/85 transition-colors hover:border-ink-charcoal hover:text-ink-charcoal sm:text-sm"
              >
                Skip Tutorial
              </button>
            ) : null}
          </div>

          {step < TUTORIAL_TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={() => {
                playUiClick();
                handleSetStep(step + 1);
              }}
              className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2 text-xs font-extrabold text-white hover:bg-brand-rust sm:text-sm"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playUiClick();
                handleFinish();
              }}
              className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-ink-charcoal px-5 py-2 text-xs font-extrabold text-surface-paper hover:bg-brand-primary hover:text-white sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Finish Tutorial</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
