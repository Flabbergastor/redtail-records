'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Play,
  Target,
  Timer,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { VocabHoverPreview } from '@/components/ui/VocabHoverPreview';
import { playUiClick } from '@/lib/gameAudio';
import {
  DIAGNOSTIC_PILLAR_LABELS,
  buildLearningProgressReport,
  type PillarMasteryStat,
} from '@/lib/learningReport';
import type { LearningDiagnosticEntry } from '@/types';

type MistakeFilter = 'all' | LearningDiagnosticEntry['source'];

const SOURCE_LABELS: Record<LearningDiagnosticEntry['source'], string> = {
  case: 'Full Case',
  quick_splice: '1-Min Splice',
  certification: 'Cert Exam',
};

function StrengthBadge({ strength }: { strength: PillarMasteryStat['strength'] }) {
  if (strength === 'strong') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-semantic-verified/40 bg-semantic-verified/10 px-2 py-0.5 font-mono text-[11px] font-bold text-semantic-verified">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>Strong</span>
      </span>
    );
  }
  if (strength === 'needs_practice') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-brand-rust/40 bg-brand-rust/10 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-rust">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        <span>Needs Practice</span>
      </span>
    );
  }
  if (strength === 'building') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-ink-charcoal/25 bg-surface-cream px-2 py-0.5 font-mono text-[11px] font-bold text-ink-charcoal">
        <Target className="h-3 w-3" aria-hidden="true" />
        <span>Building</span>
      </span>
    );
  }
  return (
    <span className="font-mono text-[11px] font-bold text-ink-charcoal/65">
      Not Started
    </span>
  );
}

export function LearningProgressReport() {
  const { store, isHydrated } = usePlayer();
  const [sourceFilter, setSourceFilter] = useState<MistakeFilter>('all');

  const report = useMemo(() => buildLearningProgressReport(store), [store]);

  const filteredMistakes = useMemo(() => {
    if (sourceFilter === 'all') return report.mistakes;
    return report.mistakes.filter((m) => m.source === sourceFilter);
  }, [report.mistakes, sourceFilter]);

  if (!isHydrated) {
    return (
      <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6">
        <p className="text-sm font-bold text-ink-charcoal">
          Loading your learning progress report...
        </p>
      </div>
    );
  }

  const hasAnyActivity =
    report.totalCasesAttempted > 0 ||
    report.quickSplicesCompleted > 0 ||
    report.certAttempts > 0 ||
    report.openMistakesCount > 0;

  return (
    <div className="space-y-5">
      {/* Top Diagnostic Summary */}
      <section
        aria-label="Learning progress summary"
        className="grid grid-cols-2 gap-3.5 lg:grid-cols-4"
      >
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
          <p className="font-mono text-[11px] font-bold text-brand-rust uppercase">
            Overall Accuracy
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
            {report.overallAccuracyPercent !== null
              ? `${report.overallAccuracyPercent}%`
              : 'No data yet'}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-charcoal/70">
            Across solved cases &amp; splices
          </p>
        </div>

        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
          <p className="font-mono text-[11px] font-bold text-brand-rust uppercase">
            Cases Cleared
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
            {report.casesCleared} / {report.totalCases}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-charcoal/70">
            70%+ accuracy clears a case
          </p>
        </div>

        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
          <p className="font-mono text-[11px] font-bold text-brand-rust uppercase">
            1-Min Splices
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
            {report.quickSplicesAccurate} / {report.totalQuickSplices}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-charcoal/70">
            {report.quickSplicesCompleted} attempted
          </p>
        </div>

        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
          <p className="font-mono text-[11px] font-bold text-brand-rust uppercase">
            Open Mistakes
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
            {report.openMistakesCount}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-charcoal/70">
            Cleared automatically on retry
          </p>
        </div>
      </section>

      {/* Mastery by Domain + Personalized Action Plan */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section
          aria-label="Mastery by fraud domain"
          className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 lg:col-span-6"
        >
          <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
            Mastery by Domain
          </h2>
          <p className="mt-0.5 text-xs text-ink-charcoal/75">
            Accuracy and open mistakes across each investigation track.
          </p>

          <div className="mt-4 space-y-4">
            {report.pillarStats.map((stat) => (
              <div
                key={stat.pillar}
                className="rounded-xl border border-ink-charcoal/15 bg-surface-cream/40 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold text-ink-charcoal">
                    {stat.label}
                  </span>
                  <StrengthBadge strength={stat.strength} />
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-cream">
                  <div
                    className={`h-full rounded-full transition-all ${
                      stat.strength === 'strong'
                        ? 'bg-semantic-verified'
                        : stat.strength === 'needs_practice'
                          ? 'bg-brand-rust'
                          : 'bg-brand-primary'
                    }`}
                    style={{ width: `${stat.averageAccuracy ?? 0}%` }}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-charcoal/80">
                  <span>
                    Accuracy:{' '}
                    {stat.averageAccuracy !== null
                      ? `${stat.averageAccuracy}%`
                      : 'Not attempted'}
                  </span>
                  <span>
                    Cases {stat.casesCleared}/{stat.totalCases} &middot; Splices{' '}
                    {stat.splicesCleared}/{stat.totalSplices} &middot; Mistakes:{' '}
                    {stat.mistakeCount}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-label="How to improve action plan"
          className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream lg:col-span-6"
        >
          <div className="space-y-4">
            <div>
              <p className="font-mono text-xs font-bold text-brand-coral uppercase">
                How to Improve
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold text-surface-paper">
                {report.improvementPlan.focusPillar
                  ? `Focus Next: ${report.improvementPlan.focusLabel}`
                  : 'Start Your First Diagnostic'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-surface-cream/85">
                {report.improvementPlan.focusPillar
                  ? 'Target these concepts and drills to clear your open mistakes and raise your average accuracy.'
                  : 'Complete a 1-minute splice or full case to generate personalized study recommendations.'}
              </p>
            </div>

            {report.improvementPlan.priorityVocab.length > 0 ? (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-coral uppercase">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vocab Terms to Review</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {report.improvementPlan.priorityVocab.map((term) => (
                    <VocabHoverPreview
                      key={term.id}
                      term={term}
                      variant="chip"
                    />
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-xl border border-surface-cream/15 bg-surface-slate p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-coral uppercase">
                    <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Recommended Lab</span>
                  </p>
                  <p className="mt-1 font-display text-sm font-extrabold text-surface-paper">
                    {report.improvementPlan.recommendedLab.title}
                  </p>
                  <p className="mt-0.5 text-xs text-surface-cream/80">
                    {report.improvementPlan.recommendedLab.reason}
                  </p>
                </div>
                <Link
                  href={report.improvementPlan.recommendedLab.href}
                  onClick={() => playUiClick()}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-brand-primary px-3 py-2 text-xs font-extrabold text-white hover:bg-brand-rust"
                >
                  Open
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
              Recommended Next Drills
            </p>
            {report.improvementPlan.recommendedPractice.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => playUiClick()}
                className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-surface-cream/15 bg-surface-slate/80 px-3.5 py-2.5 text-xs transition-colors hover:border-brand-coral"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-bold text-surface-paper">
                    {item.type === 'quick_splice' ? (
                      <Timer
                        className="h-3.5 w-3.5 shrink-0 text-brand-coral"
                        aria-hidden="true"
                      />
                    ) : (
                      <Play
                        className="h-3.5 w-3.5 shrink-0 text-brand-coral"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.title}</span>
                  </p>
                  <p className="truncate text-[11px] text-surface-cream/70">
                    {item.reason}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-brand-coral"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* What You Got Wrong Log */}
      <section
        aria-label="What you got wrong review log"
        className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-charcoal/15 pb-3.5">
          <div>
            <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
              What You Got Wrong ({report.openMistakesCount})
            </h2>
            <p className="text-xs text-ink-charcoal/75">
              Every missed question from cases, 1-minute splices, and the
              certification exam appears here until you answer it correctly.
            </p>
          </div>

          {report.openMistakesCount > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['case', 'Cases'],
                  ['quick_splice', '1-Min Splices'],
                  ['certification', 'Cert Exam'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setSourceFilter(key);
                  }}
                  className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    sourceFilter === key
                      ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                      : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {!hasAnyActivity ? (
          <div className="mt-4 rounded-xl border border-dashed border-ink-charcoal/30 bg-surface-cream/40 p-6 text-center">
            <ClipboardCheck
              className="mx-auto h-8 w-8 text-brand-rust"
              aria-hidden="true"
            />
            <h3 className="mt-2 font-display text-lg font-extrabold text-ink-charcoal">
              No report entries yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-ink-charcoal/80 sm:text-sm">
              Finish a 1-minute quick splice or full case dossier to see your
              accuracy breakdown, missed answers, and improvement steps.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <Link
                href="/quick-cases"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
              >
                <Timer className="h-4 w-4" aria-hidden="true" />
                <span>Start 1-Min Splice</span>
              </Link>
              <Link
                href="/cases/case-01"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-white px-4 py-2 text-xs font-extrabold text-ink-charcoal uppercase hover:bg-surface-cream"
              >
                <span>Play Case #01</span>
              </Link>
            </div>
          </div>
        ) : report.openMistakesCount === 0 ? (
          <div className="mt-4 rounded-xl border border-semantic-verified/40 bg-semantic-verified/5 p-6 text-center">
            <CheckCircle2
              className="mx-auto h-8 w-8 text-semantic-verified"
              aria-hidden="true"
            />
            <h3 className="mt-2 font-display text-lg font-extrabold text-ink-charcoal">
              Clean Record: 0 Open Mistakes
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-ink-charcoal/80 sm:text-sm">
              You have no unresolved mistakes logged. Try a harder tier case or
              take the 40-question Certification Exam to test your recall.
            </p>
          </div>
        ) : filteredMistakes.length === 0 ? (
          <div className="mt-4 rounded-xl border border-ink-charcoal/20 bg-surface-cream/40 p-5 text-center text-xs font-bold text-ink-charcoal">
            No mistakes recorded under this filter.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredMistakes.map((entry) => (
              <article
                key={entry.id}
                className="rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-ink-charcoal px-2 py-0.5 font-mono text-[10px] font-bold text-brand-coral uppercase">
                        {SOURCE_LABELS[entry.source]}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-brand-rust">
                        {DIAGNOSTIC_PILLAR_LABELS[entry.pillar]}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-extrabold text-ink-charcoal">
                      {entry.sourceTitle}
                    </h3>
                  </div>

                  <Link
                    href={entry.sourceHref}
                    onClick={() => playUiClick()}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg border border-ink-charcoal bg-white px-3 py-1.5 text-xs font-bold text-ink-charcoal hover:bg-brand-primary hover:text-white"
                  >
                    <span>Practice Again</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <p className="mt-2 text-xs font-bold text-ink-charcoal sm:text-sm">
                  {entry.prompt}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-start gap-2 rounded-lg border border-brand-rust/40 bg-white p-2.5 text-xs">
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-rust"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-[10px] font-bold text-brand-rust uppercase">
                        Your Answer
                      </p>
                      <p className="mt-0.5 text-ink-charcoal">
                        {entry.selectedAnswer}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-semantic-verified/40 bg-white p-2.5 text-xs">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-semantic-verified"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-[10px] font-bold text-semantic-verified uppercase">
                        Correct Forensic Call
                      </p>
                      <p className="mt-0.5 text-ink-charcoal">
                        {entry.correctAnswer}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-xs leading-relaxed text-ink-charcoal/90">
                  <p>
                    <strong>Why:</strong> {entry.explanation}
                  </p>
                  <p>
                    <strong>How to Improve:</strong> {entry.improvementTip}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
