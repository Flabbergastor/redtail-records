'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  CloudCheck,
  Crown,
  Flame,
  LayoutDashboard,
  LogOut,
  Play,
  Settings,
  ShieldCheck,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { LOGO_ALT, LOGO_PATH } from '@/config/brand';
import { ALL_CASES, PILLAR_LABELS } from '@/data/cases';
import {
  INVESTIGATION_MODE_META,
  getCaseInvestigationMode,
} from '@/data/cases/caseModes';
import { QUICK_SPLICES } from '@/data/cases/quickSplices';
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
import { buildLearningProgressReport } from '@/lib/learningReport';
import {
  DETECTIVE_RANKS,
  getDetectiveRankSummary,
  isCaseClearedPassing,
} from '@/lib/ranks';
import { getCaseMaxReward, getRecommendedCases } from '@/lib/recommendations';
import { AccountSettingsPanel } from './AccountSettingsPanel';
import { LearningProgressReport } from './LearningProgressReport';
import { LoginGateCard } from './LoginGateCard';

type DashboardTab = 'overview' | 'report' | 'activity' | 'settings';
type CaseLogFilter = 'all' | 'solved' | 'in_progress' | 'unsolved';

function parseDashboardTab(raw: string | null): DashboardTab | null {
  if (raw === 'overview' || raw === 'report' || raw === 'activity' || raw === 'settings') {
    return raw;
  }
  return null;
}

function subscribeDashboardUrl(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener('redtail:url-sync', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('redtail:url-sync', onChange);
  };
}

function getServerDashboardTab(): DashboardTab {
  return 'overview';
}

function getClientDashboardTab(): DashboardTab {
  if (typeof window === 'undefined') return 'overview';
  const params = new URLSearchParams(window.location.search);
  const tabParam = parseDashboardTab(params.get('tab'));
  if (tabParam) return tabParam;
  if (window.location.hash === '#account-settings') return 'settings';
  return 'overview';
}

export function DashboardClient() {
  const { store, isHydrated } = usePlayer();
  const { user, isLoading: isAuthLoading, logout } = useAuth();
  const activeTab = useSyncExternalStore(
    subscribeDashboardUrl,
    getClientDashboardTab,
    getServerDashboardTab,
  );
  const [logFilter, setLogFilter] = useState<CaseLogFilter>('all');
  const [signingOut, setSigningOut] = useState(false);

  const switchTab = (tab: DashboardTab) => {
    playUiClick();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      if (tab !== 'settings') url.hash = '';
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      window.dispatchEvent(new Event('redtail:url-sync'));
    }
  };

  const cosmetics = useSyncExternalStore(
    subscribeToCosmetics,
    getCosmeticsSnapshot,
    getServerCosmeticsSnapshot,
  );

  const progressMap = useMemo(
    () => (isHydrated ? store.caseProgress : {}),
    [isHydrated, store.caseProgress],
  );
  const quickMap = useMemo(
    () => (isHydrated ? store.quickCaseResults ?? {} : {}),
    [isHydrated, store.quickCaseResults],
  );
  const drafts = useMemo(() => {
    if (!isHydrated) return {};
    return loadAllCaseDrafts();
  }, [isHydrated]);

  const bonusXp = useMemo(() => getBonusChallengeXp(cosmetics), [cosmetics]);
  const equipped = useMemo(() => getEquippedAccessories(cosmetics), [cosmetics]);

  const rankSummary = useMemo(() => {
    const base = getDetectiveRankSummary(progressMap, quickMap);
    return {
      ...base,
      totalXp: base.totalXp + bonusXp,
    };
  }, [progressMap, quickMap, bonusXp]);

  const report = useMemo(() => buildLearningProgressReport(store), [store]);

  const solveStreak = useMemo(
    () => computeSolveStreak(progressMap),
    [progressMap],
  );

  const focalMission = useMemo(() => {
    const active = ALL_CASES.find(
      (c) => Boolean(drafts[c.id]) && progressMap[c.id]?.status !== 'completed',
    );
    if (active) {
      return {
        caseDef: active,
        isResume: true,
        pct: computeCaseProgressPercent(
          active,
          drafts[active.id] ?? null,
          progressMap[active.id],
        ),
        maxReward: getCaseMaxReward(active),
      };
    }
    const firstRec = getRecommendedCases(progressMap, drafts)[0];
    const picked = firstRec?.caseDef ?? ALL_CASES[0]!;
    return {
      caseDef: picked,
      isResume: false,
      pct: 0,
      maxReward: firstRec?.maxReward ?? picked.basePoints,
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
      return {
        pillar,
        label: PILLAR_LABELS[pillar],
        solved,
        total: cases.length,
        pct: cases.length > 0 ? Math.round((solved / cases.length) * 100) : 0,
      };
    });
  }, [progressMap]);

  const quickSplicesPreview = useMemo(() => {
    const unplayed = QUICK_SPLICES.filter((s) => !quickMap[s.id]?.correct);
    return (unplayed.length >= 3 ? unplayed : QUICK_SPLICES).slice(0, 3);
  }, [quickMap]);

  const achievements = useMemo(() => getPlayerAchievements(store), [store]);
  const unlockedBadges = achievements.filter((a) => a.unlocked).length;

  const filteredLogCases = useMemo(() => {
    return ALL_CASES.filter((c) => {
      const cleared = isCaseClearedPassing(progressMap[c.id]);
      const hasDraft = !cleared && Boolean(drafts[c.id]);
      if (logFilter === 'solved') return cleared;
      if (logFilter === 'in_progress') return hasDraft;
      if (logFilter === 'unsolved') return !cleared;
      return true;
    });
  }, [logFilter, progressMap, drafts]);

  if (!isHydrated || isAuthLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-8 text-center">
          <p className="font-display text-lg font-bold text-ink-charcoal">
            Checking detective session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginGateCard />;
  }

  const xpRemaining =
    rankSummary.nextRankXp !== null
      ? Math.max(0, rankSummary.nextRankXp - rankSummary.totalXp)
      : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-7">
      {/* Operations Welcome Banner */}
      <section
        aria-label="Detective Account Summary"
        className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`preserve-paper h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-white p-1 sm:h-16 sm:w-16 ${equipped.frame.frameClass ?? 'border-2 border-brand-coral'}`}
            >
              <Image
                src={LOGO_PATH}
                alt={LOGO_ALT}
                width={64}
                height={64}
                className="h-full w-full rounded-xl object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-surface-slate px-2 py-0.5 font-mono text-[11px] font-bold text-brand-coral">
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  <span>{equipped.title.name}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-semantic-verified/20 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                  <CloudCheck className="h-3 w-3" aria-hidden="true" />
                  <span>Cloud Synced</span>
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-extrabold text-surface-paper sm:text-3xl">
                Welcome back,{' '}
                <span className="text-brand-coral">
                  {user.fullName || user.username}
                </span>
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-surface-cream/80">
                <span>
                  {rankSummary.totalXp.toLocaleString()} XP
                  {rankSummary.nextRankName ? ` (${xpRemaining} to next)` : ''}
                </span>
                <span>&middot;</span>
                <span>
                  Lv.{rankSummary.level} {rankSummary.rankName}
                </span>
                <span>&middot;</span>
                <span className="inline-flex items-center gap-1 text-brand-coral">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  {solveStreak}x streak
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/cases/${focalMission.caseDef.slug}`}
              onClick={() => playUiClick()}
              className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>
                {focalMission.isResume
                  ? `Resume Case #${String(focalMission.caseDef.caseNumber).padStart(2, '0')}`
                  : `Start Case #${String(focalMission.caseDef.caseNumber).padStart(2, '0')}`}
              </span>
            </Link>

            <Link
              href="/quick-cases"
              onClick={() => playUiClick()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-surface-cream/25 bg-surface-slate px-4 py-2 text-xs font-bold text-surface-paper hover:border-brand-coral"
            >
              <Timer className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
              <span>1-Min Quick Case</span>
            </Link>

            <button
              type="button"
              disabled={signingOut}
              onClick={() => {
                playUiClick();
                setSigningOut(true);
                void logout().finally(() => setSigningOut(false));
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-brand-coral/40 bg-brand-rust/40 px-3.5 py-2 text-xs font-bold text-surface-paper hover:bg-brand-rust hover:text-white disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="flex flex-wrap gap-2 border-b-2 border-ink-charcoal/15 pb-3"
      >
        {(
          [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            {
              id: 'report',
              label: 'Progress Report',
              icon: ClipboardList,
              count:
                report.openMistakesCount > 0
                  ? report.openMistakesCount
                  : undefined,
            },
            { id: 'activity', label: 'Case Log', icon: Target },
            { id: 'settings', label: 'Account Settings', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => switchTab(tab.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                selected
                  ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                  : 'border-ink-charcoal/20 bg-surface-paper text-ink-charcoal hover:border-ink-charcoal'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              {'count' in tab && tab.count !== undefined ? (
                <span className="rounded bg-brand-coral px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-ink-charcoal">
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' ? (
        <div className="space-y-5">
          {/* 4 Real KPI Cards */}
          <section
            aria-label="Progress Metrics"
            className="grid grid-cols-2 gap-3.5 lg:grid-cols-4"
          >
            <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-rust uppercase">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cases Solved</span>
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
                {rankSummary.clearedCasesCount} / {ALL_CASES.length}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-rust uppercase">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>1-Min Splices</span>
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
                {report.quickSplicesAccurate} / {QUICK_SPLICES.length}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-rust uppercase">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Avg Accuracy</span>
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
                {report.overallAccuracyPercent !== null
                  ? `${report.overallAccuracyPercent}%`
                  : 'N/A'}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-brand-rust uppercase">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Badges Earned</span>
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal">
                {unlockedBadges} / {achievements.length}
              </p>
            </div>
          </section>

          {/* Asymmetric Operations Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Primary Column */}
            <div className="space-y-5 lg:col-span-7">
              <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
                    {focalMission.isResume
                      ? 'Active Investigation'
                      : 'Recommended Next Case'}
                  </h2>
                  <Link
                    href="/cases"
                    onClick={() => playUiClick()}
                    className="inline-flex min-h-[44px] items-center text-xs font-extrabold text-brand-rust underline"
                  >
                    All {ALL_CASES.length} Cases
                  </Link>
                </div>

                <div className="mt-3 rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[11px] font-bold text-brand-rust">
                        {PILLAR_LABELS[focalMission.caseDef.fraudPillar]} &middot;{' '}
                        {focalMission.maxReward} XP
                      </p>
                      <p className="mt-1 font-display text-lg font-extrabold text-ink-charcoal">
                        {focalMission.caseDef.title}
                      </p>
                    </div>
                    <Link
                      href={`/cases/${focalMission.caseDef.slug}`}
                      onClick={() => playUiClick()}
                      className="arcade-press inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>
                        {focalMission.isResume
                          ? `Resume (${focalMission.pct}%)`
                          : 'Play Case'}
                      </span>
                    </Link>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-cream">
                    <div
                      className="h-full rounded-full bg-brand-primary transition-all"
                      style={{ width: `${focalMission.pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {trackMastery.map((track) => (
                    <Link
                      key={track.pillar}
                      href={`/cases?pillar=${track.pillar}`}
                      onClick={() => playUiClick()}
                      className="block rounded-xl border border-ink-charcoal/15 bg-surface-cream/40 px-3.5 py-2.5 transition-colors hover:border-ink-charcoal"
                    >
                      <div className="mb-1 flex items-center justify-between text-xs font-bold text-ink-charcoal">
                        <span>{track.label}</span>
                        <span className="font-mono text-brand-rust">
                          {track.solved}/{track.total} ({track.pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-cream">
                        <div
                          className="h-full rounded-full bg-semantic-verified transition-all"
                          style={{ width: `${track.pct}%` }}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>

              {/* 1-Minute Quick Splices Strip */}
              <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-1.5 font-display text-lg font-extrabold text-ink-charcoal">
                      <Timer className="h-4 w-4 text-brand-rust" aria-hidden="true" />
                      <span>1-Minute Quick Splices</span>
                    </h2>
                    <p className="text-xs text-ink-charcoal/75">
                      Short 60-second drills with vocab upfront and instant feedback.
                    </p>
                  </div>
                  <Link
                    href="/quick-cases"
                    onClick={() => playUiClick()}
                    className="inline-flex min-h-[44px] items-center gap-1 text-xs font-extrabold text-brand-primary underline"
                  >
                    <span>All {QUICK_SPLICES.length} Splices</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {quickSplicesPreview.map((splice) => {
                    const done = quickMap[splice.id]?.correct === true;
                    return (
                      <Link
                        key={splice.id}
                        href={`/quick-cases?splice=${splice.id}`}
                        onClick={() => playUiClick()}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-ink-charcoal/20 bg-surface-cream/50 p-3.5 transition-colors hover:border-brand-primary"
                      >
                        <div>
                          <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                            <span className="text-brand-rust">60s Drill</span>
                            <span className="text-ink-charcoal/70">
                              {done ? 'Cleared' : `${splice.xpReward} XP`}
                            </span>
                          </div>
                          <p className="mt-1 font-display text-sm font-extrabold leading-snug text-ink-charcoal">
                            {splice.title}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-brand-primary">
                          <span>{done ? 'Replay' : 'Launch'}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Secondary Column */}
            <div className="space-y-5 lg:col-span-5">
              {/* Real Detective Rank Ladder (no fabricated leaderboard users) */}
              <section
                aria-label="Detective Rank Ladder"
                className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-1.5 font-display text-lg font-extrabold text-ink-charcoal">
                    <Trophy className="h-4 w-4 text-brand-rust" aria-hidden="true" />
                    <span>Rank Ladder</span>
                  </h2>
                  <span className="font-mono text-xs font-bold text-brand-rust">
                    {rankSummary.totalXp.toLocaleString()} XP
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {DETECTIVE_RANKS.map((tier, idx) => {
                    const reached = rankSummary.totalXp >= tier.minXp;
                    const isCurrent = rankSummary.level === idx + 1;
                    return (
                      <div
                        key={tier.name}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-xs ${
                          isCurrent
                            ? 'border-brand-primary bg-[#FAF0DC] font-bold'
                            : reached
                              ? 'border-semantic-verified/35 bg-semantic-verified/5'
                              : 'border-ink-charcoal/15 bg-white/70 opacity-80'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-extrabold ${
                              isCurrent
                                ? 'bg-brand-primary text-white'
                                : reached
                                  ? 'bg-semantic-verified text-white'
                                  : 'bg-surface-cream text-ink-charcoal'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-ink-charcoal">
                            {tier.name}
                            {isCurrent ? ' (You)' : ''}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-ink-charcoal/75">
                          {tier.minXp.toLocaleString()} XP
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Learning Report Snapshot */}
              <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-1.5 font-display text-base font-extrabold text-surface-paper">
                    <ClipboardList
                      className="h-4 w-4 text-brand-coral"
                      aria-hidden="true"
                    />
                    <span>Learning Report</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchTab('report')}
                    className="inline-flex min-h-[44px] items-center text-xs font-bold text-brand-coral underline"
                  >
                    Full Report
                  </button>
                </div>

                {report.mistakes.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {report.mistakes.slice(0, 2).map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-white/10 bg-surface-slate p-3 text-xs"
                      >
                        <p className="font-mono text-[10px] font-bold text-brand-coral uppercase">
                          Review: {m.sourceTitle}
                        </p>
                        <p className="mt-1 line-clamp-2 text-surface-paper">
                          {m.prompt}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs leading-relaxed text-surface-cream/80">
                    Missed answers from cases, 1-minute splices, and the
                    certification exam are tracked here with improvement steps.
                  </p>
                )}
              </section>

              {/* Certification Exam Card */}
              <section className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5">
                <div>
                  <h2 className="flex items-center gap-1.5 font-display text-base font-extrabold text-ink-charcoal">
                    <Award className="h-4 w-4 text-brand-rust" aria-hidden="true" />
                    <span>Certification Exam</span>
                  </h2>
                  <p className="mt-1 font-mono text-sm font-extrabold text-ink-charcoal">
                    {store.certification.passed
                      ? `Passed (${store.certification.bestScorePercent}%)`
                      : store.certification.attempts > 0
                        ? `Best Attempt: ${store.certification.bestScorePercent}%`
                        : '40-Q Exam + Integrity Pledge'}
                  </p>
                </div>
                <Link
                  href="/certification"
                  onClick={() => playUiClick()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-2 text-xs font-extrabold text-ink-charcoal uppercase hover:bg-brand-primary hover:text-white"
                >
                  <span>Open Certification Exam</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </section>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB: PROGRESS REPORT */}
      {activeTab === 'report' ? <LearningProgressReport /> : null}

      {/* TAB: CASE LOG */}
      {activeTab === 'activity' ? (
        <section
          aria-label="Detective Case Log"
          className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-charcoal/15 pb-3.5">
            <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
              Your Case Log ({filteredLogCases.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All'],
                  ['solved', 'Solved'],
                  ['in_progress', 'In Progress'],
                  ['unsolved', 'Unsolved'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setLogFilter(key);
                  }}
                  className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    logFilter === key
                      ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                      : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-ink-charcoal/20 font-mono text-[11px] text-brand-rust uppercase">
                  <th className="py-2 pr-3">Case</th>
                  <th className="py-2 pr-3">Mode</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Accuracy</th>
                  <th className="py-2 pr-3">Best Score</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogCases.map((c) => {
                  const rec = progressMap[c.id];
                  const cleared = isCaseClearedPassing(rec);
                  const hasDraft = !cleared && Boolean(drafts[c.id]);
                  const hc = cosmetics.hardcoreClearedCaseIds.includes(c.id);
                  const modeShort =
                    INVESTIGATION_MODE_META[getCaseInvestigationMode(c.id)]
                      .shortLabel;

                  return (
                    <tr
                      key={c.id}
                      className="border-b border-ink-charcoal/10 last:border-b-0"
                    >
                      <td className="py-2.5 pr-3 font-bold text-ink-charcoal">
                        {c.title}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-ink-charcoal/80">
                        {modeShort}
                      </td>
                      <td className="py-2.5 pr-3">
                        {cleared ? (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-semantic-verified">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Solved{hc ? ' (HC)' : ''}</span>
                          </span>
                        ) : hasDraft ? (
                          <span className="font-mono text-xs font-bold text-brand-primary">
                            In Progress
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-ink-charcoal/60">
                            New
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-ink-charcoal/85">
                        {typeof rec?.bestAccuracyPercent === 'number'
                          ? `${rec.bestAccuracyPercent}%`
                          : '-'}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs font-bold text-ink-charcoal">
                        {rec?.bestScore ? `${rec.bestScore} XP` : '-'}
                      </td>
                      <td className="py-2.5 text-right">
                        <Link
                          href={`/cases/${c.slug}`}
                          onClick={() => playUiClick()}
                          className="inline-flex min-h-[44px] items-center px-2 font-mono text-xs font-extrabold text-brand-primary underline hover:text-brand-rust"
                        >
                          {cleared ? 'Replay' : hasDraft ? 'Resume' : 'Play'}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* TAB: ACCOUNT SETTINGS */}
      {activeTab === 'settings' ? <AccountSettingsPanel /> : null}
    </div>
  );
}
