import { ALL_CASES } from '@/data/cases';
import {
  getCaseInvestigationMode,
  getCaseSuspectInterrogation,
} from '@/data/cases/caseModes';
import type { SavedCaseDraft } from './caseDraftStorage';
import { isCaseClearedPassing } from './ranks';
import { calculateCaseScore } from './scoring';
import type { CaseDefinition, CaseProgressRecord } from '@/types';

export interface TierUnlockStatus {
  clearedCount: number;
  tier1Unlocked: true;
  tier2Unlocked: boolean;
  tier2Required: number;
  tier3Unlocked: boolean;
  tier3Required: number;
}

export function getTierUnlockStatus(
  caseProgress: Record<string, CaseProgressRecord>,
): TierUnlockStatus {
  const clearedCount = Object.values(caseProgress).filter((rec) =>
    isCaseClearedPassing(rec),
  ).length;

  return {
    clearedCount,
    tier1Unlocked: true,
    tier2Unlocked: clearedCount >= 2,
    tier2Required: 2,
    tier3Unlocked: clearedCount >= 5,
    tier3Required: 5,
  };
}

export function getCaseMaxReward(c: CaseDefinition): number {
  const totalRedFlags = c.documents.reduce((s, d) => s + d.redFlags.length, 0);
  return calculateCaseScore({
    basePoints: c.basePoints,
    questionsCorrect: c.questions.length,
    totalQuestions: c.questions.length,
    redFlagsFound: totalRedFlags,
    crossRefSolved: Boolean(c.crossReferencePair),
    timelineSolved: c.timelineEvents.length > 0,
    ipTrailSolved: c.ipLoginTrail.length > 0,
    equationSolved: Boolean(c.equationCheck),
    suspectSolved: Boolean(getCaseSuspectInterrogation(c.id)),
    crucialMatches: c.crucialEvidenceIds.length,
    elapsedSec: 0,
    targetTimeSec: c.targetTimeSec,
    mistakes: 0,
    totalRedFlags,
    hasCrossRef: Boolean(c.crossReferencePair),
    hasTimeline: c.timelineEvents.length > 0,
    hasIpTrail: c.ipLoginTrail.length > 0,
    hasEquationCheck: Boolean(c.equationCheck),
    hasSuspectInterrogation: Boolean(getCaseSuspectInterrogation(c.id)),
    totalCrucialEvidence: c.crucialEvidenceIds.length,
  }).maxPossibleScore;
}

export interface ReplayOpportunity {
  caseDef: CaseDefinition;
  currentBestScore: number;
  maxReward: number;
  xpGainPotential: number;
  accuracyPercent: number;
}

export function getReplayableCases(
  caseProgress: Record<string, CaseProgressRecord>,
): ReplayOpportunity[] {
  const opportunities: ReplayOpportunity[] = [];
  for (const c of ALL_CASES) {
    const prog = caseProgress[c.id];
    if (!prog || prog.status !== 'completed') continue;
    const maxReward = getCaseMaxReward(c);
    const gap = Math.max(0, maxReward - prog.bestScore);
    const acc = prog.bestAccuracyPercent ?? (prog.passed ? 80 : 50);
    if (gap > 20 || acc < 95) {
      opportunities.push({
        caseDef: c,
        currentBestScore: prog.bestScore,
        maxReward,
        xpGainPotential: gap,
        accuracyPercent: acc,
      });
    }
  }
  return opportunities.sort((a, b) => b.xpGainPotential - a.xpGainPotential);
}

export interface CaseRecommendation {
  caseDef: CaseDefinition;
  reasonTag: string;
  maxReward: number;
}

export function getRecommendedCases(
  caseProgress: Record<string, CaseProgressRecord>,
  drafts: Record<string, SavedCaseDraft> = {},
): CaseRecommendation[] {
  const tierStatus = getTierUnlockStatus(caseProgress);
  const picks: CaseRecommendation[] = [];
  const pickedIds = new Set<string>();

  const solvedModes = new Set(
    Object.values(caseProgress)
      .filter((r) => isCaseClearedPassing(r))
      .map((r) => getCaseInvestigationMode(r.caseId)),
  );

  // 1. Prioritize an accessible uncleared case with a new investigation style
  const newStyleCase = ALL_CASES.find((c) => {
    if (isCaseClearedPassing(caseProgress[c.id]) || drafts[c.id]) return false;
    if (c.difficulty === 2 && !tierStatus.tier2Unlocked) return false;
    if (c.difficulty === 3 && !tierStatus.tier3Unlocked) return false;
    return !solvedModes.has(getCaseInvestigationMode(c.id));
  });

  if (newStyleCase) {
    pickedIds.add(newStyleCase.id);
    picks.push({
      caseDef: newStyleCase,
      reasonTag: 'New Mode',
      maxReward: getCaseMaxReward(newStyleCase),
    });
  }

  // 2. Add top replay-to-boost-XP opportunity if available
  const topReplay = getReplayableCases(caseProgress).find(
    (r) => !pickedIds.has(r.caseDef.id),
  );
  if (topReplay) {
    pickedIds.add(topReplay.caseDef.id);
    picks.push({
      caseDef: topReplay.caseDef,
      reasonTag: `Replay +${topReplay.xpGainPotential} XP`,
      maxReward: topReplay.maxReward,
    });
  }

  // 3. Fill up to 3 with unlocked uncleared cases (including suspect interrogation early hook)
  for (const c of ALL_CASES) {
    if (picks.length >= 3) break;
    if (pickedIds.has(c.id)) continue;
    if (isCaseClearedPassing(caseProgress[c.id])) continue;
    if (c.difficulty === 2 && !tierStatus.tier2Unlocked) continue;
    if (c.difficulty === 3 && !tierStatus.tier3Unlocked) continue;
    pickedIds.add(c.id);
    picks.push({
      caseDef: c,
      reasonTag: drafts[c.id] ? 'Resume' : 'Next Up',
      maxReward: getCaseMaxReward(c),
    });
  }

  // 4. Fallback if all unlocked cases are cleared
  for (const c of ALL_CASES) {
    if (picks.length >= 3) break;
    if (pickedIds.has(c.id)) continue;
    pickedIds.add(c.id);
    picks.push({
      caseDef: c,
      reasonTag: 'Bonus Challenge',
      maxReward: getCaseMaxReward(c),
    });
  }

  return picks;
}
