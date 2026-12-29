import { ALL_CASES } from '@/data/cases';
import { QUICK_SPLICES } from '@/data/cases/quickSplices';
import { getAllGlossaryItems, type CaseVocabItem } from '@/lib/caseVocab';
import { isCaseClearedPassing } from '@/lib/ranks';
import type {
  DiagnosticPillar,
  LearningDiagnosticEntry,
  RedtailStoreState,
} from '@/types';

export interface PillarMasteryStat {
  pillar: DiagnosticPillar;
  label: string;
  casesCleared: number;
  totalCases: number;
  splicesCleared: number;
  totalSplices: number;
  mistakeCount: number;
  averageAccuracy: number | null;
  strength: 'strong' | 'building' | 'needs_practice' | 'not_started';
}

export interface ImprovementPracticeItem {
  id: string;
  title: string;
  type: 'case' | 'quick_splice';
  href: string;
  reason: string;
}

export interface LearningProgressReportData {
  totalCasesAttempted: number;
  casesCleared: number;
  totalCases: number;
  quickSplicesCompleted: number;
  quickSplicesAccurate: number;
  totalQuickSplices: number;
  certAttempts: number;
  certBestScore: number;
  certPassed: boolean;
  openMistakesCount: number;
  overallAccuracyPercent: number | null;
  pillarStats: PillarMasteryStat[];
  mistakes: LearningDiagnosticEntry[];
  improvementPlan: {
    focusPillar: DiagnosticPillar | null;
    focusLabel: string;
    priorityVocab: CaseVocabItem[];
    recommendedLab: {
      id: string;
      title: string;
      reason: string;
      href: string;
    };
    recommendedPractice: ImprovementPracticeItem[];
  };
}

export const DIAGNOSTIC_PILLAR_LABELS: Record<DiagnosticPillar, string> = {
  business_accounting: 'Business & Accounting',
  personal_finance: 'Personal Finance',
  investment: 'Investment Fraud',
  cybersecurity: 'Cybersecurity & Controls',
};

const LAB_BY_PILLAR: Record<
  DiagnosticPillar,
  { id: string; title: string; reason: string; href: string }
> = {
  business_accounting: {
    id: 'accounting_profit',
    title: 'Accounting Equation & Profit Margin Lab',
    reason:
      'Practice balancing Assets = Liabilities + Equity and checking revenue spikes against real cash.',
    href: '/learn?tab=equations',
  },
  personal_finance: {
    id: 'credit_roi',
    title: 'Credit Utilization & ROI Scam Check Lab',
    reason:
      'Spot unrealistic return pitches and check everyday banking thresholds in the Equation Lab.',
    href: '/learn?tab=equations',
  },
  investment: {
    id: 'healthtech_valuation',
    title: 'Hamilton Partners 2.4x Valuation Lab',
    reason:
      'Compare founder pitch valuations against the 2.4x HealthTech M&A multiple and SaaS ARR benchmarks.',
    href: '/learn?tab=equations',
  },
  cybersecurity: {
    id: 'cyber_controls',
    title: 'Cyber Defense & Internal Controls Guide',
    reason:
      'Review phishing domains, SIM-swap defenses, and segregation of duties rules.',
    href: '/learn?tab=cyber',
  },
};

export function mapCertTopicToDiagnosticPillar(topic: string): DiagnosticPillar {
  const normalized = topic.toLowerCase();
  if (
    normalized.includes('cyber') ||
    normalized.includes('phish') ||
    normalized.includes('control') ||
    normalized.includes('ato') ||
    normalized.includes('bec')
  ) {
    return 'cybersecurity';
  }
  if (
    normalized.includes('invest') ||
    normalized.includes('ponzi') ||
    normalized.includes('valuation') ||
    normalized.includes('market')
  ) {
    return 'investment';
  }
  if (
    normalized.includes('personal') ||
    normalized.includes('bank') ||
    normalized.includes('job') ||
    normalized.includes('identity')
  ) {
    return 'personal_finance';
  }
  return 'business_accounting';
}

function getStrength(
  accuracy: number | null,
  mistakeCount: number,
  attempted: number,
): PillarMasteryStat['strength'] {
  if (attempted === 0 && mistakeCount === 0) return 'not_started';
  if (accuracy !== null && accuracy >= 85 && mistakeCount === 0) return 'strong';
  if (mistakeCount >= 2 || (accuracy !== null && accuracy < 70)) {
    return 'needs_practice';
  }
  return 'building';
}

export function buildLearningProgressReport(
  store: RedtailStoreState,
): LearningProgressReportData {
  const progressMap = store.caseProgress ?? {};
  const quickMap = store.quickCaseResults ?? {};
  const mistakes = [...(store.learningDiagnostics ?? [])].sort((a, b) =>
    b.recordedAtIso.localeCompare(a.recordedAtIso),
  );

  const completedCaseRecords = Object.values(progressMap).filter(
    (r) => r.status === 'completed',
  );
  const casesCleared = completedCaseRecords.filter((r) =>
    isCaseClearedPassing(r),
  ).length;
  const quickResults = Object.values(quickMap).filter((r) => r.completed);
  const quickSplicesAccurate = quickResults.filter((r) => r.correct).length;

  const accuracySamples: number[] = [];
  for (const r of completedCaseRecords) {
    if (typeof r.bestAccuracyPercent === 'number') {
      accuracySamples.push(r.bestAccuracyPercent);
    }
  }
  for (const q of quickResults) {
    accuracySamples.push(q.correct ? 100 : 0);
  }
  const overallAccuracyPercent =
    accuracySamples.length > 0
      ? Math.round(
          accuracySamples.reduce((sum, v) => sum + v, 0) /
            accuracySamples.length,
        )
      : null;

  const pillars: DiagnosticPillar[] = [
    'business_accounting',
    'personal_finance',
    'investment',
    'cybersecurity',
  ];

  const pillarStats: PillarMasteryStat[] = pillars.map((pillar) => {
    const pillarCases =
      pillar === 'cybersecurity'
        ? ALL_CASES.filter((c) => c.cyberVectors.length > 0)
        : ALL_CASES.filter((c) => c.fraudPillar === pillar);
    const pillarSplices = QUICK_SPLICES.filter(
      (s) => s.diagnosticPillar === pillar,
    );

    const caseClearedCount = pillarCases.filter((c) =>
      isCaseClearedPassing(progressMap[c.id]),
    ).length;
    const spliceClearedCount = pillarSplices.filter(
      (s) => quickMap[s.id]?.correct === true,
    ).length;
    const mistakeCount = mistakes.filter((m) => m.pillar === pillar).length;

    const pillarSamples: number[] = [];
    for (const c of pillarCases) {
      const rec = progressMap[c.id];
      if (rec?.status === 'completed' && typeof rec.bestAccuracyPercent === 'number') {
        pillarSamples.push(rec.bestAccuracyPercent);
      }
    }
    for (const s of pillarSplices) {
      const qr = quickMap[s.id];
      if (qr?.completed) {
        pillarSamples.push(qr.correct ? 100 : 0);
      }
    }

    const averageAccuracy =
      pillarSamples.length > 0
        ? Math.round(
            pillarSamples.reduce((sum, v) => sum + v, 0) / pillarSamples.length,
          )
        : null;

    return {
      pillar,
      label: DIAGNOSTIC_PILLAR_LABELS[pillar],
      casesCleared: caseClearedCount,
      totalCases: pillarCases.length,
      splicesCleared: spliceClearedCount,
      totalSplices: pillarSplices.length,
      mistakeCount,
      averageAccuracy,
      strength: getStrength(averageAccuracy, mistakeCount, pillarSamples.length),
    };
  });

  // Determine focus pillar: most mistakes first, then lowest attempted accuracy
  const withMistakes = [...pillarStats]
    .filter((p) => p.mistakeCount > 0)
    .sort((a, b) => b.mistakeCount - a.mistakeCount);
  const weakAttempted = [...pillarStats]
    .filter((p) => p.averageAccuracy !== null && p.averageAccuracy < 85)
    .sort((a, b) => (a.averageAccuracy ?? 100) - (b.averageAccuracy ?? 100));

  const focusPillar: DiagnosticPillar | null =
    withMistakes[0]?.pillar ?? weakAttempted[0]?.pillar ?? null;
  const focusLabel = focusPillar
    ? DIAGNOSTIC_PILLAR_LABELS[focusPillar]
    : 'Getting Started';

  const glossaryById = new Map(
    getAllGlossaryItems().map((item) => [item.id, item]),
  );
  const priorityVocab: CaseVocabItem[] = [];
  const seenVocab = new Set<string>();
  for (const m of mistakes) {
    for (const vid of m.vocabTermIds) {
      if (seenVocab.has(vid)) continue;
      const item = glossaryById.get(vid);
      if (item) {
        seenVocab.add(vid);
        priorityVocab.push(item);
      }
      if (priorityVocab.length >= 6) break;
    }
    if (priorityVocab.length >= 6) break;
  }

  const targetPillar = focusPillar ?? 'business_accounting';
  const recommendedLab = LAB_BY_PILLAR[targetPillar];

  const recommendedPractice: ImprovementPracticeItem[] = [];
  const targetSplices = QUICK_SPLICES.filter(
    (s) =>
      (focusPillar ? s.diagnosticPillar === focusPillar : true) &&
      !quickMap[s.id]?.correct,
  );
  for (const sp of targetSplices.slice(0, 2)) {
    recommendedPractice.push({
      id: `rec-${sp.id}`,
      title: `1-Min Splice: ${sp.title}`,
      type: 'quick_splice',
      href: `/quick-cases?splice=${sp.id}`,
      reason: `Fast 60-second drill on ${DIAGNOSTIC_PILLAR_LABELS[sp.diagnosticPillar]}.`,
    });
  }

  const targetCases = ALL_CASES.filter((c) => {
    const matchesPillar =
      !focusPillar || focusPillar === 'cybersecurity'
        ? true
        : c.fraudPillar === focusPillar;
    return matchesPillar && !isCaseClearedPassing(progressMap[c.id]);
  });
  for (const c of targetCases) {
    if (recommendedPractice.length >= 3) break;
    recommendedPractice.push({
      id: `rec-${c.id}`,
      title: c.title,
      type: 'case',
      href: `/cases/${c.slug}`,
      reason: `Full dossier investigation targeting ${DIAGNOSTIC_PILLAR_LABELS[focusPillar ?? c.fraudPillar]}.`,
    });
  }

  return {
    totalCasesAttempted: Object.keys(progressMap).length,
    casesCleared,
    totalCases: ALL_CASES.length,
    quickSplicesCompleted: quickResults.length,
    quickSplicesAccurate,
    totalQuickSplices: QUICK_SPLICES.length,
    certAttempts: store.certification.attempts,
    certBestScore: store.certification.bestScorePercent,
    certPassed: store.certification.passed,
    openMistakesCount: mistakes.length,
    overallAccuracyPercent,
    pillarStats,
    mistakes,
    improvementPlan: {
      focusPillar,
      focusLabel,
      priorityVocab,
      recommendedLab,
      recommendedPractice,
    },
  };
}
