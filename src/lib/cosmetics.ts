import type { AchievementRarity } from './achievements';
import { getDetectiveRankSummary, isCaseClearedPassing } from './ranks';
import type { RedtailStoreState } from '@/types';

export const COSMETICS_STORAGE_KEY = 'redtail_cosmetics_v1';
export const COSMETICS_CHANGED_EVENT = 'redtail-cosmetics-change';

export type AccessoryCategory = 'frame' | 'gear' | 'title';

export interface PlayerCosmeticsState {
  equippedFrameId: string;
  equippedGearId: string;
  equippedTitleId: string;
  claimedChallengeIds: string[];
  hardcoreClearedCaseIds: string[];
}

export interface AccessoryItem {
  id: string;
  category: AccessoryCategory;
  name: string;
  rarity: AchievementRarity;
  unlockRequirement: string;
  frameClass?: string;
  badgeText?: string;
  isUnlocked: (store: RedtailStoreState, cosmetics: PlayerCosmeticsState) => boolean;
}

export const CHALLENGE_XP_REWARDS: Record<string, number> = {
  chal_speed_blitz: 350,
  chal_hardcore_ironman: 600,
  chal_tri_pillar: 750,
  chal_suspect_hunter: 450,
};

export const ACCESSORIES_CATALOG: AccessoryItem[] = [
  // Frames
  {
    id: 'frame_standard',
    category: 'frame',
    name: 'Standard Case Frame',
    rarity: 'Common',
    unlockRequirement: 'Unlocked by default for all detectives.',
    frameClass: 'border-2 border-ink-charcoal',
    isUnlocked: () => true,
  },
  {
    id: 'frame_copper',
    category: 'frame',
    name: 'Copper Fox Frame',
    rarity: 'Common',
    unlockRequirement: 'Clear 1 case with 70%+ accuracy.',
    frameClass: 'border-4 border-brand-primary',
    isUnlocked: (store) =>
      getDetectiveRankSummary(store.caseProgress).clearedCasesCount >= 1,
  },
  {
    id: 'frame_crimson',
    category: 'frame',
    name: 'Crimson Seal Frame',
    rarity: 'Rare',
    unlockRequirement: 'Clear 3 cases or claim 1 special challenge.',
    frameClass: 'border-4 border-brand-rust',
    isUnlocked: (store, cosmetics) =>
      getDetectiveRankSummary(store.caseProgress).clearedCasesCount >= 3 ||
      cosmetics.claimedChallengeIds.length >= 1,
  },
  {
    id: 'frame_gilded',
    category: 'frame',
    name: 'Master Coral Crest Frame',
    rarity: 'Legendary',
    unlockRequirement: 'Beat any Hardcore Mode case or reach Level 4.',
    frameClass: 'border-4 border-brand-coral ring-2 ring-brand-primary',
    isUnlocked: (store, cosmetics) =>
      cosmetics.hardcoreClearedCaseIds.length >= 1 ||
      getDetectiveRankSummary(store.caseProgress).level >= 4,
  },

  // Gear Pins
  {
    id: 'gear_magnifier',
    category: 'gear',
    name: 'Forensic Loupe Pin',
    rarity: 'Common',
    unlockRequirement: 'Starter detective pin.',
    badgeText: 'LOUPE',
    isUnlocked: () => true,
  },
  {
    id: 'gear_fedora',
    category: 'gear',
    name: 'Noir Detective Hat Pin',
    rarity: 'Common',
    unlockRequirement: 'Clear 2 cases (unlocks Tier 2).',
    badgeText: 'NOIR HAT',
    isUnlocked: (store) =>
      getDetectiveRankSummary(store.caseProgress).clearedCasesCount >= 2,
  },
  {
    id: 'gear_cyber_visor',
    category: 'gear',
    name: 'Cyber Trace Visor',
    rarity: 'Rare',
    unlockRequirement: 'Earn 1,500+ XP across investigations.',
    badgeText: 'CYBER VISOR',
    isUnlocked: (store) =>
      getDetectiveRankSummary(store.caseProgress).totalXp >= 1500,
  },
  {
    id: 'gear_golden_key',
    category: 'gear',
    name: 'Master Vault Key',
    rarity: 'Epic',
    unlockRequirement: 'Earn 3 Stars (90%+) on any case.',
    badgeText: 'VAULT KEY',
    isUnlocked: (store) =>
      Object.values(store.caseProgress).some((r) => r.bestStars >= 3),
  },
  {
    id: 'gear_crown',
    category: 'gear',
    name: 'Redtail Emblem Crown',
    rarity: 'Legendary',
    unlockRequirement: 'Pass Certification (80%+) or clear Hardcore Mode.',
    badgeText: 'APEX CROWN',
    isUnlocked: (store, cosmetics) =>
      store.certification.passed || cosmetics.hardcoreClearedCaseIds.length >= 1,
  },

  // Titles
  {
    id: 'title_rookie',
    category: 'title',
    name: 'Junior Sleuth',
    rarity: 'Common',
    unlockRequirement: 'Starter detective title.',
    isUnlocked: () => true,
  },
  {
    id: 'title_trail_hunter',
    category: 'title',
    name: 'Trail Hunter',
    rarity: 'Common',
    unlockRequirement: 'Clear 2 cases at 70%+ accuracy.',
    isUnlocked: (store) =>
      Object.values(store.caseProgress).filter((r) => isCaseClearedPassing(r))
        .length >= 2,
  },
  {
    id: 'title_ledger_breaker',
    category: 'title',
    name: 'Ledger Breaker',
    rarity: 'Epic',
    unlockRequirement: 'Reach 4,000+ XP.',
    isUnlocked: (store) =>
      getDetectiveRankSummary(store.caseProgress).totalXp >= 4000,
  },
  {
    id: 'title_apex_redtail',
    category: 'title',
    name: 'Apex Hardcore Agent',
    rarity: 'Legendary',
    unlockRequirement: 'Clear any case in Hardcore Spike Mode or pass Certification.',
    isUnlocked: (store, cosmetics) =>
      cosmetics.hardcoreClearedCaseIds.length >= 1 || store.certification.passed,
  },
];

export const DEFAULT_COSMETICS_STATE: PlayerCosmeticsState = {
  equippedFrameId: 'frame_standard',
  equippedGearId: 'gear_magnifier',
  equippedTitleId: 'title_rookie',
  claimedChallengeIds: [],
  hardcoreClearedCaseIds: [],
};

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function loadCosmeticsState(): PlayerCosmeticsState {
  if (typeof window === 'undefined') return DEFAULT_COSMETICS_STATE;
  try {
    const raw = window.localStorage.getItem(COSMETICS_STORAGE_KEY);
    if (!raw) return DEFAULT_COSMETICS_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) return DEFAULT_COSMETICS_STATE;

    return {
      equippedFrameId:
        typeof parsed.equippedFrameId === 'string'
          ? parsed.equippedFrameId
          : DEFAULT_COSMETICS_STATE.equippedFrameId,
      equippedGearId:
        typeof parsed.equippedGearId === 'string'
          ? parsed.equippedGearId
          : DEFAULT_COSMETICS_STATE.equippedGearId,
      equippedTitleId:
        typeof parsed.equippedTitleId === 'string'
          ? parsed.equippedTitleId
          : DEFAULT_COSMETICS_STATE.equippedTitleId,
      claimedChallengeIds: Array.isArray(parsed.claimedChallengeIds)
        ? parsed.claimedChallengeIds.filter((x): x is string => typeof x === 'string')
        : [],
      hardcoreClearedCaseIds: Array.isArray(parsed.hardcoreClearedCaseIds)
        ? parsed.hardcoreClearedCaseIds.filter(
            (x): x is string => typeof x === 'string',
          )
        : [],
    };
  } catch {
    return DEFAULT_COSMETICS_STATE;
  }
}

let cachedRaw: string | null | undefined;
let cachedSnapshot: PlayerCosmeticsState = DEFAULT_COSMETICS_STATE;

export function getCosmeticsSnapshot(): PlayerCosmeticsState {
  if (typeof window === 'undefined') return DEFAULT_COSMETICS_STATE;
  try {
    const raw = window.localStorage.getItem(COSMETICS_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = loadCosmeticsState();
    return cachedSnapshot;
  } catch {
    return DEFAULT_COSMETICS_STATE;
  }
}

export function getServerCosmeticsSnapshot(): PlayerCosmeticsState {
  return DEFAULT_COSMETICS_STATE;
}

export function subscribeToCosmetics(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(COSMETICS_CHANGED_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(COSMETICS_CHANGED_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

function saveCosmeticsState(next: PlayerCosmeticsState): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedSnapshot = next;
    window.localStorage.setItem(COSMETICS_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function equipAccessory(
  category: AccessoryCategory,
  accessoryId: string,
): PlayerCosmeticsState {
  const current = loadCosmeticsState();
  const next: PlayerCosmeticsState = { ...current };
  if (category === 'frame') next.equippedFrameId = accessoryId;
  if (category === 'gear') next.equippedGearId = accessoryId;
  if (category === 'title') next.equippedTitleId = accessoryId;
  saveCosmeticsState(next);
  return next;
}

export function claimChallengeReward(challengeId: string): PlayerCosmeticsState {
  const current = loadCosmeticsState();
  if (current.claimedChallengeIds.includes(challengeId)) return current;
  const next: PlayerCosmeticsState = {
    ...current,
    claimedChallengeIds: [...current.claimedChallengeIds, challengeId],
  };
  saveCosmeticsState(next);
  return next;
}

export function recordHardcoreClear(caseId: string): PlayerCosmeticsState {
  const current = loadCosmeticsState();
  if (current.hardcoreClearedCaseIds.includes(caseId)) return current;
  const next: PlayerCosmeticsState = {
    ...current,
    hardcoreClearedCaseIds: [...current.hardcoreClearedCaseIds, caseId],
  };
  saveCosmeticsState(next);
  return next;
}

export function getBonusChallengeXp(cosmetics: PlayerCosmeticsState): number {
  return cosmetics.claimedChallengeIds.reduce(
    (sum, id) => sum + (CHALLENGE_XP_REWARDS[id] ?? 0),
    0,
  );
}

export function getEquippedAccessories(cosmetics: PlayerCosmeticsState): {
  frame: AccessoryItem;
  gear: AccessoryItem;
  title: AccessoryItem;
} {
  const frame =
    ACCESSORIES_CATALOG.find((a) => a.id === cosmetics.equippedFrameId) ??
    ACCESSORIES_CATALOG[0]!;
  const gear =
    ACCESSORIES_CATALOG.find((a) => a.id === cosmetics.equippedGearId) ??
    ACCESSORIES_CATALOG.find((a) => a.category === 'gear')!;
  const title =
    ACCESSORIES_CATALOG.find((a) => a.id === cosmetics.equippedTitleId) ??
    ACCESSORIES_CATALOG.find((a) => a.category === 'title')!;
  return { frame, gear, title };
}

export function getAccessoriesWithUnlockStatus(
  store: RedtailStoreState,
  cosmetics: PlayerCosmeticsState,
): Array<AccessoryItem & { unlocked: boolean; equipped: boolean }> {
  return ACCESSORIES_CATALOG.map((item) => ({
    ...item,
    unlocked: item.isUnlocked(store, cosmetics),
    equipped:
      cosmetics.equippedFrameId === item.id ||
      cosmetics.equippedGearId === item.id ||
      cosmetics.equippedTitleId === item.id,
  }));
}
