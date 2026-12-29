'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Compass,
  Flame,
  Lock,
  Scale,
  ShieldCheck,
  Trophy,
  Unlock,
} from 'lucide-react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { INVESTIGATION_MODE_META } from '@/data/cases/caseModes';
import { getPlayerAchievements, type AchievementRarity } from '@/lib/achievements';
import {
  getBonusChallengeXp,
  getCosmeticsSnapshot,
  getServerCosmeticsSnapshot,
  subscribeToCosmetics,
} from '@/lib/cosmetics';
import { playUiClick } from '@/lib/gameAudio';
import {
  CASE_PASS_ACCURACY_PERCENT,
  DETECTIVE_RANKS,
  getDetectiveRankSummary,
} from '@/lib/ranks';
import { getTierUnlockStatus } from '@/lib/recommendations';

const MODE_DESCRIPTIONS: Record<keyof typeof INVESTIGATION_MODE_META, string> = {
  document_audit:
    'Scan bank statements, invoices, and emails to click suspicious red flags and compare files side-by-side.',
  suspect_interrogation:
    'Read crime-scene statements from multiple suspects and spot who is lying against the paper trail.',
  timeline_board:
    'Reconstruct scattered transactions, logins, and transfers in exact chronological order.',
  cyber_forensics:
    'Trace rogue IP logins, impossible travel, and verify Assets = Liabilities + Equity / Profit equations.',
};

const RARITY_STYLES: Record<AchievementRarity, string> = {
  Common: 'border-ink-charcoal/25 bg-surface-cream text-ink-charcoal',
  Rare: 'border-brand-primary bg-brand-primary text-white',
  Epic: 'border-brand-rust bg-brand-rust text-white',
  Legendary: 'border-ink-charcoal bg-ink-charcoal text-brand-coral',
};

export function GuideHubClient() {
  const { store, isHydrated } = usePlayer();
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'rare'>('all');
  const cosmetics = useSyncExternalStore(
    subscribeToCosmetics,
    getCosmeticsSnapshot,
    getServerCosmeticsSnapshot,
  );

  const progressMap = useMemo(
    () => (isHydrated ? store.caseProgress : {}),
    [isHydrated, store.caseProgress],
  );
  const bonusXp = useMemo(() => getBonusChallengeXp(cosmetics), [cosmetics]);
  const rankSummary = useMemo(() => {
    const base = getDetectiveRankSummary(progressMap);
    return { ...base, totalXp: base.totalXp + bonusXp };
  }, [progressMap, bonusXp]);
  const tierStatus = useMemo(() => getTierUnlockStatus(progressMap), [progressMap]);
  const achievements = useMemo(() => getPlayerAchievements(store), [store]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const visibleAchievements = achievements.filter((a) => {
    if (badgeFilter === 'unlocked') return a.unlocked;
    if (badgeFilter === 'rare') {
      return a.rarity === 'Rare' || a.rarity === 'Epic' || a.rarity === 'Legendary';
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6 sm:py-10">
      {/* Header */}
      <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-brand-coral uppercase">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Reference Manual &amp; Game Rules</span>
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold text-surface-paper sm:text-4xl">
              Full Detective Guide &amp; Info
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-surface-cream/85">
              Everything behind the simplified game UI: full scoring formulas, Hardcore
              Spike mechanics, investigation modes, tier unlocks, all achievements, and
              study libraries.
            </p>
          </div>

          <Link
            href="/cases"
            onClick={() => playUiClick()}
            className="arcade-press inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-extrabold text-white hover:bg-brand-rust"
          >
            <span>Jump to Cases</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Deep Reference Destinations */}
      <section aria-label="Deep reference pages" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: '/learn',
            title: 'Learning Hub',
            desc: '20 vocab terms, interactive Equations Lab, 10 Internal Controls & Cyber Guide.',
            icon: BookOpen,
          },
          {
            href: '/certification',
            title: 'Certification Exam',
            desc: '40-question final assessment (5 expert challenges + integrity pledge, 80%+ passes).',
            icon: Award,
          },
          {
            href: '/metrics',
            title: 'Engagement Metrics',
            desc: 'Track case starts, completions, replays, and practice time locally.',
            icon: BarChart3,
          },
          {
            href: '/legal',
            title: 'Privacy & Legal',
            desc: '100% fictional cases & IPs, 13+ account policy, cloud & local data controls.',
            icon: Scale,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => playUiClick()}
              className="group flex flex-col justify-between gap-3 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 transition-colors hover:border-brand-primary"
            >
              <div>
                <Icon className="h-5 w-5 text-brand-rust" aria-hidden="true" />
                <h2 className="mt-2.5 font-display text-lg font-extrabold text-ink-charcoal group-hover:text-brand-primary">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-charcoal/80">
                  {item.desc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-brand-rust">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>

      {/* How Every Case Works (5 Stages) */}
      <section aria-label="5-Stage Case Flow" className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6">
        <h2 className="font-display text-2xl font-extrabold text-ink-charcoal">
          How Every Case Works (5 Stages)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
          {[
            ['1. Briefing', 'Read the hook & victim profile, or toggle Hardcore 1.5x before starting.'],
            ['2. Evidence Desk', 'Inspect exhibits, click suspicious red flags (+25 XP), and solve forensic tools.'],
            ['3. Crucial ID', 'Check the primary smoking-gun documents that prove how the fraud happened.'],
            ['4. Conclusion', 'Answer 4 investigator questions and pick internal controls to prevent a repeat.'],
            ['5. Debrief', 'See your S–D grade, XP breakdown, and 4-part real-world prevention guide.'],
          ].map(([step, body]) => (
            <div key={step} className="rounded-xl border border-ink-charcoal/20 bg-[#FAF0DC] p-3.5">
              <p className="font-mono text-xs font-extrabold text-brand-rust uppercase">{step}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-charcoal/85">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scoring, Hardcore Spike & Progression Rules */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-ink-charcoal">
            <Trophy className="h-5 w-5 text-brand-rust" aria-hidden="true" />
            <span>Scoring &amp; Progression Formula</span>
          </h2>
          <ul className="space-y-2 text-xs leading-relaxed text-ink-charcoal/90 sm:text-sm">
            <li>
              <strong>Pass Threshold:</strong> Score <strong>{CASE_PASS_ACCURACY_PERCENT}%+</strong>{' '}
              accuracy to mark a case as Solved and unlock higher tiers (you can replay any case anytime to raise your best XP).
            </li>
            <li>
              <strong>Base + Question Score:</strong> Scaled by your accuracy on the 4 investigator questions and recommended internal controls.
            </li>
            <li>
              <strong>Mechanic Bonuses:</strong> <strong>+25 XP</strong> per clickable red flag spotted, <strong>+75 XP</strong> each for Compare, Timeline, IP Trail, and Suspect Statements, and <strong>+100 XP</strong> for Math Audit.
            </li>
            <li>
              <strong>Crucial Evidence &amp; Speed:</strong> <strong>+100 XP</strong> per exact Crucial Exhibit match plus up to a Par Time speed bonus, minus mistake penalties for wrong flags.
            </li>
            <li>
              <strong>Bi-Weekly Drops &amp; Challenges:</strong> Visit <Link href="/challenges" className="font-bold text-brand-primary underline">Arena (/challenges)</Link> for spotlight drops, bonus-XP challenges, Detective Locker accessories, and Zero-PII Friend Compare codes.
            </li>
          </ul>
        </div>

        <div className="space-y-4 rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream lg:col-span-5">
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-surface-paper">
            <Flame className="h-5 w-5 text-brand-coral" aria-hidden="true" />
            <span>Hardcore Mode &amp; Tier Unlocks</span>
          </h2>
          <p className="text-xs leading-relaxed text-surface-cream/85">
            Turn on <strong>Hardcore Spike (1.5x XP)</strong> for an intense challenge: only <strong>2 shields</strong>, <strong>50% Par Time</strong>, <strong>hints locked</strong>, blind exhibit counts, and <strong>-50 XP</strong> per mistake. Clear at 70%+ for <strong>1.5x XP</strong>!
          </p>

          <div className="space-y-2 border-t border-surface-cream/15 pt-3 font-mono text-xs">
            <div className="flex items-center justify-between rounded-lg bg-surface-slate px-3 py-2">
              <span className="flex items-center gap-1.5">
                <Unlock className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>Tier 1 · Junior Sleuth</span>
              </span>
              <span className="text-emerald-300">Open (0 clears)</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-surface-slate px-3 py-2">
              <span className="flex items-center gap-1.5">
                {tierStatus.tier2Unlocked ? (
                  <Unlock className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
                )}
                <span>Tier 2 · Field Investigator</span>
              </span>
              <span>
                {tierStatus.tier2Unlocked
                  ? 'Unlocked'
                  : `${tierStatus.clearedCount}/${tierStatus.tier2Required} clears`}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-surface-slate px-3 py-2">
              <span className="flex items-center gap-1.5">
                {tierStatus.tier3Unlocked ? (
                  <Unlock className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
                )}
                <span>Tier 3 · Forensic Specialist</span>
              </span>
              <span>
                {tierStatus.tier3Unlocked
                  ? 'Unlocked'
                  : `${tierStatus.clearedCount}/${tierStatus.tier3Required} clears`}
              </span>
            </div>
          </div>

          <div className="border-t border-surface-cream/15 pt-3">
            <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
              Detective Ranks ({rankSummary.totalXp.toLocaleString()} XP)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DETECTIVE_RANKS.map((r, i) => (
                <span
                  key={r.name}
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                    rankSummary.level >= i + 1
                      ? 'border-brand-coral bg-brand-primary text-white'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream/75'
                  }`}
                >
                  Lv.{i + 1} {r.name} ({r.minXp.toLocaleString()})
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Investigation Modes */}
      <section aria-label="Investigation Modes" className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6">
        <h2 className="font-display text-2xl font-extrabold text-ink-charcoal">
          Investigation Modes &amp; Tools
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(INVESTIGATION_MODE_META).map(([key, meta]) => (
            <div key={key} className="rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] p-4">
              <p className="font-mono text-[11px] font-extrabold text-brand-rust uppercase">
                {meta.shortLabel}
              </p>
              <h3 className="mt-1 font-display text-base font-extrabold text-ink-charcoal">
                {meta.label}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-charcoal/80">
                {MODE_DESCRIPTIONS[key as keyof typeof INVESTIGATION_MODE_META]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full Achievements & Rarity Directory (moved from Home) */}
      <section
        aria-label="Full Achievements Directory"
        className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-charcoal/15 pb-3.5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-brand-rust" aria-hidden="true" />
            <h2 className="font-display text-2xl font-extrabold text-ink-charcoal">
              All Achievements &amp; Rarity Badges
            </h2>
            <span className="rounded-md bg-ink-charcoal px-2 py-0.5 font-mono text-xs font-extrabold text-brand-coral">
              {unlockedCount}/{achievements.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['unlocked', 'Unlocked'],
                ['rare', 'Rare+'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  playUiClick();
                  setBadgeFilter(key);
                }}
                className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                  badgeFilter === key
                    ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                    : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {visibleAchievements.map((badge) => {
            const pct =
              badge.target > 0
                ? Math.round((badge.current / badge.target) * 100)
                : 0;
            return (
              <article
                key={badge.id}
                className={`flex flex-col justify-between rounded-xl border-2 p-3.5 transition-colors ${
                  badge.unlocked
                    ? 'border-semantic-verified bg-semantic-verified/10'
                    : 'border-ink-charcoal/20 bg-white opacity-90'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase ${RARITY_STYLES[badge.rarity]}`}
                    >
                      {badge.rarity}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-ink-charcoal/70">
                      {badge.current}/{badge.target}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-extrabold text-ink-charcoal">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-ink-charcoal/80">
                    {badge.howToEarn}
                  </p>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-cream">
                  <div
                    className={`h-full transition-all ${
                      badge.unlocked ? 'bg-semantic-verified' : 'bg-brand-primary'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
