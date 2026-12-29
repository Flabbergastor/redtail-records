import { getCaseSuspectInterrogation } from '@/data/cases/caseModes';
import {
  INVESTIGATION_STAGES,
  type CaseDefinition,
  type InternalControlId,
  type InvestigationStage,
  type InvestigatorQuestionId,
} from '@/types';
import { calculateCaseScore, type ScoreBreakdown } from './scoring';

export { INVESTIGATION_STAGES };

export interface CaseRunState {
  caseId: string;
  stage: InvestigationStage;
  highestStageReached: InvestigationStage;
  startedAtMs: number;
  elapsedSec: number;
  paused: boolean;
  inspectedDocIds: string[];
  foundRedFlagIds: string[];
  crossRefSolved: boolean;
  timelineSolved: boolean;
  ipTrailSolved: boolean;
  equationSolved: boolean;
  suspectSolved: boolean;
  selectedCrucialIds: string[];
  crucialSubmitted: boolean;
  questionAnswers: Partial<Record<InvestigatorQuestionId, string>>;
  selectedControlIds: InternalControlId[];
  questionsSubmitted: boolean;
  mistakes: number;
  lastFeedback: string | null;
}

export type CaseRunAction =
  | { type: 'GO_TO_STAGE'; targetStage: InvestigationStage }
  | { type: 'ADVANCE_STAGE' }
  | { type: 'INSPECT_DOCUMENT'; docId: string }
  | { type: 'SPOT_RED_FLAG'; flagId: string }
  | { type: 'RECORD_WRONG_CLICK'; reason?: string }
  | {
      type: 'VERIFY_CROSS_REF';
      docAId: string;
      docBId: string;
      selectedMismatchOptionId?: string;
    }
  | { type: 'VERIFY_TIMELINE'; orderedEventIds: string[] }
  | { type: 'VERIFY_IP_TRAIL'; selectedEntryIds: string[] }
  | { type: 'MARK_EQUATION_SOLVED' }
  | { type: 'VERIFY_SUSPECT'; suspectId: string }
  | { type: 'TOGGLE_CRUCIAL_EVIDENCE'; docId: string }
  | { type: 'SUBMIT_CRUCIAL_EVIDENCE' }
  | {
      type: 'ANSWER_QUESTION';
      questionId: InvestigatorQuestionId;
      optionId: string;
    }
  | { type: 'TOGGLE_CONTROL'; controlId: InternalControlId }
  | { type: 'SUBMIT_QUESTIONS' }
  | { type: 'TICK_TIMER'; deltaSec?: number }
  | { type: 'SET_PAUSED'; paused: boolean }
  | { type: 'RESET_CASE'; startedAtMs?: number };

export function createInitialCaseRunState(
  caseDef: CaseDefinition,
  startedAtMs = Date.now(),
): CaseRunState {
  return {
    caseId: caseDef.id,
    stage: 'briefing',
    highestStageReached: 'briefing',
    startedAtMs,
    elapsedSec: 0,
    paused: false,
    inspectedDocIds: [],
    foundRedFlagIds: [],
    crossRefSolved: false,
    timelineSolved: false,
    ipTrailSolved: false,
    equationSolved: false,
    suspectSolved: false,
    selectedCrucialIds: [],
    crucialSubmitted: false,
    questionAnswers: {},
    selectedControlIds: [],
    questionsSubmitted: false,
    mistakes: 0,
    lastFeedback: null,
  };
}

function getStageIndex(stage: InvestigationStage): number {
  return INVESTIGATION_STAGES.indexOf(stage);
}

function maxStage(
  a: InvestigationStage,
  b: InvestigationStage,
): InvestigationStage {
  return getStageIndex(a) >= getStageIndex(b) ? a : b;
}

function isCaseConcluded(state: CaseRunState): boolean {
  return (
    state.questionsSubmitted ||
    state.highestStageReached === 'conclusion_score'
  );
}

export function getAdvanceBlockReason(
  state: CaseRunState,
  caseDef: CaseDefinition,
): string | null {
  switch (state.stage) {
    case 'briefing':
      return null;
    case 'evidence_investigation': {
      const requiredDocs = Math.min(1, caseDef.documents.length);
      if (state.inspectedDocIds.length < requiredDocs) {
        return 'Inspect at least one evidence document before advancing to Crucial Evidence ID.';
      }
      return null;
    }
    case 'crucial_evidence_id': {
      const requiredCrucial = Math.min(1, caseDef.crucialEvidenceIds.length);
      if (
        !state.crucialSubmitted &&
        state.selectedCrucialIds.length < requiredCrucial
      ) {
        return 'Select and submit your crucial evidence documents before advancing.';
      }
      if (!state.crucialSubmitted) {
        return 'Submit your crucial evidence selection before advancing.';
      }
      return null;
    }
    case 'investigator_questions': {
      const allAnswered = caseDef.questions.every(
        (q) => Boolean(state.questionAnswers[q.id]),
      );
      if (!allAnswered) {
        return 'Answer all 4 investigator questions before submitting your final conclusion.';
      }
      if (
        caseDef.recommendedControlIds.length > 0 &&
        state.selectedControlIds.length < 1
      ) {
        return 'Select at least 1 recommended internal control before finishing the case.';
      }
      if (!state.questionsSubmitted) {
        return 'Submit your investigator answers and recommended controls before advancing.';
      }
      return null;
    }
    case 'conclusion_score':
      return 'Case already concluded.';
  }
}

export function canTransitionToStage(
  state: CaseRunState,
  targetStage: InvestigationStage,
  caseDef: CaseDefinition,
): { allowed: boolean; reason?: string } {
  const currentIndex = getStageIndex(state.stage);
  const highestIndex = getStageIndex(state.highestStageReached);
  const targetIndex = getStageIndex(targetStage);

  if (targetIndex === currentIndex) {
    return { allowed: true };
  }

  // Backward review or returning to any stage previously unlocked
  if (targetIndex <= highestIndex) {
    return { allowed: true };
  }

  // Skipping ahead past the next sequential stage
  if (targetIndex > currentIndex + 1) {
    return {
      allowed: false,
      reason: 'Complete the current stage before advancing.',
    };
  }

  const blockReason = getAdvanceBlockReason(state, caseDef);
  if (blockReason) {
    return { allowed: false, reason: blockReason };
  }

  return { allowed: true };
}

function getAllValidFlagIds(caseDef: CaseDefinition): Set<string> {
  const set = new Set<string>();
  for (const doc of caseDef.documents) {
    for (const flag of doc.redFlags) {
      set.add(flag.id);
    }
  }
  return set;
}

export function caseRunReducer(
  state: CaseRunState,
  action: CaseRunAction,
  caseDef: CaseDefinition,
): CaseRunState {
  switch (action.type) {
    case 'GO_TO_STAGE': {
      const check = canTransitionToStage(state, action.targetStage, caseDef);
      if (!check.allowed) {
        return {
          ...state,
          lastFeedback: check.reason ?? 'Stage transition blocked.',
        };
      }
      return {
        ...state,
        stage: action.targetStage,
        highestStageReached: maxStage(
          state.highestStageReached,
          action.targetStage,
        ),
        lastFeedback: null,
      };
    }

    case 'ADVANCE_STAGE': {
      const currentIndex = getStageIndex(state.stage);
      const nextStage = INVESTIGATION_STAGES[currentIndex + 1];
      if (!nextStage) {
        return {
          ...state,
          lastFeedback: 'Case already concluded.',
        };
      }
      const check = canTransitionToStage(state, nextStage, caseDef);
      if (!check.allowed) {
        return {
          ...state,
          lastFeedback: check.reason ?? 'Complete the current stage before advancing.',
        };
      }
      return {
        ...state,
        stage: nextStage,
        highestStageReached: maxStage(state.highestStageReached, nextStage),
        lastFeedback: null,
      };
    }

    case 'INSPECT_DOCUMENT': {
      const exists = caseDef.documents.some((d) => d.id === action.docId);
      if (!exists) return state;
      if (state.inspectedDocIds.includes(action.docId)) {
        return state;
      }
      return {
        ...state,
        inspectedDocIds: [...state.inspectedDocIds, action.docId],
      };
    }

    case 'SPOT_RED_FLAG': {
      if (isCaseConcluded(state)) return state;
      const validIds = getAllValidFlagIds(caseDef);
      if (!validIds.has(action.flagId)) {
        return {
          ...state,
          mistakes: state.mistakes + 1,
          lastFeedback: 'Not a red flag — look closer at the numbers, dates, and domains.',
        };
      }
      if (state.foundRedFlagIds.includes(action.flagId)) {
        return state;
      }
      return {
        ...state,
        foundRedFlagIds: [...state.foundRedFlagIds, action.flagId],
        lastFeedback: 'Red flag spotted! +25 bonus points.',
      };
    }

    case 'RECORD_WRONG_CLICK': {
      if (isCaseConcluded(state)) return state;
      return {
        ...state,
        mistakes: state.mistakes + 1,
        lastFeedback:
          action.reason ?? 'That detail checks out cleanly — keep hunting for inconsistencies.',
      };
    }

    case 'VERIFY_CROSS_REF': {
      if (isCaseConcluded(state) || state.crossRefSolved) return state;
      const pair = caseDef.crossReferencePair;
      if (!pair) return state;

      const pairMatches =
        (action.docAId === pair.docAId && action.docBId === pair.docBId) ||
        (action.docAId === pair.docBId && action.docBId === pair.docAId);

      const optionMatches =
        !pair.correctMismatchOptionId ||
        action.selectedMismatchOptionId === pair.correctMismatchOptionId;

      if (pairMatches && optionMatches) {
        return {
          ...state,
          crossRefSolved: true,
          lastFeedback: `Cross-reference verified: ${pair.mismatchField}. +75 bonus points!`,
        };
      }

      return {
        ...state,
        mistakes: state.mistakes + 1,
        lastFeedback: 'Those documents or mismatch fields do not capture the discrepancy.',
      };
    }

    case 'VERIFY_TIMELINE': {
      if (isCaseConcluded(state) || state.timelineSolved) return state;
      if (caseDef.timelineEvents.length === 0) return state;

      const expectedOrder = [...caseDef.timelineEvents]
        .sort((a, b) => a.correctOrderIndex - b.correctOrderIndex)
        .map((e) => e.id);

      const isMatch =
        action.orderedEventIds.length === expectedOrder.length &&
        action.orderedEventIds.every((id, idx) => id === expectedOrder[idx]);

      if (isMatch) {
        return {
          ...state,
          timelineSolved: true,
          lastFeedback: 'Timeline reconstructed accurately! +75 bonus points.',
        };
      }

      return {
        ...state,
        mistakes: state.mistakes + 1,
        lastFeedback: 'Timeline order is not quite right — check the timestamps on each document.',
      };
    }

    case 'VERIFY_IP_TRAIL': {
      if (isCaseConcluded(state) || state.ipTrailSolved) return state;
      if (caseDef.ipLoginTrail.length === 0) return state;

      const expectedIds = new Set(
        caseDef.ipLoginTrail.filter((e) => e.isMalicious).map((e) => e.id),
      );
      const selectedSet = new Set(action.selectedEntryIds);

      const isMatch =
        selectedSet.size === expectedIds.size &&
        [...expectedIds].every((id) => selectedSet.has(id));

      if (isMatch) {
        return {
          ...state,
          ipTrailSolved: true,
          lastFeedback: 'Malicious login trail isolated! +75 bonus points.',
        };
      }

      return {
        ...state,
        mistakes: state.mistakes + 1,
        lastFeedback: 'Check IP locations, timestamps, and MFA status again.',
      };
    }

    case 'MARK_EQUATION_SOLVED': {
      if (isCaseConcluded(state) || state.equationSolved) return state;
      return {
        ...state,
        equationSolved: true,
        lastFeedback: 'Accounting equation check completed!',
      };
    }

    case 'VERIFY_SUSPECT': {
      const spec = getCaseSuspectInterrogation(caseDef.id);
      if (isCaseConcluded(state) || !spec || state.suspectSolved) return state;
      const target = spec.suspects.find((s) => s.id === action.suspectId);
      if (!target) return state;
      if (target.isLying) {
        return {
          ...state,
          suspectSolved: true,
          lastFeedback: `Alibi broken! ${target.name} caught lying (+75 pts).`,
        };
      }
      return {
        ...state,
        mistakes: state.mistakes + 1,
        lastFeedback: `${target.name}'s statement checks out cleanly — compare details carefully.`,
      };
    }

    case 'TOGGLE_CRUCIAL_EVIDENCE': {
      if (state.crucialSubmitted) return state;
      const docExists = caseDef.documents.some((d) => d.id === action.docId);
      if (!docExists) return state;

      const alreadySelected = state.selectedCrucialIds.includes(action.docId);
      return {
        ...state,
        selectedCrucialIds: alreadySelected
          ? state.selectedCrucialIds.filter((id) => id !== action.docId)
          : [...state.selectedCrucialIds, action.docId],
      };
    }

    case 'SUBMIT_CRUCIAL_EVIDENCE': {
      if (state.crucialSubmitted) {
        return {
          ...state,
          stage: 'investigator_questions',
          highestStageReached: maxStage(
            state.highestStageReached,
            'investigator_questions',
          ),
        };
      }
      if (
        state.selectedCrucialIds.length <
        Math.min(1, caseDef.crucialEvidenceIds.length)
      ) {
        return {
          ...state,
          lastFeedback: 'Select at least one crucial piece of evidence before submitting.',
        };
      }

      const crucialSet = new Set(caseDef.crucialEvidenceIds);
      const selectedSet = new Set(state.selectedCrucialIds);

      let selectionMistakes = 0;
      for (const id of selectedSet) {
        if (!crucialSet.has(id)) selectionMistakes += 1;
      }
      for (const id of crucialSet) {
        if (!selectedSet.has(id)) selectionMistakes += 1;
      }

      return {
        ...state,
        crucialSubmitted: true,
        mistakes: state.mistakes + selectionMistakes,
        stage: 'investigator_questions',
        highestStageReached: maxStage(
          state.highestStageReached,
          'investigator_questions',
        ),
        lastFeedback:
          selectionMistakes === 0
            ? 'Spot-on crucial evidence identification!'
            : 'Crucial evidence recorded. Proceeding to Investigator Questions.',
      };
    }

    case 'ANSWER_QUESTION': {
      if (state.questionsSubmitted) return state;
      const question = caseDef.questions.find((q) => q.id === action.questionId);
      if (!question) return state;
      const validOption = question.options.some((o) => o.id === action.optionId);
      if (!validOption) return state;

      return {
        ...state,
        questionAnswers: {
          ...state.questionAnswers,
          [action.questionId]: action.optionId,
        },
      };
    }

    case 'TOGGLE_CONTROL': {
      if (state.questionsSubmitted) return state;
      const already = state.selectedControlIds.includes(action.controlId);
      return {
        ...state,
        selectedControlIds: already
          ? state.selectedControlIds.filter((id) => id !== action.controlId)
          : [...state.selectedControlIds, action.controlId],
      };
    }

    case 'SUBMIT_QUESTIONS': {
      if (state.questionsSubmitted) {
        return {
          ...state,
          stage: 'conclusion_score',
          highestStageReached: 'conclusion_score',
        };
      }
      const allAnswered = caseDef.questions.every(
        (q) => Boolean(state.questionAnswers[q.id]),
      );
      if (!allAnswered) {
        return {
          ...state,
          lastFeedback: 'Please answer all 4 investigator questions before submitting.',
        };
      }
      if (
        caseDef.recommendedControlIds.length > 0 &&
        state.selectedControlIds.length < 1
      ) {
        return {
          ...state,
          lastFeedback: 'Select at least 1 internal control to protect against this fraud.',
        };
      }

      let wrongAnswers = 0;
      for (const q of caseDef.questions) {
        if (state.questionAnswers[q.id] !== q.correctOptionId) {
          wrongAnswers += 1;
        }
      }

      return {
        ...state,
        questionsSubmitted: true,
        mistakes: state.mistakes + wrongAnswers,
        stage: 'conclusion_score',
        highestStageReached: 'conclusion_score',
        lastFeedback: null,
      };
    }

    case 'TICK_TIMER': {
      if (
        state.paused ||
        state.stage === 'conclusion_score' ||
        isCaseConcluded(state)
      ) {
        return state;
      }
      const delta = action.deltaSec ?? 1;
      if (!Number.isFinite(delta) || delta <= 0) return state;
      return {
        ...state,
        elapsedSec: state.elapsedSec + delta,
      };
    }

    case 'SET_PAUSED': {
      return {
        ...state,
        paused: action.paused,
      };
    }

    case 'RESET_CASE': {
      return createInitialCaseRunState(caseDef, action.startedAtMs ?? Date.now());
    }
  }
}

export function scoreCaseRun(
  state: CaseRunState,
  caseDef: CaseDefinition,
): ScoreBreakdown {
  let questionsCorrect = 0;
  for (const q of caseDef.questions) {
    if (state.questionAnswers[q.id] === q.correctOptionId) {
      questionsCorrect += 1;
    }
  }

  const crucialSet = new Set(caseDef.crucialEvidenceIds);
  let crucialMatches = 0;
  for (const id of new Set(state.selectedCrucialIds)) {
    if (crucialSet.has(id)) {
      crucialMatches += 1;
    }
  }

  const totalRedFlags = caseDef.documents.reduce(
    (sum, doc) => sum + doc.redFlags.length,
    0,
  );

  return calculateCaseScore({
    basePoints: caseDef.basePoints,
    questionsCorrect,
    totalQuestions: caseDef.questions.length,
    redFlagsFound: state.foundRedFlagIds.length,
    crossRefSolved: state.crossRefSolved,
    timelineSolved: state.timelineSolved,
    ipTrailSolved: state.ipTrailSolved,
    equationSolved: state.equationSolved,
    suspectSolved: state.suspectSolved,
    crucialMatches,
    elapsedSec: state.elapsedSec,
    targetTimeSec: caseDef.targetTimeSec,
    mistakes: state.mistakes,
    totalRedFlags,
    hasCrossRef: Boolean(caseDef.crossReferencePair),
    hasTimeline: caseDef.timelineEvents.length > 0,
    hasIpTrail: caseDef.ipLoginTrail.length > 0,
    hasEquationCheck: Boolean(caseDef.equationCheck),
    hasSuspectInterrogation: Boolean(getCaseSuspectInterrogation(caseDef.id)),
    totalCrucialEvidence: caseDef.crucialEvidenceIds.length,
  });
}
