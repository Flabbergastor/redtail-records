'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Target,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { PILLAR_LABELS } from '@/data/cases';
import {
  QUICK_SPLICES,
  getQuickSpliceById,
  type QuickCaseSplice,
} from '@/data/cases/quickSplices';
import { getAllGlossaryItems } from '@/lib/caseVocab';
import { playCaseClosed, playStageAdvance, playUiClick } from '@/lib/gameAudio';
import {
  recordLearningDiagnosticsState,
  recordQuickCaseResultState,
} from '@/lib/storage';
import type { FraudPillar } from '@/types';

type SplicePhase = 'vocab_primer' | 'sprint' | 'result';
type PillarFilter = 'all' | FraudPillar;

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const SPEED_BONUS_XP = 25;
const LEARNING_CREDIT_XP = 35;

function subscribeUrlNoop(): () => void {
  return () => {};
}

function getServerSpliceId(): string | null {
  return null;
}

function getClientSpliceId(): string | null {
  if (typeof window === 'undefined') return null;
  const requested = new URLSearchParams(window.location.search).get('splice');
  return requested && getQuickSpliceById(requested) ? requested : null;
}

export function QuickCasesClient() {
  const { store, isHydrated, updateStore } = usePlayer();
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>('all');
  const urlSpliceId = useSyncExternalStore(
    subscribeUrlNoop,
    getClientSpliceId,
    getServerSpliceId,
  );
  const [activeSpliceOverride, setActiveSpliceOverride] = useState<string | null | undefined>(
    undefined,
  );
  const activeSpliceId = activeSpliceOverride === undefined ? urlSpliceId : activeSpliceOverride;
  const [phase, setPhase] = useState<SplicePhase>('vocab_primer');
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lastResult, setLastResult] = useState<{
    correct: boolean;
    xpEarned: number;
    speedBonus: boolean;
    durationSec: number;
    selectedLabel: string;
    correctLabel: string;
  } | null>(null);

  const glossaryById = useMemo(
    () => new Map(getAllGlossaryItems().map((item) => [item.id, item])),
    [],
  );

  const activeSplice: QuickCaseSplice | null = useMemo(
    () => (activeSpliceId ? getQuickSpliceById(activeSpliceId) ?? null : null),
    [activeSpliceId],
  );

  // Countdown timer during the 60-second sprint phase
  useEffect(() => {
    if (!activeSplice || phase !== 'sprint' || paused) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSplice, phase, paused]);

  const quickResults = useMemo(
    () => (isHydrated ? store.quickCaseResults ?? {} : {}),
    [isHydrated, store.quickCaseResults],
  );

  const clearedCount = useMemo(
    () => QUICK_SPLICES.filter((s) => quickResults[s.id]?.correct).length,
    [quickResults],
  );
  const totalQuickXp = useMemo(
    () =>
      Object.values(quickResults).reduce(
        (sum, r) => sum + (r.xpEarned || 0),
        0,
      ),
    [quickResults],
  );

  const filteredSplices = useMemo(() => {
    if (pillarFilter === 'all') return QUICK_SPLICES;
    return QUICK_SPLICES.filter((s) => s.pillar === pillarFilter);
  }, [pillarFilter]);

  const openSplice = useCallback((splice: QuickCaseSplice) => {
    playUiClick();
    setActiveSpliceOverride(splice.id);
    setPhase('vocab_primer');
    setSelectedOptionId(null);
    setLastResult(null);
    setPaused(false);
    setSecondsLeft(splice.targetSeconds);
    setElapsedSec(0);
  }, []);

  const closeSplice = useCallback(() => {
    playUiClick();
    setActiveSpliceOverride(null);
    setPhase('vocab_primer');
    setSelectedOptionId(null);
    setLastResult(null);
    setPaused(false);
  }, []);

  const handleStartSprint = () => {
    if (!activeSplice) return;
    playStageAdvance();
    setPhase('sprint');
    setSecondsLeft(activeSplice.targetSeconds);
    setElapsedSec(0);
    setPaused(false);
  };

  const handleLockAnswer = () => {
    if (!activeSplice || !selectedOptionId) return;
    const isCorrect = selectedOptionId === activeSplice.correctOptionId;
    const durationSec = Math.max(1, elapsedSec);
    const speedBonus = isCorrect && durationSec <= activeSplice.targetSeconds;
    const xpEarned = isCorrect
      ? activeSplice.xpReward + (speedBonus ? SPEED_BONUS_XP : 0)
      : LEARNING_CREDIT_XP;

    const selectedOpt = activeSplice.options.find(
      (o) => o.id === selectedOptionId,
    );
    const correctOpt = activeSplice.options.find(
      (o) => o.id === activeSplice.correctOptionId,
    );

    const nowIso = new Date().toISOString();
    updateStore((prev) => {
      const withResult = recordQuickCaseResultState(
        prev,
        {
          spliceId: activeSplice.id,
          correct: isCorrect,
          xpEarned,
          durationSec,
        },
        nowIso,
      );
      const diagId = `splice:${activeSplice.id}`;
      if (isCorrect) {
        return recordLearningDiagnosticsState(withResult, [], [diagId]);
      }
      return recordLearningDiagnosticsState(withResult, [
        {
          id: diagId,
          source: 'quick_splice',
          sourceId: activeSplice.id,
          sourceTitle: `1-Min Splice: ${activeSplice.title}`,
          sourceHref: `/quick-cases?splice=${activeSplice.id}`,
          pillar: activeSplice.diagnosticPillar,
          prompt: activeSplice.questionPrompt,
          selectedAnswer: selectedOpt?.label ?? 'No selection',
          correctAnswer: correctOpt?.label ?? 'Correct answer',
          explanation: activeSplice.explanation,
          improvementTip: activeSplice.improvementTip,
          vocabTermIds: activeSplice.preVocabIds,
          recordedAtIso: nowIso,
        },
      ]);
    });

    playCaseClosed(isCorrect);
    setLastResult({
      correct: isCorrect,
      xpEarned,
      speedBonus,
      durationSec,
      selectedLabel: selectedOpt?.label ?? '',
      correctLabel: correctOpt?.label ?? '',
    });
    setPhase('result');
  };

  const nextUnfinishedSplice = useMemo(() => {
    return (
      QUICK_SPLICES.find((s) => !quickResults[s.id]?.correct) ??
      QUICK_SPLICES[0]!
    );
  }, [quickResults]);

  const nextAfterActive = useMemo(() => {
    if (!activeSplice) return QUICK_SPLICES[0]!;
    const idx = QUICK_SPLICES.findIndex((s) => s.id === activeSplice.id);
    return QUICK_SPLICES[(idx + 1) % QUICK_SPLICES.length]!;
  }, [activeSplice]);

  // Active 1-Minute Quick Splice Runner
  if (activeSplice) {
    const preVocabItems = activeSplice.preVocabIds
      .map((id) => glossaryById.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    const timerPercent = Math.max(
      0,
      Math.min(100, Math.round((secondsLeft / activeSplice.targetSeconds) * 100)),
    );

    return (
      <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeSplice}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink-charcoal/30 bg-surface-paper px-3.5 py-2 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All 1-Min Splices</span>
          </button>

          <span className="rounded-lg border border-ink-charcoal/25 bg-surface-paper px-3 py-1.5 font-mono text-xs font-bold text-brand-rust">
            Splice #{String(activeSplice.number).padStart(2, '0')} /{' '}
            {QUICK_SPLICES.length} &middot; {PILLAR_LABELS[activeSplice.pillar]}
          </span>
        </div>

        {/* Phase 1: Pre-Splice Vocabulary & Brief */}
        {phase === 'vocab_primer' ? (
          <section
            aria-label="Pre-splice vocabulary and briefing"
            className="space-y-5 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 sm:p-7"
          >
            <div>
              <p className="font-mono text-xs font-bold text-brand-rust uppercase">
                1-Minute Quick Splice &middot; Pre-Read Vocab
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl">
                {activeSplice.title}
              </h1>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-ink-charcoal/85">
                {activeSplice.overview}
              </p>
            </div>

            <div className="rounded-xl border border-ink-charcoal/20 bg-surface-cream/60 p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-brand-rust" aria-hidden="true" />
                <h2 className="font-display text-base font-extrabold text-ink-charcoal">
                  Key Words Before You Start the Clock
                </h2>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {preVocabItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-ink-charcoal/20 bg-surface-paper p-3"
                  >
                    <p className="font-display text-sm font-extrabold text-ink-charcoal">
                      {item.term}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-ink-charcoal/85">
                      {item.simpleDefinition}
                    </p>
                    <p className="mt-1.5 text-[11px] font-semibold text-brand-rust">
                      Watch for: {item.watchFor}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-charcoal/15 pt-4">
              <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-ink-charcoal/80">
                <Timer className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                <span>
                  Goal: {activeSplice.targetSeconds}s &middot; Up to{' '}
                  {activeSplice.xpReward + SPEED_BONUS_XP} XP
                </span>
              </p>
              <button
                type="button"
                onClick={handleStartSprint}
                className="arcade-press inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#282D2C] hover:bg-brand-rust"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Start 60-Second Sprint</span>
              </button>
            </div>
          </section>
        ) : null}

        {/* Phase 2: 60-Second Sprint Exhibit & Forensic Call */}
        {phase === 'sprint' ? (
          <section
            aria-label="Active 60-second sprint"
            className="space-y-5 rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-brand-coral uppercase">
                  Active Sprint
                </p>
                <h1 className="font-display text-xl font-extrabold text-surface-paper sm:text-2xl">
                  {activeSplice.title}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setPaused((prev) => !prev);
                  }}
                  aria-label={paused ? 'Resume timer' : 'Pause timer'}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-surface-cream/25 bg-surface-slate px-3.5 py-2 text-xs font-bold text-surface-cream hover:border-brand-coral"
                >
                  {paused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
                <span
                  aria-live="off"
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 font-mono text-sm font-extrabold ${
                    secondsLeft <= 15
                      ? 'border-brand-coral bg-brand-rust text-white'
                      : 'border-surface-cream/25 bg-surface-slate text-surface-paper'
                  }`}
                >
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>0:{String(secondsLeft).padStart(2, '0')}</span>
                </span>
              </div>
            </div>

            <div
              className="h-2 w-full overflow-hidden rounded-full bg-surface-slate"
              role="progressbar"
              aria-valuenow={timerPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Seconds remaining"
            >
              <div
                className={`h-full transition-all duration-300 ${
                  secondsLeft <= 15 ? 'bg-brand-coral' : 'bg-brand-primary'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>

            {/* Paper Forensic Exhibit */}
            <div className="preserve-paper rounded-xl border-2 border-ink-charcoal bg-[#FFFDF9] p-4 text-ink-charcoal sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-charcoal/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-rust" aria-hidden="true" />
                  <h2 className="font-display text-base font-extrabold text-ink-charcoal">
                    {activeSplice.exhibitTitle}
                  </h2>
                </div>
                <span className="font-mono text-[11px] font-bold text-ink-charcoal/70">
                  {activeSplice.exhibitSubtitle}
                </span>
              </div>

              <dl className="mt-3 divide-y divide-ink-charcoal/10 text-xs sm:text-sm">
                {activeSplice.exhibitRows.map((row) => (
                  <div
                    key={row.label}
                    className={`flex flex-col gap-0.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                      row.highlight
                        ? '-mx-2 rounded-lg bg-[#FAF0DC] px-2 font-bold'
                        : ''
                    }`}
                  >
                    <dt className="font-mono text-xs text-ink-charcoal/75">
                      {row.label}
                    </dt>
                    <dd
                      className={`font-mono text-xs sm:text-right sm:text-sm ${
                        row.highlight ? 'font-extrabold text-brand-rust' : 'text-ink-charcoal'
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Question Options */}
            <fieldset
              role="radiogroup"
              aria-labelledby="quick-splice-question"
              className="space-y-3"
            >
              <legend
                id="quick-splice-question"
                className="font-display text-lg font-extrabold text-surface-paper"
              >
                {activeSplice.questionPrompt}
              </legend>
              <div className="grid grid-cols-1 gap-2.5">
                {activeSplice.options.map((opt, idx) => {
                  const chosen = selectedOptionId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-sm transition-colors ${
                        chosen
                          ? 'border-brand-coral bg-brand-primary text-white font-bold'
                          : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral/70'
                      }`}
                    >
                      <input
                        type="radio"
                        name="quick-splice-answer"
                        value={opt.id}
                        checked={chosen}
                        onChange={() => {
                          playUiClick();
                          setSelectedOptionId(opt.id);
                        }}
                        className="h-4 w-4 accent-brand-coral"
                      />
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-xs font-extrabold ${
                          chosen
                            ? 'bg-white text-brand-primary'
                            : 'bg-ink-charcoal text-brand-coral'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-surface-cream/75">
                {secondsLeft === 0
                  ? 'Time expired, you can still lock in an answer to review the takeaway.'
                  : 'Finish under 60s for +25 XP speed bonus.'}
              </p>
              <button
                type="button"
                disabled={!selectedOptionId}
                onClick={handleLockAnswer}
                className="arcade-press inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-coral px-6 py-2.5 text-sm font-extrabold text-ink-charcoal hover:bg-surface-paper disabled:opacity-45"
              >
                <Target className="h-4 w-4" aria-hidden="true" />
                <span>Lock In Answer</span>
              </button>
            </div>
          </section>
        ) : null}

        {/* Phase 3: Instant Verdict & Improvement Tip */}
        {phase === 'result' && lastResult ? (
          <section
            aria-label="Quick splice verdict"
            className="space-y-5 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 sm:p-7"
          >
            <div
              role="status"
              className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border-2 p-4 ${
                lastResult.correct
                  ? 'border-semantic-verified bg-semantic-verified/10'
                  : 'border-brand-rust bg-brand-rust/10'
              }`}
            >
              <div className="flex items-start gap-3">
                {lastResult.correct ? (
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-semantic-verified"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="mt-0.5 h-6 w-6 shrink-0 text-brand-rust"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-ink-charcoal">
                    {lastResult.correct ? 'Right Call' : 'Logged for Review'}
                  </h1>
                  <p className="mt-0.5 font-mono text-xs font-bold text-ink-charcoal/80">
                    Solved in {lastResult.durationSec}s
                    {lastResult.speedBonus ? ' (+25 XP Speed Bonus)' : ''}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-ink-charcoal px-3 py-1.5 font-mono text-xs font-extrabold text-brand-coral">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>+{lastResult.xpEarned} XP</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-ink-charcoal/20 bg-surface-cream/50 p-4">
                <p className="font-mono text-[11px] font-bold text-ink-charcoal/70 uppercase">
                  Your Pick
                </p>
                <p className="mt-1 text-sm font-bold text-ink-charcoal">
                  {lastResult.selectedLabel}
                </p>
              </div>
              <div className="rounded-xl border border-semantic-verified/40 bg-semantic-verified/5 p-4">
                <p className="font-mono text-[11px] font-bold text-semantic-verified uppercase">
                  Correct Forensic Call
                </p>
                <p className="mt-1 text-sm font-bold text-ink-charcoal">
                  {lastResult.correctLabel}
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-ink-charcoal/20 bg-[#FAF0DC] p-4 text-sm text-ink-charcoal">
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-rust uppercase">
                  Why This Matters
                </p>
                <p className="mt-1 leading-relaxed">{activeSplice.explanation}</p>
              </div>
              <div className="border-t border-ink-charcoal/15 pt-3">
                <p className="font-mono text-[11px] font-bold text-brand-rust uppercase">
                  How to Improve
                </p>
                <p className="mt-1 leading-relaxed">
                  {activeSplice.improvementTip}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openSplice(nextAfterActive)}
                className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2.5 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
              >
                <span>Next 1-Min Splice</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <Link
                href={`/cases/${activeSplice.linkedCaseSlug}`}
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-2.5 text-xs font-extrabold text-ink-charcoal uppercase hover:bg-brand-coral/25"
              >
                <span>
                  Play Full Case #{String(activeSplice.linkedCaseNumber).padStart(2, '0')}
                </span>
              </Link>

              <Link
                href="/dashboard?tab=report"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink-charcoal/30 bg-white px-4 py-2.5 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
              >
                <span>Open Progress Report</span>
              </Link>

              {!lastResult.correct ? (
                <button
                  type="button"
                  onClick={() => openSplice(activeSplice)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink-charcoal/30 bg-white px-4 py-2.5 text-xs font-bold text-brand-rust hover:border-brand-rust"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry Splice</span>
                </button>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brand-coral uppercase">
              <Timer className="h-4 w-4" aria-hidden="true" />
              <span>1-Minute Forensic Drills</span>
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-surface-paper sm:text-4xl">
              Quick Case Splices
            </h1>
            <p className="mt-1.5 max-w-[60ch] text-sm text-surface-cream/85">
              Fast 60-second snapshots of real fraud patterns. Read the vocab
              primer first, inspect one exhibit, and make the forensic call.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-surface-cream/15 pt-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                Splices Cleared
              </p>
              <p className="font-mono text-2xl font-extrabold text-surface-paper">
                {clearedCount}/{QUICK_SPLICES.length}
              </p>
            </div>
            <div className="border-l border-surface-cream/15 pl-4">
              <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                Splice XP
              </p>
              <p className="font-mono text-2xl font-extrabold text-surface-paper">
                {totalQuickXp.toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSplice(nextUnfinishedSplice)}
              className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Start Next Splice</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'All 12 Splices'],
            ['business_accounting', 'Business & Accounting'],
            ['personal_finance', 'Personal Finance'],
            ['investment', 'Investment Fraud'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => {
              playUiClick();
              setPillarFilter(val);
            }}
            className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              pillarFilter === val
                ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                : 'border-ink-charcoal/25 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 12 Splice Cards */}
      <section
        aria-label="Quick case splices list"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        {filteredSplices.map((splice) => {
          const result = quickResults[splice.id];
          const status = result?.correct
            ? 'cleared'
            : result?.completed
              ? 'review'
              : 'new';

          return (
            <article
              key={splice.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-brand-rust">
                    #{String(splice.number).padStart(2, '0')} &middot; 60s
                  </span>
                  {status === 'cleared' ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-semantic-verified/40 bg-semantic-verified/10 px-2 py-0.5 font-mono text-[11px] font-bold text-semantic-verified">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Cleared</span>
                    </span>
                  ) : status === 'review' ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-brand-rust/40 bg-brand-rust/10 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-rust">
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                      <span>Retry</span>
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] font-bold text-ink-charcoal/65">
                      {splice.xpReward} XP
                    </span>
                  )}
                </div>

                <h2 className="font-display text-lg font-extrabold leading-snug text-ink-charcoal">
                  {splice.title}
                </h2>
                <p className="text-xs leading-relaxed text-ink-charcoal/80">
                  {splice.overview}
                </p>

                <p className="font-mono text-[11px] text-ink-charcoal/70">
                  {PILLAR_LABELS[splice.pillar]} &middot; Full Case #
                  {String(splice.linkedCaseNumber).padStart(2, '0')}
                </p>
              </div>

              <div className="flex items-center gap-2 border-t border-ink-charcoal/15 pt-3">
                <button
                  type="button"
                  onClick={() => openSplice(splice)}
                  className={`arcade-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-ink-charcoal px-4 py-2 text-xs font-extrabold uppercase ${
                    status === 'cleared'
                      ? 'bg-surface-cream text-ink-charcoal hover:bg-brand-coral/30'
                      : 'bg-brand-primary text-white hover:bg-brand-rust'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{status === 'cleared' ? 'Play Again' : 'Start 1-Min'}</span>
                </button>
                <Link
                  href={`/cases/${splice.linkedCaseSlug}`}
                  onClick={() => playUiClick()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-ink-charcoal/30 bg-white px-3 py-2 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
                >
                  Full Case
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
