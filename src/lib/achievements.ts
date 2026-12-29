import { ALL_CASES } from '@/data/cases';
import { STORY_CHAPTERS } from '@/data/story/chapters';
import type { CaseProgressRecord, RedtailStoreState } from '@/types';
import { isCaseClearedPassing } from './ranks';

export type AchievementRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface AchievementItem {
  id: string;
  title: string;
  rarity: AchievementRarity;
  howToEarn: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export function computeSolveStreak(
  caseProgress: Record<string, CaseProgressRecord>,
): number {
  const completed = Object.values(caseProgress)
    .filter((rec) => rec.status === 'completed')
    .sort((a, b) =>
      (b.lastPlayedAtIso || '').localeCompare(a.lastPlayedAtIso || ''),
    );

  let streak = 0;
  for (const rec of completed) {
    if (isCaseClearedPassing(rec)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function getPlayerAchievements(store: RedtailStoreState): AchievementItem[] {
  const records = Object.values(store.caseProgress);
  const clearedRecords = records.filter((r) => isCaseClearedPassing(r));
  const clearedIds = new Set(clearedRecords.map((r) => r.caseId));
  const solveStreak = computeSolveStreak(store.caseProgress);

  const pillarsCovered = new Set(
    clearedRecords
      .map((r) => ALL_CASES.find((c) => c.id === r.caseId)?.fraudPillar)
      .filter(Boolean),
  );

  const replaysCount = records.reduce(
    (sum, r) => sum + (r.replays > 0 ? 1 : 0),
    0,
  );
  const threeStarCount = records.filter((r) => r.bestStars >= 3).length;
  const tier2Cleared = clearedRecords.filter(
    (r) => ALL_CASES.find((c) => c.id === r.caseId)?.difficulty === 2,
  ).length;
  const tier3Cleared = clearedRecords.filter(
    (r) => ALL_CASES.find((c) => c.id === r.caseId)?.difficulty === 3,
  ).length;

  const ch1 = STORY_CHAPTERS[0];
  const ch1Cleared = ch1
    ? ch1.caseIds.filter((id) => clearedIds.has(id)).length
    : 0;
  const ch1Target = ch1 ? ch1.caseIds.length : 4;

  return [
    {
      id: 'first_clear',
      title: 'First Case Closed',
      rarity: 'Common',
      howToEarn: 'Clear any case with 70%+ accuracy.',
      current: Math.min(1, clearedRecords.length),
      target: 1,
      unlocked: clearedRecords.length >= 1,
    },
    {
      id: 'streak_2',
      title: 'Double Win Streak',
      rarity: 'Common',
      howToEarn: 'Pass 2 investigations in a row (70%+).',
      current: Math.min(2, solveStreak),
      target: 2,
      unlocked: solveStreak >= 2,
    },
    {
      id: 'replay_boost',
      title: 'XP Perfectionist',
      rarity: 'Rare',
      howToEarn: 'Replay a solved case to raise your score.',
      current: Math.min(1, Math.max(replaysCount, store.metrics.replayCount)),
      target: 1,
      unlocked: replaysCount >= 1 || store.metrics.replayCount >= 1,
    },
    {
      id: 'three_star',
      title: 'Three-Star Auditor',
      rarity: 'Rare',
      howToEarn: 'Score 90%+ (3 Stars) on any case.',
      current: Math.min(1, threeStarCount),
      target: 1,
      unlocked: threeStarCount >= 1,
    },
    {
      id: 'all_pillars',
      title: 'Triple-Threat Sleuth',
      rarity: 'Rare',
      howToEarn: 'Clear 1 case in Business, Personal, and Investment.',
      current: Math.min(3, pillarsCovered.size),
      target: 3,
      unlocked: pillarsCovered.size >= 3,
    },
    {
      id: 'story_ch1',
      title: 'Syndicate Breaker',
      rarity: 'Epic',
      howToEarn: 'Clear all 4 Chapter 1 Story Mode cases.',
      current: Math.min(ch1Target, ch1Cleared),
      target: ch1Target,
      unlocked: ch1Cleared >= ch1Target,
    },
    {
      id: 'tier2_clear',
      title: 'Field Investigator',
      rarity: 'Epic',
      howToEarn: 'Clear a Tier 2 investigation (unlocks at 2 clears).',
      current: Math.min(1, tier2Cleared),
      target: 1,
      unlocked: tier2Cleared >= 1,
    },
    {
      id: 'tier3_veteran',
      title: 'Senior Forensic Pro',
      rarity: 'Epic',
      howToEarn: 'Clear 3 Tier 3 investigations.',
      current: Math.min(3, tier3Cleared),
      target: 3,
      unlocked: tier3Cleared >= 3,
    },
    {
      id: 'certified_pro',
      title: 'Certified Redtail Fox',
      rarity: 'Legendary',
      howToEarn: 'Score 80%+ on the Certification Exam.',
      current: store.certification.passed ? 1 : 0,
      target: 1,
      unlocked: store.certification.passed,
    },
    {
      id: 'master_redtail',
      title: 'Master Case Breaker',
      rarity: 'Legendary',
      howToEarn: 'Clear 10 investigations at 70%+ accuracy.',
      current: Math.min(10, clearedRecords.length),
      target: 10,
      unlocked: clearedRecords.length >= 10,
    },
  ];
}
