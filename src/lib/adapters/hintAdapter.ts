import type { InvestigationStage } from '@/types';

export interface HintRequest {
  caseId: string;
  stage: InvestigationStage;
  finnickTip?: string;
  remainingRedFlags?: number;
  unsolvedMechanics?: string[];
}

export interface HintResponse {
  ok: true;
  mode: 'local-fallback' | 'remote';
  hint: string;
}

export async function getDetectiveHintAdapter(
  req: HintRequest,
): Promise<HintResponse> {
  if (req.stage === 'briefing') {
    return {
      ok: true,
      mode: 'local-fallback',
      hint:
        req.finnickTip ??
        'Finnick says: Read the victim organization and timeline carefully before opening the evidence folder.',
    };
  }

  if (req.stage === 'evidence_investigation') {
    if (req.unsolvedMechanics && req.unsolvedMechanics.length > 0) {
      return {
        ok: true,
        mode: 'local-fallback',
        hint: `Finnick says: Check your remaining investigation tool (${req.unsolvedMechanics[0]}) and compare sender domains, bank routing digits, and timestamps.`,
      };
    }
    if (req.remainingRedFlags && req.remainingRedFlags > 0) {
      return {
        ok: true,
        mode: 'local-fallback',
        hint: `Finnick says: There are still ${req.remainingRedFlags} red-flag clues waiting in the evidence documents. Inspect every line item and communication header!`,
      };
    }
    return {
      ok: true,
      mode: 'local-fallback',
      hint:
        req.finnickTip ??
        'Finnick says: You have uncovered key clues—advance to Crucial Evidence ID when ready.',
    };
  }

  if (req.stage === 'crucial_evidence_id') {
    return {
      ok: true,
      mode: 'local-fallback',
      hint: 'Finnick says: Pick the documents that directly prove the discrepancy or unauthorized action, not routine background records.',
    };
  }

  if (req.stage === 'investigator_questions') {
    return {
      ok: true,
      mode: 'local-fallback',
      hint: 'Finnick says: Match each answer to the specific documents and internal controls that would have blocked the scam.',
    };
  }

  return {
    ok: true,
    mode: 'local-fallback',
    hint:
      req.finnickTip ??
      'Finnick says: Review the post-case breakdown to lock in both business controls and online personal defense habits.',
  };
}
