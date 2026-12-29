import type { InternalControlId } from './curriculum';
import type { AnyEvidenceDocument } from './evidence';

export type DifficultyTier = 1 | 2 | 3;

export type FraudPillar = 'business_accounting' | 'personal_finance' | 'investment';

export type InvestigationMode =
  | 'document_audit'
  | 'timeline_board'
  | 'suspect_interrogation'
  | 'cyber_forensics';

export interface SuspectStatement {
  id: string;
  name: string;
  role: string;
  alibiTime: string;
  statement: string;
  claimedDetail: string;
  isLying: boolean;
  contradictionNote: string;
}

export interface SuspectInterrogationSpec {
  prompt: string;
  suspects: SuspectStatement[];
  contradictionExplanation: string;
}

export type CyberVector =
  | 'phishing_smishing_vishing'
  | 'fake_job_internship'
  | 'account_takeover'
  | 'ai_impersonation'
  | 'bec_fake_invoice';

export const INVESTIGATION_STAGES = [
  'briefing',
  'evidence_investigation',
  'crucial_evidence_id',
  'investigator_questions',
  'conclusion_score',
] as const;

export type InvestigationStage = (typeof INVESTIGATION_STAGES)[number];

export interface TimelineEvent {
  id: string;
  timestampIso: string;
  displayTime: string;
  label: string;
  sourceDocId: string;
  correctOrderIndex: number;
}

export type IpLoginStatus = 'Success' | 'Failed' | 'MFA Bypassed' | 'Blocked';

export interface IpLoginEntry {
  id: string;
  timestamp: string;
  usernameOrAccount: string;
  ipAddress: string;
  claimedLocation: string;
  deviceSummary: string;
  status: IpLoginStatus;
  isMalicious: boolean;
  threatIntelNote: string;
}

export type InvestigatorQuestionId =
  | 'what_happened'
  | 'how_it_happened'
  | 'supporting_evidence'
  | 'who_or_what';

export interface InvestigatorQuestionOption {
  id: string;
  text: string;
}

export interface InvestigatorQuestion {
  id: InvestigatorQuestionId;
  prompt: string;
  options: InvestigatorQuestionOption[];
  correctOptionId: string;
  explanation: string;
}

export interface CaseBriefing {
  hook: string;
  victimOrOrgName: string;
  roleContext: string;
  objective: string;
  finnickTip: string;
}

export interface CrossReferencePair {
  docAId: string;
  docBId: string;
  prompt: string;
  mismatchField: string;
  explanation: string;
  mismatchOptions?: { id: string; label: string }[];
  correctMismatchOptionId?: string;
}

export interface EquationCheckSpec {
  equationType: 'accounting' | 'profit';
  prompt: string;
  prefill: Record<string, number>;
  expectedDiscrepancy: number;
}

export interface PostCaseBreakdown {
  whatOccurred: string;
  howItWorks: string;
  businessPrevention: string;
  onlineUserPrevention: string;
}

export interface CaseDefinition {
  id: string;
  caseNumber: number;
  slug: string;
  title: string;
  difficulty: DifficultyTier;
  fraudPillar: FraudPillar;
  fraudSubTypes: string[];
  cyberVectors: CyberVector[];
  targetTimeSec: number;
  basePoints: number;
  briefing: CaseBriefing;
  documents: AnyEvidenceDocument[];
  crossReferencePair?: CrossReferencePair;
  timelineEvents: TimelineEvent[];
  ipLoginTrail: IpLoginEntry[];
  equationCheck?: EquationCheckSpec;
  crucialEvidenceIds: string[];
  questions: [
    InvestigatorQuestion,
    InvestigatorQuestion,
    InvestigatorQuestion,
    InvestigatorQuestion,
  ];
  recommendedControlIds: InternalControlId[];
  postCaseBreakdown: PostCaseBreakdown;
}
