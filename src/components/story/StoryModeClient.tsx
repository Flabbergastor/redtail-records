'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  Play,
  Unlock,
} from 'lucide-react';
import { useMemo } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { ALL_CASES } from '@/data/cases';
import {
  INVESTIGATION_MODE_META,
  getCaseInvestigationMode,
} from '@/data/cases/caseModes';
import { STORY_CHAPTERS } from '@/data/story/chapters';
import { loadAllCaseDrafts } from '@/lib/caseDraftStorage';
import { playUiClick } from '@/lib/gameAudio';
import { isCaseClearedPassing } from '@/lib/ranks';
import { getCaseMaxReward } from '@/lib/recommendations';

export function StoryModeClient() {
  const { store, isHydrated } = usePlayer();
  const progressMap = useMemo(
    () => (isHydrated ? store.caseProgress : {}),
    [isHydrated, store.caseProgress],
  );
  const drafts = useMemo(() => {
    if (!isHydrated) return {};
    return loadAllCaseDrafts();
  }, [isHydrated]);

  const totalCleared = useMemo(
    () => Object.values(progressMap).filter((r) => isCaseClearedPassing(r)).length,
    [progressMap],
  );

  const allStoryIds = STORY_CHAPTERS.flatMap((c) => c.caseIds);
  const storyCleared = allStoryIds.filter((id) =>
    isCaseClearedPassing(progressMap[id]),
  ).length;
  const campaignPct =
    allStoryIds.length > 0
      ? Math.round((storyCleared / allStoryIds.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-7 sm:px-6 sm:py-10">
      {/* Story Campaign Header */}
      <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-brand-coral uppercase">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Story Mode &middot; 3-Chapter Campaign</span>
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-surface-paper sm:text-4xl">
              Operation: Redtail Syndicate
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-surface-cream/80">
              Follow the 3-chapter campaign or jump to any unlocked case.
            </p>
          </div>

          <div className="min-w-[210px] rounded-xl border border-surface-cream/20 bg-surface-slate p-4">
            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-brand-coral">Campaign Progress</span>
              <span>
                {storyCleared}/{allStoryIds.length}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-ink-charcoal">
              <div
                className="h-full rounded-full bg-brand-primary transition-all"
                style={{ width: `${campaignPct}%` }}
              />
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-surface-cream/70">
              {campaignPct}% complete
            </p>
          </div>
        </div>
      </section>

      {/* 3 Connected Chapters */}
      <div className="space-y-6">
        {STORY_CHAPTERS.map((chapter) => {
          const unlocked = totalCleared >= chapter.requiredPreviousCleared;
          const chapterCases = chapter.caseIds
            .map((id) => ALL_CASES.find((c) => c.id === id))
            .filter((c): c is NonNullable<typeof c> => Boolean(c));
          const chClearedCount = chapterCases.filter((c) =>
            isCaseClearedPassing(progressMap[c.id]),
          ).length;

          return (
            <section
              key={chapter.id}
              aria-label={chapter.title}
              className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-charcoal/15 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase ${
                        unlocked
                          ? 'bg-semantic-verified text-white'
                          : 'bg-surface-cream text-brand-rust'
                      }`}
                    >
                      {unlocked ? (
                        <Unlock className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>
                        {unlocked
                          ? 'Unlocked'
                          : `Unlocks at ${chapter.requiredPreviousCleared} Cleared`}
                      </span>
                    </span>
                    <span className="font-mono text-xs font-bold text-brand-rust">
                      {chClearedCount}/{chapterCases.length} Cleared
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-ink-charcoal">
                    {chapter.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-charcoal/85">
                    {chapter.finnickBrief}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {chapterCases.map((c, idx) => {
                  const prog = progressMap[c.id];
                  const cleared = isCaseClearedPassing(prog);
                  const hasDraft = !cleared && Boolean(drafts[c.id]);
                  const modeLabel =
                    INVESTIGATION_MODE_META[getCaseInvestigationMode(c.id)]
                      .label;
                  const maxReward = getCaseMaxReward(c);

                  return (
                    <div
                      key={c.id}
                      className={`flex flex-col justify-between gap-3 rounded-xl border-2 p-4 ${
                        cleared
                          ? 'border-semantic-verified bg-semantic-verified/10'
                          : hasDraft
                            ? 'border-brand-primary bg-[#FAF0DC]'
                            : 'border-ink-charcoal/20 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-bold">
                          <span className="text-brand-rust">
                            Mission {chapter.chapterNumber}.{idx + 1} &middot;{' '}
                            {modeLabel}
                          </span>
                          {cleared ? (
                            <span className="inline-flex items-center gap-1 text-semantic-verified">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Solved ({prog?.bestScore} XP)
                            </span>
                          ) : hasDraft ? (
                            <span className="text-brand-primary">In Progress</span>
                          ) : (
                            <span className="text-ink-charcoal/65">
                              {maxReward} Max XP
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-extrabold text-ink-charcoal">
                          {c.title}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-mono text-[11px] font-bold text-ink-charcoal/70">
                          Tier {c.difficulty}
                        </span>
                        <Link
                          href={`/cases/${c.slug}`}
                          onClick={() => playUiClick()}
                          className={`arcade-press inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold uppercase ${
                            cleared
                              ? 'border border-ink-charcoal bg-surface-cream text-ink-charcoal hover:bg-brand-coral/35'
                              : 'bg-brand-primary text-white hover:bg-brand-rust'
                          }`}
                        >
                          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>
                            {cleared
                              ? 'Replay +XP'
                              : hasDraft
                                ? 'Resume'
                                : 'Play Mission'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
