import type { InvestigationStage } from './case';
import type { CertificationStatus } from './certification';

export interface PlayerProfile {
  alias: string;
  ageConfirmed: boolean;
  confirmedAtIso: string;
}

export interface CaseProgressRecord {
  caseId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  currentStage: InvestigationStage;
  bestScore: number;
  lastScore: number;
  bestStars: 0 | 1 | 2 | 3;
  bestAccuracyPercent?: number;
  passed?: boolean;
  attempts: number;
  completions: number;
  replays: number;
  lastDurationSec: number;
  bestDurationSec: number | null;
  lastPlayedAtIso: string;
  completedAtIso?: string;
}

export interface PerCaseMetricStat {
  starts: number;
  completions: number;
  replays: number;
  bestScore: number;
  lastDurationSec: number;
}

export interface EngagementMetrics {
  casesStarted: number;
  casesCompleted: number;
  totalDurationSec: number;
  averageCaseDurationSec: number;
  replayCount: number;
  perCaseStats: Record<string, PerCaseMetricStat>;
  lastUpdatedIso: string;
}

export interface SurveySubmission {
  funRating: 1 | 2 | 3 | 4 | 5;
  difficultyRating: 'Too Easy' | 'Just Right' | 'Too Hard';
  learnedSomething: 'Yes' | 'Somewhat' | 'No';
  wouldRecommend: 'Yes' | 'Maybe' | 'No';
  wouldPlayMore: 'Yes' | 'Maybe' | 'No';
  optionalFeedback?: string;
  submittedAtIso: string;
}

export interface SurveyState {
  status: 'pending' | 'snoozed' | 'submitted' | 'dismissed';
  submission?: SurveySubmission;
  updatedAtIso?: string;
}

export interface QuickCaseResult {
  spliceId: string;
  completed: boolean;
  correct: boolean;
  xpEarned: number;
  bestTimeSec: number;
  attempts: number;
  lastPlayedAtIso: string;
}

export type DiagnosticPillar =
  | 'business_accounting'
  | 'personal_finance'
  | 'investment'
  | 'cybersecurity';

export interface LearningDiagnosticEntry {
  id: string;
  source: 'case' | 'quick_splice' | 'certification';
  sourceId: string;
  sourceTitle: string;
  sourceHref: string;
  pillar: DiagnosticPillar;
  prompt: string;
  selectedAnswer: string;
  correctAnswer: string;
  explanation: string;
  improvementTip: string;
  vocabTermIds: string[];
  recordedAtIso: string;
}

export interface RedtailStoreState {
  version: 1;
  player: PlayerProfile | null;
  caseProgress: Record<string, CaseProgressRecord>;
  quickCaseResults?: Record<string, QuickCaseResult>;
  learningDiagnostics?: LearningDiagnosticEntry[];
  metrics: EngagementMetrics;
  survey: SurveyState;
  certification: CertificationStatus;
}
