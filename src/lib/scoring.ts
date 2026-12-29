export type RankTitle =
  | 'Master Forensic Fox'
  | 'Senior Investigator'
  | 'Junior Sleuth';

export interface ScoreInput {
  basePoints: number;
  questionsCorrect: number;
  totalQuestions: number;
  redFlagsFound: number;
  crossRefSolved: boolean;
  timelineSolved: boolean;
  ipTrailSolved: boolean;
  equationSolved?: boolean;
  suspectSolved?: boolean;
  crucialMatches: number;
  elapsedSec: number;
  targetTimeSec: number;
  mistakes: number;
  totalRedFlags?: number;
  hasCrossRef?: boolean;
  hasTimeline?: boolean;
  hasIpTrail?: boolean;
  hasEquationCheck?: boolean;
  hasSuspectInterrogation?: boolean;
  totalCrucialEvidence?: number;
}

export interface ScoreBreakdown {
  baseScore: number;
  mechanicBonus: number;
  crucialBonus: number;
  timeBonus: number;
  mistakePenalty: number;
  totalScore: number;
  maxPossibleScore: number;
  accuracyPercent: number;
  stars: 1 | 2 | 3;
  rankTitle: RankTitle;
}

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function calculateCaseScore(input: ScoreInput): ScoreBreakdown {
  const safeBasePoints = Math.max(0, finiteOrZero(input.basePoints));
  const safeTotalQ =
    Number.isFinite(input.totalQuestions) && input.totalQuestions > 0
      ? input.totalQuestions
      : 0;
  const safeCorrect = clamp(finiteOrZero(input.questionsCorrect), 0, safeTotalQ);

  const baseScore =
    safeTotalQ > 0 ? Math.round(safeBasePoints * (safeCorrect / safeTotalQ)) : 0;

  const rawRedFlags = Math.max(0, finiteOrZero(input.redFlagsFound));
  const effectiveRedFlags =
    input.totalRedFlags !== undefined
      ? clamp(rawRedFlags, 0, Math.max(0, finiteOrZero(input.totalRedFlags)))
      : rawRedFlags;

  const rawCrucial = Math.max(0, finiteOrZero(input.crucialMatches));
  const effectiveCrucial =
    input.totalCrucialEvidence !== undefined
      ? clamp(rawCrucial, 0, Math.max(0, finiteOrZero(input.totalCrucialEvidence)))
      : rawCrucial;

  const crossRefEnabled = input.hasCrossRef ?? true;
  const timelineEnabled = input.hasTimeline ?? true;
  const ipTrailEnabled = input.hasIpTrail ?? true;
  const equationEnabled = input.hasEquationCheck ?? false;
  const suspectEnabled = input.hasSuspectInterrogation ?? false;

  const mechanicBonus =
    effectiveRedFlags * 25 +
    (crossRefEnabled && input.crossRefSolved ? 75 : 0) +
    (timelineEnabled && input.timelineSolved ? 75 : 0) +
    (ipTrailEnabled && input.ipTrailSolved ? 75 : 0) +
    (equationEnabled && input.equationSolved ? 100 : 0) +
    (suspectEnabled && input.suspectSolved ? 75 : 0);

  const crucialBonus = effectiveCrucial * 100;

  const safeTarget =
    Number.isFinite(input.targetTimeSec) && input.targetTimeSec > 0
      ? input.targetTimeSec
      : 0;
  const hasValidElapsed =
    Number.isFinite(input.elapsedSec) &&
    input.elapsedSec >= 0 &&
    input.elapsedSec <= safeTarget;

  const timeBonus =
    safeTarget > 0 && hasValidElapsed
      ? Math.max(25, Math.round(150 * ((safeTarget - input.elapsedSec) / safeTarget)))
      : 0;

  const mistakePenalty = Math.max(0, finiteOrZero(input.mistakes)) * 20;

  const totalScore = Math.max(
    0,
    baseScore + mechanicBonus + crucialBonus + timeBonus - mistakePenalty,
  );

  const maxRedFlags =
    input.totalRedFlags !== undefined
      ? Math.max(0, finiteOrZero(input.totalRedFlags))
      : effectiveRedFlags;
  const maxCrucial =
    input.totalCrucialEvidence !== undefined
      ? Math.max(0, finiteOrZero(input.totalCrucialEvidence))
      : effectiveCrucial;

  const maxMechanicBonus =
    maxRedFlags * 25 +
    (crossRefEnabled ? 75 : 0) +
    (timelineEnabled ? 75 : 0) +
    (ipTrailEnabled ? 75 : 0) +
    (equationEnabled ? 100 : 0) +
    (suspectEnabled ? 75 : 0);
  const maxCrucialBonus = maxCrucial * 100;
  const maxTimeBonus = safeTarget > 0 ? 150 : 0;

  const maxPossibleScore =
    safeBasePoints + maxMechanicBonus + maxCrucialBonus + maxTimeBonus;

  const ratio = maxPossibleScore > 0 ? totalScore / maxPossibleScore : 0;
  const accuracyPercent =
    maxPossibleScore > 0 ? Math.min(100, Math.round(ratio * 100)) : 0;

  let rankTitle: RankTitle = 'Junior Sleuth';
  let stars: 1 | 2 | 3 = 1;
  if (accuracyPercent >= 90) {
    rankTitle = 'Master Forensic Fox';
    stars = 3;
  } else if (accuracyPercent >= 70) {
    rankTitle = 'Senior Investigator';
    stars = 2;
  }

  return {
    baseScore,
    mechanicBonus,
    crucialBonus,
    timeBonus,
    mistakePenalty,
    totalScore,
    maxPossibleScore,
    accuracyPercent,
    stars,
    rankTitle,
  };
}
