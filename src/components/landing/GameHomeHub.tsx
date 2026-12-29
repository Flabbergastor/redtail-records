'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Crown,
  Flame,
  Play,
  ShieldCheck,
  Timer,
  Trophy,
} from 'lucide-react';
import { useMemo, useSyncExternalStore } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  LOGO_ALT,
  LOGO_PATH,
} from '@/config/brand';
import { ALL_CASES, PILLAR_LABELS } from '@/data/cases';
import {
  INVESTIGATION_MODE_META,
  getCaseInvestigationMode,
} from '@/data/cases/caseModes';
import { getCurrentBiWeeklyDrop } from '@/data/events/challengesAndDrops';
import { computeSolveStreak, getPlayerAchievements } from '@/lib/achievements';
import {
  computeCaseProgressPercent,
  loadAllCaseDrafts,
} from '@/lib/caseDraftStorage';
import {
  getBonusChallengeXp,
  getCosmeticsSnapshot,
  getEquippedAccessories,
  getServerCosmeticsSnapshot,
  subscribeToCosmetics,
} from '@/lib/cosmetics';
import { playUiClick } from '@/lib/gameAudio';
import {
  getDetectiveRankSummary,
  isCaseClearedPassing,
} from '@/lib/ranks';
import { getRecommendedCases } from '@/lib/recommendations';
import { StartInvestigatingButton } from './StartInvestigatingButton';

export function GameHomeHub() {
  const { store, isHydrated } = usePlayer();
  const cosmetics = useSyncExternalStore(
    subscribeToCosmetics,
    getCosmeticsSnapshot,
    getServerCosmeticsSnapshot,
  );

  const drafts = useMemo(() => {
    if (!isHydrated) return {};
    return loadAllCaseDrafts();
  }, [isHydrated]);

  const progressMap = useMemo(
    () => (isHydrated ? store.caseProgress : {}),
    [isHydrated, store.caseProgress],
  );

  const bonusChallengeXp = useMemo(
    () => getBonusChallengeXp(cosmetics),
    [cosmetics],
  );
  const equipped = useMemo(() => getEquippedAccessories(cosmetics), [cosmetics]);
  const currentDrop = useMemo(() => getCurrentBiWeeklyDrop(), []);

  const rankSummary = useMemo(() => {
    const base = getDetectiveRankSummary(progressMap);
    return {
      ...base,
      totalXp: base.totalXp + bonusChallengeXp,
    };
  }, [progressMap, bonusChallengeXp]);

  const solveStreak = useMemo(
    () => computeSolveStreak(progressMap),
    [progressMap],
  );

  const focalCase = useMemo(() => {
    const active = ALL_CASES.find(
      (c) =>
        Boolean(drafts[c.id]) && progressMap[c.id]?.status !== 'completed',
    );
    if (active) {
      return {
        caseDef: active,
        isResume: true,
        percent: computeCaseProgressPercent(
          active,
          drafts[active.id] ?? null,
          progressMap[active.id],
        ),
        tag: `Resume • ${INVESTIGATION_MODE_META[getCaseInvestigationMode(active.id)].shortLabel}`,
        xpLabel: 'In Progress',
      };
    }

    const firstRec = getRecommendedCases(progressMap, drafts)[0];
    const picked = firstRec?.caseDef ?? ALL_CASES[0]!;
    return {
      caseDef: picked,
      isResume: false,
      percent: 0,
      tag: firstRec?.reasonTag ?? 'Start Here',
      xpLabel: `${firstRec?.maxReward ?? picked.basePoints} XP`,
    };
  }, [drafts, progressMap]);

  const trackMastery = useMemo(() => {
    const pillars = [
      'business_accounting',
      'personal_finance',
      'investment',
    ] as const;
    return pillars.map((pillar) => {
      const cases = ALL_CASES.filter((c) => c.fraudPillar === pillar);
      const solved = cases.filter((c) =>
        isCaseClearedPassing(progressMap[c.id]),
      ).length;
      const pct =
        cases.length > 0 ? Math.round((solved / cases.length) * 100) : 0;
      return {
        pillar,
        label: PILLAR_LABELS[pillar],
        solved,
        total: cases.length,
        pct,
      };
    });
  }, [progressMap]);

  const achievements = useMemo(
    () => getPlayerAchievements(store),
    [store],
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const previewBadges = useMemo(() => {
    const unlockedFirst = [
      ...achievements.filter((a) => a.unlocked),
      ...achievements.filter((a) => !a.unlocked),
    ];
    return unlockedFirst.slice(0, 4);
  }, [achievements]);

  const xpRemaining =
    rankSummary.nextRankXp !== null
      ? Math.max(0, rankSummary.nextRankXp - rankSummary.totalXp)
      : 0;

  return (
    <div className="space-y-5">
      {/* Block 1: Play Console + Compact Player HUD */}
      <section
        aria-label="Detective Game Hub Header"
        className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12"
      >
        {/* Left: Clean Visual Play Card */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4 sm:p-7 lg:col-span-7">
          <div className="flex items-start gap-4">
            <div
              className={`preserve-paper h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white p-1 sm:h-20 sm:w-20 ${equipped.frame.frameClass ?? 'border-2 border-ink-charcoal'}`}
            >
              <Image
                src={LOGO_PATH}
                alt={LOGO_ALT}
                width={80}
                height={80}
                priority
                className="h-full w-full rounded-xl object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-surface-cream px-2 py-0.5 font-mono text-[11px] font-bold text-ink-charcoal">
                  <Crown className="h-3 w-3 text-brand-primary" aria-hidden="true" />
                  <span>{equipped.title.name}</span>
                </span>
                <span className="font-mono text-xs font-extrabold text-brand-rust">
                  {ALL_CASES.length} Cases
                </span>
              </div>
              <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-ink-charcoal sm:text-5xl">
                {BRAND_NAME}
              </h1>
              <p className="mt-1 font-display text-base font-bold text-brand-primary sm:text-lg">
                &ldquo;{BRAND_TAGLINE}&rdquo;
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StartInvestigatingButton />

            <Link
              href="/quick-cases"
              onClick={() => playUiClick()}
              className="arcade-press inline-flex min-h-[54px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-3 text-sm font-extrabold text-ink-charcoal hover:bg-brand-coral/35"
            >
              <Timer className="h-4 w-4 text-brand-rust" aria-hidden="true" />
              <span>1-Min Splices</span>
            </Link>

            <Link
              href="/story"
              onClick={() => playUiClick()}
              className="arcade-press inline-flex min-h-[54px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-white px-4 py-3 text-sm font-bold text-ink-charcoal hover:bg-surface-cream"
            >
              <BookOpen className="h-4 w-4 text-brand-rust" aria-hidden="true" />
              <span>Story</span>
            </Link>

            <Link
              href="/challenges"
              onClick={() => playUiClick()}
              className="arcade-press inline-flex min-h-[54px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-white px-4 py-3 text-sm font-bold text-ink-charcoal hover:bg-surface-cream"
            >
              <Trophy className="h-4 w-4 text-brand-primary" aria-hidden="true" />
              <span>Arena</span>
            </Link>
          </div>
        </div>

        {/* Right: Slim Rank, XP Bar, Streak & Weekly Drop */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-brand-coral uppercase">
                Lv.{rankSummary.level} Detective
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-extrabold text-surface-paper sm:text-3xl">
                {rankSummary.rankName}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-1.5 font-mono text-xs font-extrabold text-white">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>{solveStreak}x Streak</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-surface-paper">
                {rankSummary.totalXp.toLocaleString()} XP
              </span>
              <span className="text-brand-coral">
                {rankSummary.nextRankName
                  ? `${xpRemaining.toLocaleString()} XP to ${rankSummary.nextRankName}`
                  : 'Max Rank'}
              </span>
            </div>
            <div
              className="h-3 w-full overflow-hidden rounded-full bg-surface-slate"
              role="progressbar"
              aria-valuenow={rankSummary.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="XP progress to next rank"
            >
              <div
                className="h-full rounded-full bg-brand-primary transition-all"
                style={{ width: `${rankSummary.progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-surface-cream/15 pt-3 font-mono text-xs">
            <span className="font-bold text-surface-paper">
              Solved: {rankSummary.clearedCasesCount}/{ALL_CASES.length}
            </span>
            <Link
              href="/challenges"
              onClick={() => playUiClick()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-surface-slate px-3 py-2 font-bold text-brand-coral hover:text-white"
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Drop #{currentDrop.dropNumber} ({currentDrop.daysUntilNextDrop}d)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Block 2: 1 Focal Next Case + 3 Fraud Worlds */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
              {focalCase.isResume ? 'Continue Case' : 'Up Next'}
            </h2>
            <Link
              href="/cases"
              onClick={() => playUiClick()}
              className="inline-flex min-h-[44px] items-center px-1 text-xs font-extrabold text-brand-rust underline underline-offset-2"
            >
              All {ALL_CASES.length} Cases
            </Link>
          </div>

          <div className="rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  <span className="font-stamp rounded bg-ink-charcoal px-2 py-0.5 text-brand-coral uppercase">
                    {focalCase.tag}
                  </span>
                  <span className="font-mono text-brand-rust">{focalCase.xpLabel}</span>
                </div>
                <p className="mt-1.5 truncate font-display text-lg font-extrabold text-ink-charcoal">
                  {focalCase.caseDef.title}
                </p>
              </div>

              <Link
                href={`/cases/${focalCase.caseDef.slug}`}
                onClick={() => playUiClick()}
                className="arcade-press inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>
                  {focalCase.isResume ? `Resume (${focalCase.percent}%)` : 'Play Now'}
                </span>
              </Link>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-cream">
              <div
                className="h-full rounded-full bg-brand-primary transition-all"
                style={{ width: `${focalCase.percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3 Fraud Tracks */}
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 lg:col-span-6">
          <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
            3 Fraud Tracks
          </h2>
          <div className="mt-3.5 space-y-3">
            {trackMastery.map((track) => (
              <div key={track.pillar}>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-ink-charcoal">
                  <span>{track.label}</span>
                  <span className="font-mono text-brand-rust">
                    {track.solved}/{track.total}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-cream">
                  <div
                    className="h-full rounded-full bg-semantic-verified transition-all"
                    style={{ width: `${track.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Block 3: Compact Trophy Preview + Full Guide Link */}
      <section
        aria-label="Badges Preview and Full Guide"
        className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper px-5 py-4 lg:flex-row lg:items-center"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-display text-base font-extrabold text-ink-charcoal">
            <ShieldCheck className="h-4 w-4 text-brand-rust" aria-hidden="true" />
            <span>Badges {unlockedCount}/{achievements.length}</span>
          </span>
          {previewBadges.map((badge) => (
            <span
              key={badge.id}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                badge.unlocked
                  ? 'border-semantic-verified bg-semantic-verified/15 text-ink-charcoal'
                  : 'border-ink-charcoal/20 bg-surface-cream/60 text-ink-charcoal/75'
              }`}
            >
              {badge.title}
            </span>
          ))}
        </div>

        <Link
          href="/guide"
          onClick={() => playUiClick()}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-[#FAF0DC] px-4 py-2 text-xs font-extrabold text-ink-charcoal hover:border-brand-primary"
        >
          <span>Full Guide &amp; All Info</span>
          <ArrowRight className="h-3.5 w-3.5 text-brand-rust" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
