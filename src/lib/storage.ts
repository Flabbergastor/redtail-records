import type {
  CaseProgressRecord,
  CertificationStatus,
  EngagementMetrics,
  InvestigationStage,
  LearningDiagnosticEntry,
  PlayerProfile,
  QuickCaseResult,
  RedtailStoreState,
  SurveySubmission,
} from '@/types';

export const STORAGE_KEY = 'redtail_records_state_v1';

export function createInitialStoreState(freeLimit = 250): RedtailStoreState {
  const safeLimit = Number.isFinite(freeLimit) && freeLimit > 0 ? freeLimit : 250;
  return {
    version: 1,
    player: null,
    caseProgress: {},
    quickCaseResults: {},
    learningDiagnostics: [],
    metrics: {
      casesStarted: 0,
      casesCompleted: 0,
      totalDurationSec: 0,
      averageCaseDurationSec: 0,
      replayCount: 0,
      perCaseStats: {},
      lastUpdatedIso: '',
    },
    survey: {
      status: 'pending',
    },
    certification: {
      freeSlotsTotal: safeLimit,
      freeSlotsRemaining: safeLimit,
      claimedCount: 0,
      stripeMode: 'placeholder',
      attempts: 0,
      bestScorePercent: 0,
      passed: false,
    },
  };
}

export const createDefaultStoreState = createInitialStoreState;

export function isStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const storage = window.localStorage;
    if (!storage) return false;
    const probeKey = '__redtail_storage_probe__';
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseStoreState(
  raw: string | null,
  freeLimit = 250,
): RedtailStoreState {
  const fallback = createInitialStoreState(freeLimit);
  if (!raw) return fallback;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed) || parsed.version !== 1) {
      return fallback;
    }

    const playerRaw = parsed.player;
    const player: PlayerProfile | null =
      isPlainRecord(playerRaw) &&
      typeof playerRaw.alias === 'string' &&
      typeof playerRaw.ageConfirmed === 'boolean'
        ? {
            alias: playerRaw.alias,
            ageConfirmed: playerRaw.ageConfirmed,
            confirmedAtIso:
              typeof playerRaw.confirmedAtIso === 'string'
                ? playerRaw.confirmedAtIso
                : '',
          }
        : null;

    const metricsRaw = isPlainRecord(parsed.metrics) ? parsed.metrics : {};
    const metrics: EngagementMetrics = {
      casesStarted:
        typeof metricsRaw.casesStarted === 'number' ? metricsRaw.casesStarted : 0,
      casesCompleted:
        typeof metricsRaw.casesCompleted === 'number'
          ? metricsRaw.casesCompleted
          : 0,
      totalDurationSec:
        typeof metricsRaw.totalDurationSec === 'number'
          ? metricsRaw.totalDurationSec
          : 0,
      averageCaseDurationSec:
        typeof metricsRaw.averageCaseDurationSec === 'number'
          ? metricsRaw.averageCaseDurationSec
          : 0,
      replayCount:
        typeof metricsRaw.replayCount === 'number' ? metricsRaw.replayCount : 0,
      perCaseStats: isPlainRecord(metricsRaw.perCaseStats)
        ? (metricsRaw.perCaseStats as EngagementMetrics['perCaseStats'])
        : {},
      lastUpdatedIso:
        typeof metricsRaw.lastUpdatedIso === 'string'
          ? metricsRaw.lastUpdatedIso
          : '',
    };

    const surveyRaw = isPlainRecord(parsed.survey) ? parsed.survey : {};
    const validSurveyStatus =
      surveyRaw.status === 'pending' ||
      surveyRaw.status === 'snoozed' ||
      surveyRaw.status === 'submitted' ||
      surveyRaw.status === 'dismissed'
        ? surveyRaw.status
        : 'pending';

    const certRaw = isPlainRecord(parsed.certification)
      ? parsed.certification
      : {};
    const certification: CertificationStatus = {
      freeSlotsTotal:
        typeof certRaw.freeSlotsTotal === 'number'
          ? certRaw.freeSlotsTotal
          : fallback.certification.freeSlotsTotal,
      freeSlotsRemaining:
        typeof certRaw.freeSlotsRemaining === 'number'
          ? certRaw.freeSlotsRemaining
          : fallback.certification.freeSlotsRemaining,
      claimedCount:
        typeof certRaw.claimedCount === 'number' ? certRaw.claimedCount : 0,
      stripeMode: certRaw.stripeMode === 'live' ? 'live' : 'placeholder',
      attempts: typeof certRaw.attempts === 'number' ? certRaw.attempts : 0,
      bestScorePercent:
        typeof certRaw.bestScorePercent === 'number'
          ? certRaw.bestScorePercent
          : 0,
      passed: typeof certRaw.passed === 'boolean' ? certRaw.passed : false,
      certificate: isPlainRecord(certRaw.certificate)
        ? (certRaw.certificate as unknown as CertificationStatus['certificate'])
        : undefined,
    };

    const quickResultsRaw = isPlainRecord(parsed.quickCaseResults)
      ? (parsed.quickCaseResults as Record<string, QuickCaseResult>)
      : {};
    const diagnosticsRaw = Array.isArray(parsed.learningDiagnostics)
      ? (parsed.learningDiagnostics as LearningDiagnosticEntry[]).filter(
          (item) =>
            isPlainRecord(item) &&
            typeof item.id === 'string' &&
            typeof item.source === 'string' &&
            typeof item.prompt === 'string',
        )
      : [];

    return {
      version: 1,
      player,
      caseProgress: isPlainRecord(parsed.caseProgress)
        ? (parsed.caseProgress as Record<string, CaseProgressRecord>)
        : {},
      quickCaseResults: quickResultsRaw,
      learningDiagnostics: diagnosticsRaw,
      metrics,
      survey: {
        status: validSurveyStatus,
        submission: isPlainRecord(surveyRaw.submission)
          ? (surveyRaw.submission as unknown as SurveySubmission)
          : undefined,
        updatedAtIso:
          typeof surveyRaw.updatedAtIso === 'string'
            ? surveyRaw.updatedAtIso
            : undefined,
      },
      certification,
    };
  } catch {
    return fallback;
  }
}

export const STORE_UPDATED_EVENT = 'redtail:store-updated';

function emitStoreUpdatedEvent(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event(STORE_UPDATED_EVENT));
  }
}

export function loadStoreState(freeLimit = 250): RedtailStoreState {
  const fallback = createInitialStoreState(freeLimit);
  if (!isStorageAvailable()) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parseStoreState(raw, freeLimit);
  } catch {
    return fallback;
  }
}

export function saveStoreState(state: RedtailStoreState): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    emitStoreUpdatedEvent();
    return true;
  } catch {
    return false;
  }
}

export function clearStoreState(): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    emitStoreUpdatedEvent();
  } catch {
    // Ignore storage errors on clear
  }
}

export function withPlayerProfile(
  state: RedtailStoreState,
  profile: PlayerProfile,
): RedtailStoreState {
  return {
    ...state,
    player: profile,
  };
}

export function withoutPlayerProfile(
  state: RedtailStoreState,
): RedtailStoreState {
  return {
    ...state,
    player: null,
  };
}

export function recordCaseStartState(
  state: RedtailStoreState,
  caseId: string,
  nowIso = new Date().toISOString(),
  stage: InvestigationStage = 'briefing',
): RedtailStoreState {
  const prevProgress = state.caseProgress[caseId];
  const isReplay = prevProgress?.status === 'completed';

  const prevMetric = state.metrics.perCaseStats[caseId] ?? {
    starts: 0,
    completions: 0,
    replays: 0,
    bestScore: 0,
    lastDurationSec: 0,
  };

  const nextProgress: CaseProgressRecord = prevProgress
    ? {
        ...prevProgress,
        status: isReplay ? 'completed' : 'in_progress',
        currentStage: stage,
        attempts: prevProgress.attempts + 1,
        replays: isReplay ? prevProgress.replays + 1 : prevProgress.replays,
        lastPlayedAtIso: nowIso,
      }
    : {
        caseId,
        status: 'in_progress',
        currentStage: stage,
        bestScore: 0,
        lastScore: 0,
        bestStars: 0,
        attempts: 1,
        completions: 0,
        replays: 0,
        lastDurationSec: 0,
        bestDurationSec: null,
        lastPlayedAtIso: nowIso,
      };

  return {
    ...state,
    caseProgress: {
      ...state.caseProgress,
      [caseId]: nextProgress,
    },
    metrics: {
      ...state.metrics,
      casesStarted: state.metrics.casesStarted + 1,
      replayCount: isReplay
        ? state.metrics.replayCount + 1
        : state.metrics.replayCount,
      perCaseStats: {
        ...state.metrics.perCaseStats,
        [caseId]: {
          ...prevMetric,
          starts: prevMetric.starts + 1,
          replays: isReplay ? prevMetric.replays + 1 : prevMetric.replays,
        },
      },
      lastUpdatedIso: nowIso,
    },
  };
}

export interface CaseCompletionInput {
  caseId: string;
  score: number;
  stars: 1 | 2 | 3;
  durationSec: number;
  accuracyPercent?: number;
}

export function recordCaseCompletionState(
  state: RedtailStoreState,
  input: CaseCompletionInput,
  nowIso = new Date().toISOString(),
): RedtailStoreState {
  const safeScore = Math.max(0, Number.isFinite(input.score) ? input.score : 0);
  const safeDuration = Math.max(
    0,
    Number.isFinite(input.durationSec) ? Math.round(input.durationSec) : 0,
  );
  const safeAccuracy =
    input.accuracyPercent !== undefined && Number.isFinite(input.accuracyPercent)
      ? Math.max(0, Math.min(100, Math.round(input.accuracyPercent)))
      : undefined;

  const prevProgress = state.caseProgress[input.caseId];
  const bestScore = Math.max(prevProgress?.bestScore ?? 0, safeScore);
  const bestStars = Math.max(prevProgress?.bestStars ?? 0, input.stars) as
    | 0
    | 1
    | 2
    | 3;
  const bestAccuracyPercent =
    safeAccuracy !== undefined
      ? Math.max(prevProgress?.bestAccuracyPercent ?? 0, safeAccuracy)
      : prevProgress?.bestAccuracyPercent;
  const passedThisRun =
    safeAccuracy !== undefined ? safeAccuracy >= 70 : input.stars >= 2;
  const passed = Boolean(prevProgress?.passed || passedThisRun);
  const bestDurationSec =
    prevProgress?.bestDurationSec !== null &&
    prevProgress?.bestDurationSec !== undefined
      ? Math.min(prevProgress.bestDurationSec, safeDuration)
      : safeDuration;

  const nextProgress: CaseProgressRecord = {
    caseId: input.caseId,
    status: 'completed',
    currentStage: 'conclusion_score',
    bestScore,
    lastScore: safeScore,
    bestStars,
    ...(bestAccuracyPercent !== undefined ? { bestAccuracyPercent } : {}),
    passed,
    attempts: prevProgress?.attempts ?? 1,
    completions: (prevProgress?.completions ?? 0) + 1,
    replays: prevProgress?.replays ?? 0,
    lastDurationSec: safeDuration,
    bestDurationSec,
    lastPlayedAtIso: nowIso,
    completedAtIso: prevProgress?.completedAtIso ?? nowIso,
  };

  const prevMetric = state.metrics.perCaseStats[input.caseId] ?? {
    starts: 1,
    completions: 0,
    replays: 0,
    bestScore: 0,
    lastDurationSec: 0,
  };

  const nextCompletedTotal = state.metrics.casesCompleted + 1;
  const nextDurationTotal = state.metrics.totalDurationSec + safeDuration;
  const nextAverage =
    nextCompletedTotal > 0
      ? Math.round(nextDurationTotal / nextCompletedTotal)
      : 0;

  return {
    ...state,
    caseProgress: {
      ...state.caseProgress,
      [input.caseId]: nextProgress,
    },
    metrics: {
      ...state.metrics,
      casesCompleted: nextCompletedTotal,
      totalDurationSec: nextDurationTotal,
      averageCaseDurationSec: nextAverage,
      perCaseStats: {
        ...state.metrics.perCaseStats,
        [input.caseId]: {
          ...prevMetric,
          completions: prevMetric.completions + 1,
          bestScore: Math.max(prevMetric.bestScore, safeScore),
          lastDurationSec: safeDuration,
        },
      },
      lastUpdatedIso: nowIso,
    },
  };
}

export function recordSurveyState(
  state: RedtailStoreState,
  submission: SurveySubmission,
  nowIso = new Date().toISOString(),
): RedtailStoreState {
  return {
    ...state,
    survey: {
      status: 'submitted',
      submission,
      updatedAtIso: nowIso,
    },
  };
}

export function dismissSurveyState(
  state: RedtailStoreState,
  permanent: boolean,
  nowIso = new Date().toISOString(),
): RedtailStoreState {
  if (state.survey.status === 'submitted') {
    return state;
  }
  return {
    ...state,
    survey: {
      ...state.survey,
      status: permanent ? 'dismissed' : 'snoozed',
      updatedAtIso: nowIso,
    },
  };
}

export function shouldPromptPostCaseSurvey(state: RedtailStoreState): boolean {
  if (
    state.survey.status === 'submitted' ||
    state.survey.status === 'dismissed'
  ) {
    return false;
  }

  const completedCount = state.metrics.casesCompleted;
  if (state.survey.status === 'pending') {
    return completedCount >= 1;
  }

  if (state.survey.status === 'snoozed') {
    return completedCount >= 3;
  }

  return false;
}

export function withCertificationStatus(
  state: RedtailStoreState,
  patch: Partial<CertificationStatus>,
): RedtailStoreState {
  return {
    ...state,
    certification: {
      ...state.certification,
      ...patch,
    },
  };
}

export interface QuickCaseResultInput {
  spliceId: string;
  correct: boolean;
  xpEarned: number;
  durationSec: number;
}

export function recordQuickCaseResultState(
  state: RedtailStoreState,
  input: QuickCaseResultInput,
  nowIso = new Date().toISOString(),
): RedtailStoreState {
  const prevMap = state.quickCaseResults ?? {};
  const prev = prevMap[input.spliceId];
  const safeXp = Math.max(0, Math.round(input.xpEarned));
  const safeDuration = Math.max(1, Math.round(input.durationSec));

  const nextRecord: QuickCaseResult = {
    spliceId: input.spliceId,
    completed: true,
    correct: Boolean(prev?.correct || input.correct),
    xpEarned: Math.max(prev?.xpEarned ?? 0, safeXp),
    bestTimeSec: prev ? Math.min(prev.bestTimeSec, safeDuration) : safeDuration,
    attempts: (prev?.attempts ?? 0) + 1,
    lastPlayedAtIso: nowIso,
  };

  return {
    ...state,
    quickCaseResults: {
      ...prevMap,
      [input.spliceId]: nextRecord,
    },
  };
}

const MAX_DIAGNOSTICS_ENTRIES = 120;

export function recordLearningDiagnosticsState(
  state: RedtailStoreState,
  newMistakes: LearningDiagnosticEntry[],
  resolvedIds: string[] = [],
): RedtailStoreState {
  const prev = state.learningDiagnostics ?? [];
  const removeSet = new Set<string>(resolvedIds);
  for (const item of newMistakes) {
    removeSet.add(item.id);
  }
  const kept = prev.filter((item) => !removeSet.has(item.id));
  const merged = [...newMistakes, ...kept].slice(0, MAX_DIAGNOSTICS_ENTRIES);

  return {
    ...state,
    learningDiagnostics: merged,
  };
}
