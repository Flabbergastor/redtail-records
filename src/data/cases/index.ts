import type {
  CaseDefinition,
  CyberVector,
  DifficultyTier,
  EvidenceDocType,
  FraudPillar,
} from '@/types';
import { BONUS_CASES } from './bonusCases';
import { EXPANSION_BATCH_1_CASES } from './expansionBatch1Cases';
import { EXPANSION_BATCH_2_CASES } from './expansionBatch2Cases';
import { EXPANSION_BATCH_3_CASES } from './expansionBatch3Cases';
import { EXPANSION_BATCH_4_CASES } from './expansionBatch4Cases';
import { TIER_1_CASES } from './tier1Cases';
import { TIER_2_CASES } from './tier2Cases';
import { TIER_3_CASES } from './tier3Cases';

export const ALL_CASES: CaseDefinition[] = [
  ...TIER_1_CASES,
  ...TIER_2_CASES,
  ...TIER_3_CASES,
  ...BONUS_CASES,
  ...EXPANSION_BATCH_1_CASES,
  ...EXPANSION_BATCH_2_CASES,
  ...EXPANSION_BATCH_3_CASES,
  ...EXPANSION_BATCH_4_CASES,
];

export function getCaseBySlug(slug: string): CaseDefinition | undefined {
  return ALL_CASES.find((c) => c.slug === slug);
}

export function getCaseById(id: string): CaseDefinition | undefined {
  return ALL_CASES.find((c) => c.id === id);
}

export const TIER_LABELS: Record<DifficultyTier, string> = {
  1: 'Tier 1: Rookie Detective (Middle School)',
  2: 'Tier 2: Field Investigator (High School)',
  3: 'Tier 3: Senior Forensic Analyst (College)',
};

export const PILLAR_LABELS: Record<FraudPillar, string> = {
  business_accounting: 'Business & Accounting Fraud',
  personal_finance: 'Personal Financial Fraud',
  investment: 'Investment Fraud',
};

export const CYBER_VECTOR_LABELS: Record<CyberVector, string> = {
  phishing_smishing_vishing: 'Phishing / Smishing / Vishing',
  fake_job_internship: 'Fake Job & Internship Scams',
  account_takeover: 'Account Takeover (ATO)',
  ai_impersonation: 'AI Impersonation & Deepfakes',
  bec_fake_invoice: 'BEC / Fake Invoices',
};

export const DOC_TYPE_LABELS: Record<EvidenceDocType, string> = {
  bank_statement: 'Bank Statement',
  transaction_history: 'Transaction History',
  invoice: 'Invoice',
  purchase_order: 'Purchase Order',
  receipt: 'Receipt',
  expense_report: 'Expense Report',
  payroll_record: 'Payroll Record',
  employee_record: 'Employee Record',
  vendor_record: 'Vendor Record',
  delivery_record: 'Delivery Record',
  financial_statement: 'Financial Statement',
  communication: 'Communication',
};
