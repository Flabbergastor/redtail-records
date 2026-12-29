'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Flame,
  Lock,
  Palette,
  Play,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { LOGO_ALT, LOGO_PATH } from '@/config/brand';
import { PILLAR_LABELS } from '@/data/cases';
import {
  INVESTIGATION_MODE_META,
  getCaseInvestigationMode,
} from '@/data/cases/caseModes';
import {
  evaluateChallenges,
  getCurrentBiWeeklyDrop,
} from '@/data/events/challengesAndDrops';
import {
  computeSolveStreak,
  getPlayerAchievements,
  type AchievementRarity,
} from '@/lib/achievements';
import {
  claimChallengeReward,
  equipAccessory,
  getAccessoriesWithUnlockStatus,
  getBonusChallengeXp,
  getCosmeticsSnapshot,
  getEquippedAccessories,
  getServerCosmeticsSnapshot,
  subscribeToCosmetics,
} from '@/lib/cosmetics';
import {
  RIVAL_PRESETS,
  decodeFriendCode,
  encodeFriendCode,
  type FriendCompareSnapshot,
} from '@/lib/friendCompare';
import { playMechanicSolved, playUiClick } from '@/lib/gameAudio';
import { DEFAULT_DETECTIVE_ALIAS } from '@/lib/privacy';
import { getDetectiveRankSummary } from '@/lib/ranks';
import { getCaseMaxReward } from '@/lib/recommendations';

type ArenaTab = 'challenges' | 'locker' | 'compare';

const RARITY_BADGE: Record<AchievementRarity, string> = {
  Common: 'border-ink-charcoal/25 bg-surface-cream text-ink-charcoal',
  Rare: 'border-brand-primary bg-brand-primary text-white',
  Epic: 'border-brand-rust bg-brand-rust text-white',
  Legendary: 'border-ink-charcoal bg-ink-charcoal text-brand-coral',
};

export function ChallengesHubClient() {
  const { store, isHydrated } = usePlayer();
  const cosmetics = useSyncExternalStore(
    subscribeToCosmetics,
    getCosmeticsSnapshot,
    getServerCosmeticsSnapshot,
  );
  const [activeTab, setActiveTab] = useState<ArenaTab>('challenges');
  const [copiedCode, setCopiedCode] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [comparedFriend, setComparedFriend] =
    useState<FriendCompareSnapshot | null>(RIVAL_PRESETS[0] ?? null);
  const [compareError, setCompareError] = useState<string | null>(null);

  const dropSchedule = useMemo(() => getCurrentBiWeeklyDrop(), []);
  const challenges = useMemo(
    () => evaluateChallenges(store, cosmetics),
    [store, cosmetics],
  );
  const bonusXp = useMemo(() => getBonusChallengeXp(cosmetics), [cosmetics]);

  const rankSummary = useMemo(() => {
    const base = isHydrated
      ? getDetectiveRankSummary(store.caseProgress)
      : getDetectiveRankSummary({});
    return {
      ...base,
      totalXp: base.totalXp + bonusXp,
    };
  }, [isHydrated, store.caseProgress, bonusXp]);

  const solveStreak = useMemo(
    () => (isHydrated ? computeSolveStreak(store.caseProgress) : 0),
    [isHydrated, store.caseProgress],
  );

  const unlockedBadgesCount = useMemo(
    () => getPlayerAchievements(store).filter((a) => a.unlocked).length,
    [store],
  );

  const equipped = useMemo(() => getEquippedAccessories(cosmetics), [cosmetics]);
  const allAccessories = useMemo(
    () => getAccessoriesWithUnlockStatus(store, cosmetics),
    [store, cosmetics],
  );

  const mySnapshot: FriendCompareSnapshot = useMemo(
    () => ({
      alias: store.player?.alias ?? DEFAULT_DETECTIVE_ALIAS,
      level: rankSummary.level,
      rankName: rankSummary.rankName,
      totalXp: rankSummary.totalXp,
      clearedCount: rankSummary.clearedCasesCount,
      streak: solveStreak,
      badgesCount: unlockedBadgesCount + cosmetics.claimedChallengeIds.length,
      hardcoreCount: cosmetics.hardcoreClearedCaseIds.length,
      titleLabel: equipped.title.name,
    }),
    [
      store.player?.alias,
      rankSummary,
      solveStreak,
      unlockedBadgesCount,
      cosmetics.claimedChallengeIds.length,
      cosmetics.hardcoreClearedCaseIds.length,
      equipped.title.name,
    ],
  );

  const myShareCode = useMemo(() => encodeFriendCode(mySnapshot), [mySnapshot]);

  const handleCopyCode = async () => {
    playUiClick();
    try {
      await navigator.clipboard.writeText(myShareCode);
    } catch {
      // Clipboard API fallback ignored if denied
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCompareSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    playUiClick();
    const res = decodeFriendCode(friendCodeInput);
    if (!res.ok) {
      setCompareError(res.error);
      return;
    }
    setCompareError(null);
    setComparedFriend(res.data);
  };

  const handleClaimChallenge = (challengeId: string) => {
    playMechanicSolved();
    claimChallengeReward(challengeId);
  };

  const featured = dropSchedule.featuredCase;
  const featuredMax = getCaseMaxReward(featured);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6 sm:py-10">
      {/* Arena Header */}
      <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-brand-coral uppercase">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>Drops &middot; Challenges &middot; Locker &middot; Friends</span>
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold text-surface-paper sm:text-4xl">
              Redtail Detective Arena
            </h1>
            <p className="mt-1 text-sm text-surface-cream/80">
              Complete bi-weekly drops and Hardcore challenges for bonus XP, equip
              account accessories, and compare scores with friends.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['challenges', 'Drops & Challenges', Trophy],
                ['locker', 'Account Locker', Palette],
                ['compare', 'Compare Friends', Users],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => {
                  playUiClick();
                  setActiveTab(key);
                }}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-extrabold uppercase transition-colors ${
                  activeTab === key
                    ? 'border-brand-coral bg-brand-primary text-white'
                    : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TAB 1: BI-WEEKLY DROPS, HARDCORE SPIKE & CHALLENGES */}
      {activeTab === 'challenges' ? (
        <div className="space-y-6">
          {/* Bi-Weekly Case Drop Spotlight */}
          <section
            aria-label="Bi-Weekly Case Drop"
            className="grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 sm:p-6 lg:col-span-7">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-primary px-2.5 py-1 font-mono text-xs font-extrabold text-white uppercase">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Drop #{dropSchedule.dropNumber} Spotlight &middot; Next in{' '}
                      {dropSchedule.daysUntilNextDrop}d
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold text-brand-rust">
                    {dropSchedule.cadenceLabel}
                  </span>
                </div>

                <h2 className="pt-1 font-display text-2xl font-extrabold text-ink-charcoal">
                  {featured.title}
                </h2>
                <p className="text-sm text-ink-charcoal/85">
                  {featured.briefing.hook}
                </p>
                <p className="font-mono text-xs font-bold text-brand-rust">
                  {PILLAR_LABELS[featured.fraudPillar]} &middot;{' '}
                  {INVESTIGATION_MODE_META[getCaseInvestigationMode(featured.id)].label}{' '}
                  &middot; {featuredMax} Base XP
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/cases/${featured.slug}`}
                  onClick={() => playUiClick()}
                  className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Play Current Drop</span>
                </Link>
                <Link
                  href={`/cases/${featured.slug}?mode=hardcore`}
                  onClick={() => playUiClick()}
                  className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-brand-rust bg-[#FAF0DC] px-4 py-2.5 text-xs font-extrabold text-brand-rust uppercase hover:bg-brand-rust hover:text-white"
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  <span>Play Drop in Hardcore (1.5x XP)</span>
                </Link>
              </div>
            </div>

            {/* Upcoming Drop Schedule + Hardcore Quick Launches */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 lg:col-span-5">
              <div>
                <h3 className="font-display text-lg font-extrabold text-ink-charcoal">
                  Upcoming Bi-Weekly Drops
                </h3>
                <ul className="mt-3 divide-y divide-ink-charcoal/15">
                  {dropSchedule.upcomingDrops.map((up) => (
                    <li
                      key={up.dropNumber}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-bold text-brand-rust">
                          Drop #{up.dropNumber} &middot; {up.etaLabel}
                        </p>
                        <p className="truncate font-bold text-ink-charcoal">
                          {up.caseDef.title}
                        </p>
                      </div>
                      <Link
                        href={`/cases/${up.caseDef.slug}`}
                        onClick={() => playUiClick()}
                        className="shrink-0 font-bold text-brand-primary underline"
                      >
                        Preview
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-brand-rust/40 bg-[#FAF0DC] p-3.5">
                <p className="flex items-center gap-1.5 font-mono text-xs font-extrabold text-brand-rust uppercase">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Difficulty Spike: Hardcore Mode</span>
                </p>
                <p className="mt-1 text-xs text-ink-charcoal/85">
                  2 Shields, 50% Par Time, Zero Hints, and Blind Exhibit Tabs for{' '}
                  <strong>1.5x XP</strong> + Legendary Gear.
                </p>
              </div>
            </div>
          </section>

          {/* Special High-XP Event Challenges */}
          <section aria-label="High-XP Challenges" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold text-ink-charcoal">
                Special Challenges &amp; Exclusive Badges
              </h2>
              <span className="font-mono text-xs font-bold text-brand-rust">
                +{bonusXp} Bonus XP Claimed
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {challenges.map((ch) => {
                const pct =
                  ch.target > 0 ? Math.round((ch.current / ch.target) * 100) : 0;
                return (
                  <article
                    key={ch.id}
                    className={`flex flex-col justify-between gap-4 rounded-2xl border-2 p-5 ${
                      ch.claimed
                        ? 'border-semantic-verified bg-semantic-verified/10'
                        : 'border-ink-charcoal bg-surface-paper'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${RARITY_BADGE[ch.rarity]}`}
                        >
                          {ch.rarity} &middot; {ch.badgeName}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-brand-rust">
                          +{ch.bonusXp} Bonus XP
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-extrabold text-ink-charcoal">
                        {ch.title}
                      </h3>
                      <p className="mt-1 text-xs text-ink-charcoal/85 sm:text-sm">
                        {ch.description}
                      </p>

                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between font-mono text-[11px] font-bold text-ink-charcoal/75">
                          <span>Progress</span>
                          <span>
                            {ch.current}/{ch.target}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-cream">
                          <div
                            className={`h-full transition-all ${
                              ch.completed
                                ? 'bg-semantic-verified'
                                : 'bg-brand-primary'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-charcoal/15 pt-3">
                      {ch.claimed ? (
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-semantic-verified uppercase">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Claimed (+{ch.bonusXp} XP)</span>
                        </span>
                      ) : ch.completed ? (
                        <button
                          type="button"
                          onClick={() => handleClaimChallenge(ch.id)}
                          className="arcade-press inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-semantic-verified px-4 py-2 text-xs font-extrabold text-white uppercase"
                        >
                          <Award className="h-4 w-4" aria-hidden="true" />
                          <span>Claim +{ch.bonusXp} XP &amp; Badge</span>
                        </button>
                      ) : (
                        <Link
                          href={ch.quickLaunchHref}
                          onClick={() => playUiClick()}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
                        >
                          <span>Launch Challenge</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 2: ACCOUNT ACCESSORIES LOCKER */}
      {activeTab === 'locker' ? (
        <div className="space-y-6">
          {/* Equipped Detective Profile Preview */}
          <section
            aria-label="Equipped Detective Loadout"
            className="flex flex-col items-start justify-between gap-5 rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div
                className={`preserve-paper relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white p-1 ${equipped.frame.frameClass ?? 'border-2 border-ink-charcoal'}`}
              >
                <Image
                  src={LOGO_PATH}
                  alt={LOGO_ALT}
                  width={80}
                  height={80}
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-brand-coral px-2 py-0.5 font-mono text-[10px] font-extrabold text-ink-charcoal uppercase">
                    {equipped.title.name}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded border border-surface-cream/25 bg-surface-slate px-2 py-0.5 font-mono text-[10px] font-bold text-brand-coral">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    <span>{equipped.gear.badgeText ?? equipped.gear.name}</span>
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold text-surface-paper">
                  {mySnapshot.alias}
                </h2>
                <p className="font-mono text-xs text-surface-cream/80">
                  Lv.{rankSummary.level} &middot; {rankSummary.rankName} &middot;{' '}
                  {rankSummary.totalXp.toLocaleString()} XP
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-surface-cream/20 bg-surface-slate px-4 py-3 font-mono text-xs">
              <p className="text-brand-coral">Accessories Unlocked</p>
              <p className="mt-0.5 text-lg font-extrabold text-white">
                {allAccessories.filter((a) => a.unlocked).length} /{' '}
                {allAccessories.length}
              </p>
            </div>
          </section>

          {/* 3 Accessory Categories */}
          {(
            [
              ['frame', 'Avatar Frames'],
              ['gear', 'Detective Gear Pins'],
              ['title', 'Profile Titles'],
            ] as const
          ).map(([cat, heading]) => (
            <section key={cat} className="space-y-3">
              <h3 className="font-display text-xl font-extrabold text-ink-charcoal">
                {heading}
              </h3>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {allAccessories
                  .filter((a) => a.category === cat)
                  .map((item) => (
                    <article
                      key={item.id}
                      className={`flex flex-col justify-between gap-3 rounded-xl border-2 p-4 ${
                        item.equipped
                          ? 'border-semantic-verified bg-semantic-verified/10'
                          : 'border-ink-charcoal bg-surface-paper'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${RARITY_BADGE[item.rarity]}`}
                          >
                            {item.rarity}
                          </span>
                          {!item.unlocked ? (
                            <Lock
                              className="h-3.5 w-3.5 text-brand-rust"
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>
                        <h4 className="mt-2 font-display text-base font-extrabold text-ink-charcoal">
                          {item.name}
                        </h4>
                        <p className="mt-1 text-xs text-ink-charcoal/80">
                          {item.unlockRequirement}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!item.unlocked || item.equipped}
                        onClick={() => {
                          playUiClick();
                          equipAccessory(item.category, item.id);
                        }}
                        className={`min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs font-extrabold uppercase transition-colors ${
                          item.equipped
                            ? 'border-semantic-verified bg-semantic-verified text-white'
                            : item.unlocked
                              ? 'border-ink-charcoal bg-brand-primary text-white hover:bg-brand-rust'
                              : 'border-ink-charcoal/20 bg-surface-cream text-ink-charcoal/50'
                        }`}
                      >
                        {item.equipped
                          ? 'Equipped'
                          : item.unlocked
                            ? 'Equip'
                            : 'Locked'}
                      </button>
                    </article>
                  ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}

      {/* TAB 3: COMPARE SCORES WITH FRIENDS */}
      {activeTab === 'compare' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Your Shareable Zero-PII Card */}
          <section
            aria-label="Your Shareable Compare Code"
            className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 lg:col-span-5"
          >
            <div className="space-y-3">
              <h2 className="font-display text-xl font-extrabold text-ink-charcoal">
                Share Your Detective Card
              </h2>
              <p className="text-xs text-ink-charcoal/80">
                Copy your code and send it to a classmate or friend to compare XP,
                solve streaks, and badges (zero personal information included).
              </p>

              <div className="rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] p-3">
                <p className="font-mono text-[10px] font-bold text-brand-rust uppercase">
                  Your Compare Code
                </p>
                <p className="mt-1 break-all font-mono text-xs font-extrabold text-ink-charcoal">
                  {myShareCode}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="arcade-press inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-rust"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied Compare Code!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Compare Code</span>
                  </>
                )}
              </button>
            </div>

            <div className="border-t border-ink-charcoal/15 pt-4">
              <p className="text-xs font-bold text-ink-charcoal">
                Or test against Redtail Rivals:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {RIVAL_PRESETS.map((rival) => (
                  <button
                    key={rival.alias}
                    type="button"
                    onClick={() => {
                      playUiClick();
                      setCompareError(null);
                      setComparedFriend(rival);
                    }}
                    className="rounded-lg border border-ink-charcoal/30 bg-surface-cream px-3 py-1.5 font-mono text-xs font-bold text-ink-charcoal hover:border-brand-primary"
                  >
                    vs. {rival.alias}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Paste Code & Head-to-Head Comparison Table */}
          <section
            aria-label="Compare Scores With Friend"
            className="space-y-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 lg:col-span-7"
          >
            <form
              onSubmit={handleCompareSubmit}
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
            >
              <label className="block flex-1 text-xs font-bold text-ink-charcoal">
                <span>Paste a Friend&apos;s Compare Code (RTR-...)</span>
                <input
                  type="text"
                  value={friendCodeInput}
                  onChange={(e) => {
                    setFriendCodeInput(e.target.value);
                    if (compareError) setCompareError(null);
                  }}
                  placeholder="RTR-eyJhIjoiQWdlbn..."
                  className="mt-1 block min-h-[42px] w-full rounded-xl border-2 border-ink-charcoal bg-white px-3 py-2 font-mono text-xs text-ink-charcoal"
                />
              </label>
              <button
                type="submit"
                className="arcade-press inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-rust px-4 py-2 text-xs font-extrabold text-white uppercase hover:bg-brand-primary"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Compare</span>
              </button>
            </form>

            {compareError ? (
              <p
                role="alert"
                className="rounded-xl border border-brand-rust bg-brand-rust/10 px-3 py-2 text-xs font-bold text-brand-rust"
              >
                {compareError}
              </p>
            ) : null}

            {comparedFriend ? (
              <div className="overflow-x-auto rounded-xl border-2 border-ink-charcoal bg-[#FAF0DC] p-3">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b-2 border-ink-charcoal text-brand-rust">
                      <th className="py-2 pr-3 font-mono uppercase">Stat</th>
                      <th className="py-2 pr-3 font-display font-extrabold text-ink-charcoal">
                        You ({mySnapshot.alias})
                      </th>
                      <th className="py-2 font-display font-extrabold text-ink-charcoal">
                        {comparedFriend.alias}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        ['Total XP', mySnapshot.totalXp, comparedFriend.totalXp],
                        ['Level', mySnapshot.level, comparedFriend.level],
                        [
                          'Cases Cleared',
                          mySnapshot.clearedCount,
                          comparedFriend.clearedCount,
                        ],
                        ['Solve Streak', mySnapshot.streak, comparedFriend.streak],
                        [
                          'Badges Unlocked',
                          mySnapshot.badgesCount,
                          comparedFriend.badgesCount,
                        ],
                        [
                          'Hardcore Clears',
                          mySnapshot.hardcoreCount,
                          comparedFriend.hardcoreCount,
                        ],
                      ] as const
                    ).map(([label, youVal, friendVal]) => (
                      <tr
                        key={label}
                        className="border-b border-ink-charcoal/15 last:border-b-0"
                      >
                        <td className="py-2.5 pr-3 font-bold text-ink-charcoal">
                          {label}
                        </td>
                        <td
                          className={`py-2.5 pr-3 font-mono font-extrabold ${
                            youVal > friendVal
                              ? 'text-semantic-verified'
                              : 'text-ink-charcoal'
                          }`}
                        >
                          {youVal.toLocaleString()}
                          {youVal > friendVal ? ' ★' : ''}
                        </td>
                        <td
                          className={`py-2.5 font-mono font-extrabold ${
                            friendVal > youVal
                              ? 'text-brand-rust'
                              : 'text-ink-charcoal'
                          }`}
                        >
                          {friendVal.toLocaleString()}
                          {friendVal > youVal ? ' ★' : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}
