'use client';

import Link from 'next/link';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  PlayCircle,
  RotateCcw,
  Star,
  Trophy,
} from 'lucide-react';
import { useMemo } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { ALL_CASES, PILLAR_LABELS } from '@/data/cases';
import {
  computeCaseProgressPercent,
  loadAllCaseDrafts,
} from '@/lib/caseDraftStorage';
import {
  CASE_PASS_ACCURACY_PERCENT,
  getDetectiveRankSummary,
  isCaseClearedPassing,
} from '@/lib/ranks';
import type { FraudPillar } from '@/types';

export function MetricsDashboardClient() {
  const { store, isHydrated } = usePlayer();

  const drafts = useMemo(() => {
    if (!isHydrated) return {};
    return loadAllCaseDrafts();
  }, [isHydrated]);

  const rankSummary = useMemo(
    () =>
      isHydrated
        ? getDetectiveRankSummary(store.caseProgress)
        : getDetectiveRankSummary({}),
    [isHydrated, store.caseProgress],
  );

  const pillarStats = useMemo(() => {
    const pillars: FraudPillar[] = [
      'business_accounting',
      'personal_finance',
      'investment',
    ];
    return pillars.map((pillar) => {
      const cases = ALL_CASES.filter((c) => c.fraudPillar === pillar);
      const cleared = isHydrated
        ? cases.filter((c) => isCaseClearedPassing(store.caseProgress[c.id])).length
        : 0;
      const pct = cases.length > 0 ? Math.round((cleared / cases.length) * 100) : 0;
      return { pillar, label: PILLAR_LABELS[pillar], cleared, total: cases.length, pct };
    });
  }, [isHydrated, store.caseProgress]);

  const metrics = store.metrics;

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6 sm:py-10">
      {/* Detective Rank & Stats Header */}
      <section className="rounded-3xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream shadow-[6px_6px_0_#CF5F32] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-coral px-3 py-1 text-xs font-extrabold text-ink-charcoal uppercase">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Detective Career Stats</span>
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-surface-cream sm:text-4xl">
              {isHydrated && store.player?.alias
                ? store.player.alias
                : 'Detective'}{' '}
              &bull; {rankSummary.rankName}
            </h1>
            <p className="mt-1 text-sm text-surface-cream/80">
              {rankSummary.clearedCasesCount} of {ALL_CASES.length} cases cleared at{' '}
              {CASE_PASS_ACCURACY_PERCENT}%+ accuracy.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-brand-coral/50 bg-surface-slate px-4 py-3">
              <p className="flex items-center gap-1 text-[11px] font-bold text-brand-coral uppercase">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Total XP</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-white">
                {rankSummary.totalXp.toLocaleString()}
              </p>
            </div>
            <Link
              href="/certification"
              className="flex flex-col justify-center rounded-2xl border border-brand-coral/50 bg-brand-primary px-4 py-3 text-white transition-colors hover:bg-brand-rust"
            >
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Certification</span>
              </p>
              <p className="mt-1 font-display text-base font-extrabold">
                {isHydrated && store.certification.passed
                  ? 'Certified ✓'
                  : '80% Exam Ready →'}
              </p>
            </Link>
          </div>
        </div>

        {/* KPI Row */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-surface-slate p-4">
            <p className="flex items-center gap-1 text-xs font-bold text-brand-coral uppercase">
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Case Starts</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-white">
              {isHydrated ? metrics.casesStarted : 0}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-surface-slate p-4">
            <p className="flex items-center gap-1 text-xs font-bold text-brand-coral uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Completions</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-white">
              {isHydrated ? metrics.casesCompleted : 0}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-surface-slate p-4">
            <p className="flex items-center gap-1 text-xs font-bold text-brand-coral uppercase">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Avg Duration</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-white">
              {isHydrated ? `${metrics.averageCaseDurationSec}s` : '0s'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-surface-slate p-4">
            <p className="flex items-center gap-1 text-xs font-bold text-brand-coral uppercase">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replays</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-white">
              {isHydrated ? metrics.replayCount : 0}
            </p>
          </div>
        </div>
      </section>

      {/* Pillar Mastery Progress Bars */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {pillarStats.map((ps) => (
          <div
            key={ps.pillar}
            className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C]"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold text-ink-charcoal">
                {ps.label}
              </h2>
              <span className="font-mono text-xs font-extrabold text-brand-rust">
                {ps.cleared} / {ps.total}
              </span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full border border-ink-charcoal/30 bg-surface-cream">
              <div
                className="h-full bg-brand-primary transition-all"
                style={{ width: `${ps.pct}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      {/* Compact Case Log */}
      <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold text-ink-charcoal">
            Case Log ({ALL_CASES.length} Files)
          </h2>
          <Link
            href="/cases"
            className="rounded-xl bg-brand-rust px-4 py-2 text-xs font-bold text-white hover:bg-[#8B2F22]"
          >
            Back to Case HQ
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-ink-charcoal text-brand-rust">
                <th className="py-2 pr-3">Case</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Stars</th>
                <th className="py-2 pr-3">Best Score</th>
                <th className="py-2 pr-3">Replays</th>
                <th className="py-2">Last Time</th>
              </tr>
            </thead>
            <tbody>
              {ALL_CASES.map((c) => {
                const stat = isHydrated ? metrics.perCaseStats[c.id] : undefined;
                const prog = isHydrated ? store.caseProgress[c.id] : undefined;
                const draft = isHydrated ? drafts[c.id] ?? null : null;
                const pct = computeCaseProgressPercent(c, draft, prog);
                const cleared = isCaseClearedPassing(prog);

                return (
                  <tr key={c.id} className="border-b border-ink-charcoal/15">
                    <td className="py-2.5 pr-3 font-semibold">
                      <Link
                        href={`/cases/${c.slug}`}
                        className="hover:text-brand-rust hover:underline"
                      >
                        {c.title}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3">
                      {prog?.status === 'completed' ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            cleared
                              ? 'bg-semantic-verified/15 text-semantic-verified'
                              : 'bg-brand-rust/15 text-brand-rust'
                          }`}
                        >
                          {cleared ? 'Cleared ✓' : 'Below 70%'}
                        </span>
                      ) : pct > 0 ? (
                        <span className="rounded-full bg-brand-coral/30 px-2 py-0.5 font-mono text-[11px] font-bold text-ink-charcoal">
                          {pct}% Saved
                        </span>
                      ) : (
                        <span className="text-xs text-ink-charcoal/55">New</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-0.5 text-brand-primary">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              (prog?.bestStars ?? 0) >= n
                                ? 'fill-current'
                                : 'opacity-25'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {stat?.bestScore ?? 0}
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{stat?.replays ?? 0}</td>
                    <td className="py-2.5 font-mono">
                      {stat?.lastDurationSec ?? 0}s
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
