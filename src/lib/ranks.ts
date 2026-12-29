import type { CaseProgressRecord, QuickCaseResult } from '@/types';

export const CASE_PASS_ACCURACY_PERCENT = 70;

export interface DetectiveRankTier {
  name: string;
  minXp: number;
}

export const DETECTIVE_RANKS: DetectiveRankTier[] = [
  { name: 'Rookie Fox', minXp: 0 },
  { name: 'Street Sleuth', minXp: 1500 },
  { name: 'Forensic Agent', minXp: 4000 },
  { name: 'Lead Auditor', minXp: 7500 },
  { name: 'Master Redtail', minXp: 12000 },
];

export interface DetectiveRankSummary {
  level: number;
  totalXp: number;
  rankName: string;
  nextRankName: string | null;
  nextRankXp: number | null;
  progressPercent: number;
  clearedCasesCount: number;
}

export interface ArcadeGradeInfo {
  letter: 'S' | 'A' | 'B' | 'C' | 'D';
  label: string;
  colorClass: string;
}

export function getArcadeGrade(accuracyPercent: number): ArcadeGradeInfo {
  if (accuracyPercent >= 95) {
    return {
      letter: 'S',
      label: 'LEGENDARY SLEUTH',
      colorClass: 'border-brand-coral bg-brand-coral text-ink-charcoal',
    };
  }
  if (accuracyPercent >= 85) {
    return {
      letter: 'A',
      label: 'ACE DETECTIVE',
      colorClass: 'border-semantic-verified bg-semantic-verified text-white',
    };
  }
  if (accuracyPercent >= CASE_PASS_ACCURACY_PERCENT) {
    return {
      letter: 'B',
      label: 'CASE CLEARED',
      colorClass: 'border-brand-primary bg-brand-primary text-white',
    };
  }
  if (accuracyPercent >= 50) {
    return {
      letter: 'C',
      label: 'NEEDS REVIEW',
      colorClass: 'border-brand-rust bg-brand-rust text-white',
    };
  }
  return {
    letter: 'D',
    label: 'COLD TRAIL',
    colorClass: 'border-surface-cream/40 bg-surface-slate text-surface-cream',
  };
}

export function isCaseClearedPassing(record?: CaseProgressRecord): boolean {
  if (!record || record.status !== 'completed') return false;
  if (record.passed !== undefined) return record.passed;
  if (record.bestAccuracyPercent !== undefined) {
    return record.bestAccuracyPercent >= CASE_PASS_ACCURACY_PERCENT;
  }
  return record.bestStars >= 2;
}

export function getDetectiveRankSummary(
  caseProgress: Record<string, CaseProgressRecord>,
  quickCaseResults?: Record<string, QuickCaseResult>,
): DetectiveRankSummary {
  const records = Object.values(caseProgress);
  const caseXp = records.reduce((sum, rec) => sum + (rec.bestScore || 0), 0);
  const spliceXp = quickCaseResults
    ? Object.values(quickCaseResults).reduce(
        (sum, rec) => sum + (rec.xpEarned || 0),
        0,
      )
    : 0;
  const totalXp = caseXp + spliceXp;
  const clearedCasesCount = records.filter((rec) =>
    isCaseClearedPassing(rec),
  ).length;

  let currentIdx = 0;
  for (let i = 0; i < DETECTIVE_RANKS.length; i += 1) {
    if (totalXp >= DETECTIVE_RANKS[i]!.minXp) {
      currentIdx = i;
    }
  }

  const level = currentIdx + 1;
  const current = DETECTIVE_RANKS[currentIdx]!;
  const next = DETECTIVE_RANKS[currentIdx + 1] ?? null;

  if (!next) {
    return {
      level,
      totalXp,
      rankName: current.name,
      nextRankName: null,
      nextRankXp: null,
      progressPercent: 100,
      clearedCasesCount,
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const gained = Math.max(0, totalXp - current.minXp);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));

  return {
    level,
    totalXp,
    rankName: current.name,
    nextRankName: next.name,
    nextRankXp: next.minXp,
    progressPercent,
    clearedCasesCount,
  };
}
