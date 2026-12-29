'use client';

import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  Flame,
  FolderOpen,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Star,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import {
  ALL_CASES,
  CYBER_VECTOR_LABELS,
  PILLAR_LABELS,
  TIER_LABELS,
} from '@/data/cases';
import {
  INVESTIGATION_MODE_META,
  getCaseInvestigationMode,
} from '@/data/cases/caseModes';
import {
  computeCaseProgressPercent,
  loadAllCaseDrafts,
} from '@/lib/caseDraftStorage';
import { playUiClick } from '@/lib/gameAudio';
import {
  CASE_PASS_ACCURACY_PERCENT,
  getDetectiveRankSummary,
  isCaseClearedPassing,
} from '@/lib/ranks';
import { getCaseMaxReward } from '@/lib/recommendations';
import type { DifficultyTier, FraudPillar, InvestigationMode } from '@/types';

type ModeFilter = 'all' | 'replay_boost' | InvestigationMode;

function subscribeUrlNoop(): () => void {
  return () => {};
}

function getServerPillar(): 'all' | FraudPillar {
  return 'all';
}

function getClientPillar(): 'all' | FraudPillar {
  if (typeof window === 'undefined') return 'all';
  const pillar = new URLSearchParams(window.location.search).get('pillar');
  if (
    pillar === 'business_accounting' ||
    pillar === 'personal_finance' ||
    pillar === 'investment'
  ) {
    return pillar;
  }
  return 'all';
}

export function CaseHqClient() {
  const { store, isHydrated } = usePlayer();
  const [tierFilter, setTierFilter] = useState<'all' | DifficultyTier>('all');
  const urlPillar = useSyncExternalStore(
    subscribeUrlNoop,
    getClientPillar,
    getServerPillar,
  );
  const [pillarOverride, setPillarOverride] = useState<'all' | FraudPillar | null>(null);
  const pillarFilter = pillarOverride ?? urlPillar;
  const setPillarFilter = (val: 'all' | FraudPillar) => setPillarOverride(val);
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');
  const [showModeFilters, setShowModeFilters] = useState(false);
  const [hardcoreLaunch, setHardcoreLaunch] = useState(false);
  const [query, setQuery] = useState('');

  const drafts = useMemo(() => {
    if (!isHydrated) return {};
    return loadAllCaseDrafts();
  }, [isHydrated]);

  const progressMap = useMemo(
    () => (isHydrated ? store.caseProgress : {}),
    [isHydrated, store.caseProgress],
  );

  const rankSummary = useMemo(
    () => getDetectiveRankSummary(progressMap),
    [progressMap],
  );

  const recommendedCase = useMemo(() => {
    const activeDraftCase = ALL_CASES.find(
      (c) =>
        isHydrated &&
        drafts[c.id] !== undefined &&
        progressMap[c.id]?.status !== 'completed',
    );
    if (activeDraftCase) {
      return { caseDef: activeDraftCase, isResume: true };
    }
    const nextUnclean = ALL_CASES.find(
      (c) => !isCaseClearedPassing(progressMap[c.id]),
    );
    return {
      caseDef: nextUnclean ?? ALL_CASES[0]!,
      isResume: false,
    };
  }, [drafts, isHydrated, progressMap]);

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CASES.filter((c) => {
      if (tierFilter !== 'all' && c.difficulty !== tierFilter) return false;
      if (pillarFilter !== 'all' && c.fraudPillar !== pillarFilter) return false;

      if (modeFilter === 'replay_boost') {
        const prog = progressMap[c.id];
        const maxReward = getCaseMaxReward(c);
        if (!prog || prog.status !== 'completed' || prog.bestScore >= maxReward) {
          return false;
        }
      } else if (
        modeFilter !== 'all' &&
        getCaseInvestigationMode(c.id) !== modeFilter
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        c.title,
        `case ${c.caseNumber}`,
        `case #${c.caseNumber}`,
        PILLAR_LABELS[c.fraudPillar],
        TIER_LABELS[c.difficulty],
        INVESTIGATION_MODE_META[getCaseInvestigationMode(c.id)].label,
        ...c.fraudSubTypes,
        ...c.cyberVectors.map((v) => CYBER_VECTOR_LABELS[v]),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [tierFilter, pillarFilter, modeFilter, query, progressMap]);

  const resetFilters = () => {
    playUiClick();
    setTierFilter('all');
    setPillarFilter('all');
    setModeFilter('all');
    setQuery('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Slim Case HQ Command Header */}
      <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brand-coral uppercase">
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                <span>Case HQ &middot; {ALL_CASES.length} Cases</span>
              </span>
              <span className="font-mono text-xs text-surface-cream/75">
                {CASE_PASS_ACCURACY_PERCENT}%+ clears a case
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-surface-paper sm:text-4xl">
              Pick a Case
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href={`/cases/${recommendedCase.caseDef.slug}`}
                onClick={() => playUiClick()}
                className="arcade-press inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
              >
                <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>
                  {recommendedCase.isResume
                    ? `Resume #${String(recommendedCase.caseDef.caseNumber).padStart(2, '0')}`
                    : `Quick Play #${String(recommendedCase.caseDef.caseNumber).padStart(2, '0')}`}
                </span>
              </Link>

              <button
                type="button"
                aria-pressed={hardcoreLaunch}
                onClick={() => {
                  playUiClick();
                  setHardcoreLaunch((prev) => !prev);
                }}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold uppercase transition-colors ${
                  hardcoreLaunch
                    ? 'border-brand-coral bg-brand-rust text-white'
                    : 'border-surface-cream/25 bg-surface-slate text-brand-coral hover:border-brand-coral'
                }`}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {hardcoreLaunch ? 'Hardcore 1.5x ON' : 'Hardcore 1.5x'}
                </span>
              </button>

              <Link
                href="/quick-cases"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-brand-coral/50 bg-surface-slate px-3.5 py-2 text-xs font-bold text-surface-paper hover:border-brand-coral"
              >
                <Timer className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
                <span>1-Min Splices</span>
              </Link>

              <Link
                href="/guide"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-surface-cream/25 px-3.5 py-2 text-xs font-bold text-surface-cream hover:border-brand-coral"
              >
                Rules &amp; Guide
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 border-t border-surface-cream/15 pt-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-brand-coral">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Lv.{rankSummary.level} &middot; {rankSummary.rankName}
                </span>
              </p>
              <p className="mt-0.5 font-mono text-xl font-extrabold text-surface-paper">
                {rankSummary.totalXp.toLocaleString()} XP
              </p>
            </div>

            <div className="border-l border-surface-cream/15 pl-5">
              <p className="font-mono text-xs font-bold text-brand-coral">Solved</p>
              <p className="mt-0.5 font-mono text-xl font-extrabold text-surface-paper">
                {rankSummary.clearedCasesCount}/{ALL_CASES.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Compact Filter Bar */}
      <section
        aria-label="Filter detective cases"
        className="space-y-3 border-b border-ink-charcoal/20 pb-4"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/60"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search cases"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cases, fraud types, or scams..."
              className="min-h-[44px] w-full rounded-xl border-2 border-ink-charcoal bg-surface-paper pl-10 pr-4 text-sm text-ink-charcoal placeholder:text-ink-charcoal/55"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={showModeFilters}
              onClick={() => {
                playUiClick();
                setShowModeFilters((prev) => !prev);
              }}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-colors ${
                showModeFilters || modeFilter !== 'all'
                  ? 'border-brand-rust bg-brand-rust text-white'
                  : 'border-ink-charcoal bg-surface-paper text-ink-charcoal hover:bg-surface-cream'
              }`}
            >
              <span>Filter by Mode</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showModeFilters ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-surface-paper px-3.5 py-2 text-xs font-bold text-ink-charcoal hover:bg-brand-coral/25"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'All Tiers'],
                [1, 'Tier 1'],
                [2, 'Tier 2'],
                [3, 'Tier 3'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={String(val)}
                type="button"
                onClick={() => {
                  playUiClick();
                  setTierFilter(val);
                }}
                className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  tierFilter === val
                    ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                    : 'border-ink-charcoal/25 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playUiClick();
                setPillarFilter('all');
              }}
              className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                pillarFilter === 'all'
                  ? 'border-brand-primary bg-brand-primary text-white'
                  : 'border-ink-charcoal/25 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
              }`}
            >
              All Tracks
            </button>
            {(
              [
                ['business_accounting', 'Business & Accounting'],
                ['personal_finance', 'Personal Finance'],
                ['investment', 'Investment Fraud'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  playUiClick();
                  setPillarFilter(key);
                }}
                className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  pillarFilter === key
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-ink-charcoal/25 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {showModeFilters ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {(
              [
                ['all', 'All Modes'],
                ['suspect_interrogation', 'Suspect Statements'],
                ['timeline_board', 'Timeline Crime Board'],
                ['cyber_forensics', 'Cyber & Math Trace'],
                ['document_audit', 'Document Audit'],
                ['replay_boost', 'Replay for +XP'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  playUiClick();
                  setModeFilter(key);
                }}
                className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                  modeFilter === key
                    ? 'border-brand-rust bg-brand-rust text-white'
                    : 'border-ink-charcoal/25 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {/* Clean Scannable Case Cards */}
      {filteredCases.length === 0 ? (
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-brand-rust" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-extrabold text-ink-charcoal">
            No matching cases
          </h2>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-brand-rust px-5 py-2 text-xs font-bold text-white uppercase"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Case dossiers"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredCases.map((c) => {
            const progress = progressMap[c.id];
            const draft = isHydrated ? drafts[c.id] ?? null : null;
            const isCompleted = progress?.status === 'completed';
            const clearedPassing = isCaseClearedPassing(progress);
            const progressPct = computeCaseProgressPercent(c, draft, progress);
            const hasDraft = !isCompleted && draft !== null;
            const maxReward = getCaseMaxReward(c);
            const estMinutes = Math.max(3, Math.round(c.targetTimeSec / 60));

            return (
              <article
                key={c.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink-charcoal bg-[#FAF0DC] transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b-2 border-ink-charcoal bg-ink-charcoal px-4 py-2 text-xs text-surface-cream">
                    <span className="font-mono font-extrabold text-brand-coral">
                      FILE #{String(c.caseNumber).padStart(2, '0')} &middot; TIER{' '}
                      {c.difficulty}
                    </span>
                    <span
                      className="inline-flex items-center gap-0.5 text-brand-coral"
                      aria-label={`Difficulty ${c.difficulty} of 3`}
                    >
                      {[1, 2, 3].map((lvl) => (
                        <Star
                          key={lvl}
                          className={`h-3.5 w-3.5 ${
                            lvl <= c.difficulty ? 'fill-current' : 'opacity-30'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  </div>

                  <div className="space-y-2.5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-brand-rust">
                        {PILLAR_LABELS[c.fraudPillar]}
                      </span>
                      {isCompleted ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                            clearedPassing
                              ? 'border-semantic-verified bg-semantic-verified/15 text-semantic-verified'
                              : 'border-brand-rust bg-brand-rust/15 text-brand-rust'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {clearedPassing
                              ? `Closed • ${progress.bestScore} XP`
                              : `Retry • ${progress.bestScore} XP`}
                          </span>
                        </span>
                      ) : hasDraft ? (
                        <span className="rounded-md bg-brand-primary px-2 py-0.5 font-mono text-[10px] font-extrabold text-white uppercase">
                          In Progress &middot; {progressPct}%
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] font-bold text-ink-charcoal/55 uppercase">
                          New
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-extrabold leading-snug text-ink-charcoal">
                      {c.title}
                    </h2>

                    <p className="font-mono text-xs font-bold text-ink-charcoal/85">
                      ~{estMinutes}m &middot; {c.documents.length} Exhibits &middot;{' '}
                      <span className="text-brand-rust">{maxReward} XP</span>
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {c.cyberVectors.map((vec) => (
                        <span
                          key={vec}
                          className="rounded-md border border-ink-charcoal/20 bg-surface-paper px-2 py-0.5 text-[11px] font-medium text-ink-charcoal"
                        >
                          {CYBER_VECTOR_LABELS[vec]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-ink-charcoal/20 bg-surface-paper px-4 py-3">
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-surface-cream"
                    role="progressbar"
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${c.title} progress`}
                  >
                    <div
                      className={`h-full transition-all ${
                        progressPct === 100
                          ? 'bg-semantic-verified'
                          : 'bg-brand-primary'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <Link
                    href={
                      hardcoreLaunch
                        ? `/cases/${c.slug}?mode=hardcore`
                        : `/cases/${c.slug}`
                    }
                    onClick={() => playUiClick()}
                    aria-label={`${c.title}: ${
                      isCompleted
                        ? 'Replay Case'
                        : hasDraft
                          ? `Resume Case (${progressPct}%)`
                          : 'Play Case'
                    }`}
                    className={`arcade-press flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-ink-charcoal px-4 py-2 text-xs font-extrabold tracking-wide uppercase ${
                      hasDraft
                        ? 'bg-brand-primary text-white hover:bg-brand-rust'
                        : isCompleted
                          ? 'bg-surface-cream text-ink-charcoal hover:bg-brand-coral/35'
                          : 'bg-brand-rust text-white hover:bg-brand-primary'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>
                      {isCompleted
                        ? 'Replay'
                        : hasDraft
                          ? `Resume (${progressPct}%)`
                          : 'Play Case'}
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
