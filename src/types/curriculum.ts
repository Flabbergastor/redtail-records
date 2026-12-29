export const INTERNAL_CONTROL_IDS = [
  'payment_approval',
  'separation_of_duties',
  'accurate_recordkeeping',
  'invoice_verification',
  'expense_review',
  'payroll_review',
  'vendor_verification',
  'bank_reconciliation',
  'regular_audits',
  'access_restrictions',
] as const;

export type InternalControlId = (typeof INTERNAL_CONTROL_IDS)[number];

export interface VocabTerm {
  id: string;
  term: string;
  category: string;
  definition: string;
  gameApplication: string;
  exampleFormulaOrTip: string;
  relatedCaseIds: string[];
}

export interface InternalControl {
  id: InternalControlId;
  name: string;
  summary: string;
  howItPreventsFraud: string;
  realWorldExample: string;
  relatedCaseIds: string[];
}

export interface AccountingEquationVariable {
  key: string;
  label: string;
  description: string;
}

export interface AccountingEquationScenario {
  id: string;
  title: string;
  description: string;
  values: Record<string, number>;
  isBalancedOrValid: boolean;
  explanation: string;
}

export interface AccountingEquationSpec {
  id: 'accounting_equation' | 'profit_equation';
  title: string;
  formula: string;
  explanation: string;
  forensicUse: string;
  variables: AccountingEquationVariable[];
  scenarios: AccountingEquationScenario[];
}

export type ExtendedEquationCategory =
  | 'valuation_ma'
  | 'business_billing'
  | 'fraud_forensics'
  | 'personal_scams';

export interface ExtendedEquationInputSpec {
  key: string;
  label: string;
  defaultValue: number;
  step?: string;
  prefix?: string;
  suffix?: string;
}

export interface ExtendedEquationPreset {
  id: string;
  label: string;
  tone: 'clean' | 'flag';
  values: Record<string, number>;
}

export interface ExtendedEquationSpec {
  id: string;
  title: string;
  category: ExtendedEquationCategory;
  formula: string;
  benchmarkSource?: string;
  summary: string;
  forensicTip: string;
  inputs: ExtendedEquationInputSpec[];
  presets: ExtendedEquationPreset[];
}
