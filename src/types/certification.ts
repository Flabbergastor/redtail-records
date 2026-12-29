export type CertTopic =
  | 'business_accounting'
  | 'personal_finance'
  | 'investment'
  | 'cyber_vectors'
  | 'equations_controls';

export type CertDifficulty = 'standard' | 'expert';

export interface CertQuestionOption {
  id: string;
  text: string;
}

export interface CertQuestion {
  id: string;
  topic: CertTopic;
  difficulty: CertDifficulty;
  prompt: string;
  options: CertQuestionOption[];
  correctOptionId: string;
  explanation: string;
}

export interface IssuedCertificate {
  id: string;
  recipientAlias: string;
  scorePercent: number;
  issuedAtIso: string;
  tierLabel: string;
  paymentMode: 'free_founder' | 'stripe_live' | 'stripe_placeholder';
}

export interface CertificationStatus {
  freeSlotsTotal: number;
  freeSlotsRemaining: number;
  claimedCount: number;
  stripeMode: 'live' | 'placeholder';
  attempts: number;
  bestScorePercent: number;
  passed: boolean;
  certificate?: IssuedCertificate;
}
