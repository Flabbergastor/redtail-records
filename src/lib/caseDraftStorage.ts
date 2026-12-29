import type { CaseRunState } from '@/lib/caseStateMachine';
import { isStorageAvailable } from '@/lib/storage';
import type { CaseDefinition, CaseProgressRecord } from '@/types';

export const CASE_DRAFTS_STORAGE_KEY = 'redtail_case_drafts_v1';

export interface SavedCaseDraft {
  state: CaseRunState;
  activeDocIndex: number;
  selectedIpIds: string[];
  updatedAtIso: string;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadAllCaseDrafts(): Record<string, SavedCaseDraft> {
  if (!isStorageAvailable()) return {};
  try {
    const raw = window.localStorage.getItem(CASE_DRAFTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) return {};

    const valid: Record<string, SavedCaseDraft> = {};
    for (const [caseId, entry] of Object.entries(parsed)) {
      if (
        isPlainRecord(entry) &&
        isPlainRecord(entry.state) &&
        typeof entry.state.stage === 'string' &&
        Array.isArray(entry.selectedIpIds)
      ) {
        valid[caseId] = entry as unknown as SavedCaseDraft;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export function loadCaseDraft(caseId: string): SavedCaseDraft | null {
  const all = loadAllCaseDrafts();
  return all[caseId] ?? null;
}

export function saveCaseDraft(caseId: string, draft: SavedCaseDraft): void {
  if (!isStorageAvailable()) return;
  try {
    const all = loadAllCaseDrafts();
    all[caseId] = draft;
    window.localStorage.setItem(CASE_DRAFTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearCaseDraft(caseId: string): void {
  if (!isStorageAvailable()) return;
  try {
    const all = loadAllCaseDrafts();
    if (caseId in all) {
      delete all[caseId];
      window.localStorage.setItem(CASE_DRAFTS_STORAGE_KEY, JSON.stringify(all));
    }
  } catch {
    // Ignore storage errors
  }
}

export function computeCaseProgressPercent(
  caseDef: CaseDefinition,
  draft: SavedCaseDraft | null,
  progress?: CaseProgressRecord,
): number {
  if (progress?.status === 'completed') {
    return 100;
  }
  if (!draft) {
    return 0;
  }

  const s = draft.state;
  switch (s.stage) {
    case 'briefing':
      return 15;
    case 'evidence_investigation': {
      const totalFlags = caseDef.documents.reduce(
        (sum, d) => sum + d.redFlags.length,
        0,
      );
      const totalMechanics =
        (caseDef.crossReferencePair ? 1 : 0) +
        (caseDef.timelineEvents.length > 0 ? 1 : 0) +
        (caseDef.ipLoginTrail.length > 0 ? 1 : 0) +
        (caseDef.equationCheck ? 1 : 0);

      const solvedMechanics =
        (caseDef.crossReferencePair && s.crossRefSolved ? 1 : 0) +
        (caseDef.timelineEvents.length > 0 && s.timelineSolved ? 1 : 0) +
        (caseDef.ipLoginTrail.length > 0 && s.ipTrailSolved ? 1 : 0) +
        (caseDef.equationCheck && s.equationSolved ? 1 : 0);

      const flagRatio = totalFlags > 0 ? s.foundRedFlagIds.length / totalFlags : 0;
      const mechRatio = totalMechanics > 0 ? solvedMechanics / totalMechanics : 0;
      const weighted = Math.round(((flagRatio + mechRatio) / 2) * 40);
      return Math.min(65, 25 + weighted);
    }
    case 'crucial_evidence_id':
      return 75;
    case 'investigator_questions':
      return 90;
    case 'conclusion_score':
      return 100;
  }
}
