import { ALL_CASES } from '@/data/cases';
import { getCaseInvestigationMode } from '@/data/cases/caseModes';
import type { AchievementRarity } from '@/lib/achievements';
import {
  CHALLENGE_XP_REWARDS,
  type PlayerCosmeticsState,
} from '@/lib/cosmetics';
import { isCaseClearedPassing } from '@/lib/ranks';
import type { CaseDefinition, RedtailStoreState } from '@/types';

export interface BiWeeklyDropSchedule {
  dropNumber: number;
  cadenceLabel: string;
  daysUntilNextDrop: number;
  featuredCase: CaseDefinition;
  upcomingDrops: Array<{
    dropNumber: number;
    etaLabel: string;
    caseDef: CaseDefinition;
  }>;
}

const BIWEEKLY_MS = 14 * 24 * 60 * 60 * 1000;
const EPOCH_START_MS = Date.UTC(2026, 0, 5); // Deterministic bi-weekly anchor

export function getCurrentBiWeeklyDrop(nowMs = Date.now()): BiWeeklyDropSchedule {
  const elapsed = Math.max(0, nowMs - EPOCH_START_MS);
  const periodIndex = Math.floor(elapsed / BIWEEKLY_MS);
  const msIntoPeriod = elapsed % BIWEEKLY_MS;
  const daysUntilNextDrop = Math.max(
    1,
    Math.ceil((BIWEEKLY_MS - msIntoPeriod) / (24 * 60 * 60 * 1000)),
  );

  // Rotate featured drops smoothly across Tier 1-3 spotlight cases
  const rotationOrder = [
    'case-16',
    'case-17',
    'case-18',
    'case-19',
    'case-29',
    'case-40',
    'case-43',
    'case-50',
    'case-06',
    'case-10',
    'case-14',
    'case-15',
    'case-02',
    'case-08',
  ];
  const pickAt = (offset: number): CaseDefinition => {
    const id = rotationOrder[(periodIndex + offset) % rotationOrder.length]!;
    return ALL_CASES.find((c) => c.id === id) ?? ALL_CASES[0]!;
  };

  return {
    dropNumber: (periodIndex % rotationOrder.length) + 1,
    cadenceLabel: 'New Spotlight Every 2 Weeks',
    daysUntilNextDrop,
    featuredCase: pickAt(0),
    upcomingDrops: [
      {
        dropNumber: ((periodIndex + 1) % rotationOrder.length) + 1,
        etaLabel: `In ${daysUntilNextDrop}d`,
        caseDef: pickAt(1),
      },
      {
        dropNumber: ((periodIndex + 2) % rotationOrder.length) + 1,
        etaLabel: `In ${daysUntilNextDrop + 14}d`,
        caseDef: pickAt(2),
      },
    ],
  };
}

export interface SpecialChallengeStatus {
  id: string;
  title: string;
  description: string;
  badgeName: string;
  rarity: AchievementRarity;
  bonusXp: number;
  current: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  quickLaunchHref: string;
}

export function evaluateChallenges(
  store: RedtailStoreState,
  cosmetics: PlayerCosmeticsState,
): SpecialChallengeStatus[] {
  const records = Object.values(store.caseProgress);
  const clearedRecords = records.filter((r) => isCaseClearedPassing(r));

  // 1. Speed Blitz: clear any case under its targetTimeSec
  const fastClearCount = clearedRecords.filter((rec) => {
    const c = ALL_CASES.find((item) => item.id === rec.caseId);
    const bestDur = rec.bestDurationSec ?? rec.lastDurationSec;
    return c && bestDur > 0 && bestDur <= c.targetTimeSec;
  }).length;

  // 2. Hardcore Spike Challenge
  const hardcoreCount = cosmetics.hardcoreClearedCaseIds.length;

  // 3. Tri-Pillar Gauntlet
  const pillarsCleared = new Set(
    clearedRecords
      .map((r) => ALL_CASES.find((c) => c.id === r.caseId)?.fraudPillar)
      .filter(Boolean),
  ).size;

  // 4. Suspect Statement Hunter (2+ suspect_interrogation cases cleared)
  const suspectCleared = clearedRecords.filter(
    (r) => getCaseInvestigationMode(r.caseId) === 'suspect_interrogation',
  ).length;

  const defs = [
    {
      id: 'chal_speed_blitz',
      title: 'Bi-Weekly Speed Blitz',
      description: 'Clear any case at 70%+ under Par Time.',
      badgeName: 'Blitz Auditor',
      rarity: 'Rare' as const,
      current: Math.min(1, fastClearCount),
      target: 1,
      quickLaunchHref: '/cases/case-01',
    },
    {
      id: 'chal_hardcore_ironman',
      title: 'Hardcore Spike Gauntlet',
      description: 'Beat any case in Hardcore Mode (2 Shields, No Hints, 50% Timer).',
      badgeName: 'Ironclad Investigator',
      rarity: 'Epic' as const,
      current: Math.min(1, hardcoreCount),
      target: 1,
      quickLaunchHref: '/cases/case-01?mode=hardcore',
    },
    {
      id: 'chal_suspect_hunter',
      title: 'Alibi Breaker Event',
      description: 'Clear 2 Crime-Scene Suspect Statement cases.',
      badgeName: 'Master Interrogator',
      rarity: 'Rare' as const,
      current: Math.min(2, suspectCleared),
      target: 2,
      quickLaunchHref: '/cases/case-02',
    },
    {
      id: 'chal_tri_pillar',
      title: 'Tri-Pillar Champion',
      description: 'Clear 1 case in Business, Personal Finance, and Investment.',
      badgeName: 'Tri-Pillar Champion',
      rarity: 'Legendary' as const,
      current: Math.min(3, pillarsCleared),
      target: 3,
      quickLaunchHref: '/cases',
    },
  ];

  return defs.map((d) => ({
    ...d,
    bonusXp: CHALLENGE_XP_REWARDS[d.id] ?? 350,
    completed: d.current >= d.target,
    claimed: cosmetics.claimedChallengeIds.includes(d.id),
  }));
}
