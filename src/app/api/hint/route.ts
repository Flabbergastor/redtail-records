import { NextResponse } from 'next/server';
import { getServerEnvCapabilities } from '@/config/env';
import { getCaseById } from '@/data/cases';
import { getDetectiveHintAdapter } from '@/lib/adapters/hintAdapter';
import type { InvestigationStage } from '@/types';

const VALID_STAGES = new Set<InvestigationStage>([
  'briefing',
  'evidence_investigation',
  'crucial_evidence_id',
  'investigator_questions',
  'conclusion_score',
]);

export async function POST(request: Request) {
  const capabilities = getServerEnvCapabilities();
  let caseId = 'case-01';
  let stage: InvestigationStage = 'briefing';
  let remainingRedFlags: number | undefined;
  let unsolvedMechanics: string[] | undefined;

  try {
    const parsed: unknown = await request.json();
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const rec = parsed as Record<string, unknown>;
      if (typeof rec.caseId === 'string') caseId = rec.caseId;
      if (typeof rec.stage === 'string' && VALID_STAGES.has(rec.stage as InvestigationStage)) {
        stage = rec.stage as InvestigationStage;
      }
      if (typeof rec.remainingRedFlags === 'number') {
        remainingRedFlags = rec.remainingRedFlags;
      }
      if (Array.isArray(rec.unsolvedMechanics)) {
        unsolvedMechanics = rec.unsolvedMechanics.filter(
          (item): item is string => typeof item === 'string',
        );
      }
    }
  } catch {
    // fallback cleanly
  }

  const caseDef = getCaseById(caseId);
  const hintPayload = await getDetectiveHintAdapter({
    caseId,
    stage,
    finnickTip: caseDef?.briefing.finnickTip,
    remainingRedFlags,
    unsolvedMechanics,
  });

  return NextResponse.json(
    {
      ok: true,
      mode: capabilities.aiTutor ? 'hybrid' : hintPayload.mode,
      hint: hintPayload.hint,
    },
    { status: 200 },
  );
}
