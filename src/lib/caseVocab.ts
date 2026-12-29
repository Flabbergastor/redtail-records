import type { CaseDefinition } from '@/types';

export interface CaseVocabItem {
  id: string;
  term: string;
  category: string;
  simpleDefinition: string;
  watchFor: string;
}

const VOCAB_GLOSSARY: Record<string, CaseVocabItem> = {
  assets: {
    id: 'assets',
    term: 'Assets',
    category: 'Accounting Core',
    simpleDefinition: 'Things a person or company owns that have value, like cash, equipment, or inventory.',
    watchFor: 'Fake cash balances or missing inventory counted twice.',
  },
  liabilities: {
    id: 'liabilities',
    term: 'Liabilities',
    category: 'Accounting Core',
    simpleDefinition: 'Money a business or person owes to others, such as unpaid bills or loans.',
    watchFor: 'Loans or unpaid bills left off a balance sheet to hide debt.',
  },
  equity: {
    id: 'equity',
    term: 'Equity',
    category: 'Accounting Core',
    simpleDefinition: 'What the owner actually owns after subtracting debts from assets (Assets - Liabilities).',
    watchFor: 'Assets - Liabilities not equaling the reported Equity number.',
  },
  revenue: {
    id: 'revenue',
    term: 'Revenue',
    category: 'Accounting Core',
    simpleDefinition: 'Total money earned from sales or services before subtracting any costs.',
    watchFor: 'Fake sales invoices added right before a deadline to boost numbers.',
  },
  expenses: {
    id: 'expenses',
    term: 'Expenses',
    category: 'Accounting Core',
    simpleDefinition: 'Everyday costs needed to run a business or household, like supplies, travel, and pay.',
    watchFor: 'Personal shopping disguised as a business expense.',
  },
  profit: {
    id: 'profit',
    term: 'Profit',
    category: 'Accounting Core',
    simpleDefinition: 'Money left over after paying all costs (Revenue - Costs / Expenses).',
    watchFor: 'Reports claiming big profit while bank cash keeps shrinking.',
  },
  invoice: {
    id: 'invoice',
    term: 'Invoice',
    category: 'Documents',
    simpleDefinition: 'A bill sent by a seller asking to be paid for goods or work delivered.',
    watchFor: 'Urgent emailed bills asking to change bank routing numbers.',
  },
  invoice_verification: {
    id: 'invoice_verification',
    term: 'Invoice Verification',
    category: 'Controls',
    simpleDefinition: 'Checking that a bill matches an approved order and real delivery before paying.',
    watchFor: 'Invoices paid with zero matching purchase order or delivery slip.',
  },
  purchase_order: {
    id: 'purchase_order',
    term: 'Purchase Order (PO)',
    category: 'Documents',
    simpleDefinition: 'An official pre-approved form saying what a company agreed to buy and at what price.',
    watchFor: 'Invoices priced higher than the approved Purchase Order.',
  },
  receipt: {
    id: 'receipt',
    term: 'Receipt',
    category: 'Documents',
    simpleDefinition: 'Proof from a store or app showing exactly what was bought and how much was paid.',
    watchFor: 'Edited totals, missing item lists, or weekend personal purchases.',
  },
  expense_report: {
    id: 'expense_report',
    term: 'Expense Report',
    category: 'Documents',
    simpleDefinition: 'A form an employee turns in to get paid back for work-related purchases.',
    watchFor: 'Submitting the same receipt twice or claiming canceled trips.',
  },
  expense_review: {
    id: 'expense_review',
    term: 'Expense Review',
    category: 'Controls',
    simpleDefinition: 'Double-checking receipts and trip dates before approving someone’s reimbursement.',
    watchFor: 'Round-dollar estimates with no itemized receipt attached.',
  },
  payroll: {
    id: 'payroll',
    term: 'Payroll',
    category: 'Documents',
    simpleDefinition: 'The record showing every worker’s hours, pay rate, and bank deposit.',
    watchFor: 'Paychecks going to fake workers or ex-employees.',
  },
  bank_reconciliation: {
    id: 'bank_reconciliation',
    term: 'Bank Reconciliation',
    category: 'Documents',
    simpleDefinition: 'Matching your own spending notes against the official bank statement line by line.',
    watchFor: 'Surprise $1.00 test charges or transfers missing from company logs.',
  },
  financial_statements: {
    id: 'financial_statements',
    term: 'Financial Statements',
    category: 'Documents',
    simpleDefinition: 'Official summary reports showing a company’s money coming in, going out, and owned.',
    watchFor: 'Summary numbers that contradict the raw bank statements.',
  },
  balance_sheet: {
    id: 'balance_sheet',
    term: 'Balance Sheet',
    category: 'Accounting Core',
    simpleDefinition: 'A snapshot of Assets, Liabilities, and Equity on one date (Assets = Liabilities + Equity).',
    watchFor: 'Both sides failing to balance or inflated asset values.',
  },
  income_statement: {
    id: 'income_statement',
    term: 'Income Statement',
    category: 'Accounting Core',
    simpleDefinition: 'A report showing Revenue minus Expenses over a month or year to find Profit.',
    watchFor: 'Expenses pushed into the next month to make profit look bigger.',
  },
  cash_flow: {
    id: 'cash_flow',
    term: 'Cash Flow',
    category: 'Accounting Core',
    simpleDefinition: 'Actual real cash moving into and out of bank accounts.',
    watchFor: 'High “paper profit” while actual bank cash drops fast.',
  },
  accounts_payable: {
    id: 'accounts_payable',
    term: 'Accounts Payable',
    category: 'Accounting Core',
    simpleDefinition: 'Short-term bills a company still needs to pay to suppliers.',
    watchFor: 'Payments routed to unapproved or brand-new shell companies.',
  },
  accounts_receivable: {
    id: 'accounts_receivable',
    term: 'Accounts Receivable',
    category: 'Accounting Core',
    simpleDefinition: 'Money customers owe the company for things already sold.',
    watchFor: 'Customer payments stolen before ever being recorded (skimming/lapping).',
  },
  vendor: {
    id: 'vendor',
    term: 'Vendor',
    category: 'Documents',
    simpleDefinition: 'An outside company or person that sells supplies or services to a business.',
    watchFor: 'Lookalike vendor names or addresses matching an employee’s home.',
  },
  vendor_verification: {
    id: 'vendor_verification',
    term: 'Vendor Verification',
    category: 'Controls',
    simpleDefinition: 'Confirming a supplier is real and calling a known phone number before changing bank info.',
    watchFor: 'New suppliers added with P.O. boxes or zero tax IDs.',
  },
  transaction: {
    id: 'transaction',
    term: 'Transaction',
    category: 'Accounting Core',
    simpleDefinition: 'Any single movement of money, like a swipe, wire transfer, deposit, or refund.',
    watchFor: 'Unusual 2:00 AM transfers or split amounts just under approval limits.',
  },
  payment_approval: {
    id: 'payment_approval',
    term: 'Payment Approval',
    category: 'Controls',
    simpleDefinition: 'Requiring a second person to sign off before sending big money out.',
    watchFor: 'The same person creating a bill and approving its payout.',
  },
  accurate_recordkeeping: {
    id: 'accurate_recordkeeping',
    term: 'Accurate Recordkeeping',
    category: 'Controls',
    simpleDefinition: 'Keeping complete, honest, dated paper and digital trails for every dollar.',
    watchFor: 'Missing dates, deleted entries, or backdated paperwork.',
  },
  internal_controls: {
    id: 'internal_controls',
    term: 'Internal Controls',
    category: 'Controls',
    simpleDefinition: 'Safety rules (like two-person sign-off or MFA) that stop mistakes and theft.',
    watchFor: 'One person controlling both the money and the records.',
  },
  audit_trail: {
    id: 'audit_trail',
    term: 'Audit Trail',
    category: 'Controls',
    simpleDefinition: 'Step-by-step history showing who viewed, changed, or approved a record and when.',
    watchFor: 'Overnight edits right before a bank transfer.',
  },
  segregation_of_duties: {
    id: 'segregation_of_duties',
    term: 'Segregation of Duties',
    category: 'Controls',
    simpleDefinition: 'Splitting money jobs across different people so one worker cannot steal and hide it.',
    watchFor: 'One employee adding vendors, writing checks, and checking the bank.',
  },
  embezzlement: {
    id: 'embezzlement',
    term: 'Embezzlement',
    category: 'Fraud Types',
    simpleDefinition: 'Stealing money or property you were trusted to handle for a job or club.',
    watchFor: 'Trusted staff hiding missing money with fake paperwork.',
  },
  skimming: {
    id: 'skimming',
    term: 'Skimming',
    category: 'Fraud Types',
    simpleDefinition: 'Stealing incoming cash or payments before they ever get recorded in the books.',
    watchFor: 'Deposits being smaller than actual sales or tickets sold.',
  },
  larceny: {
    id: 'larceny',
    term: 'Cash Larceny',
    category: 'Fraud Types',
    simpleDefinition: 'Stealing money after it has already been written down in the accounting system.',
    watchFor: 'Recorded cash sales never showing up in the bank deposit.',
  },
  billing_scheme: {
    id: 'billing_scheme',
    term: 'Billing Scheme',
    category: 'Fraud Types',
    simpleDefinition: 'Tricking a business into paying fake bills or paying a shell company owned by the scammer.',
    watchFor: 'Invoices for vague “consulting” with zero proof of work.',
  },
  payroll_fraud: {
    id: 'payroll_fraud',
    term: 'Payroll Fraud',
    category: 'Fraud Types',
    simpleDefinition: 'Faking workers (“ghost employees”) or extra hours so unearned paychecks go to a scammer.',
    watchFor: 'Two workers sharing the same bank account or impossible overtime.',
  },
  expense_reimbursement: {
    id: 'expense_reimbursement',
    term: 'Expense Reimbursement Fraud',
    category: 'Fraud Types',
    simpleDefinition: 'Claiming fake, inflated, or personal purchases as work expenses to get paid back.',
    watchFor: 'Personal gadgets, gift cards, or duplicate trip claims.',
  },
  ponzi_scheme: {
    id: 'ponzi_scheme',
    term: 'Ponzi Scheme',
    category: 'Fraud Types',
    simpleDefinition: 'A fake investment that pays old investors using new investors’ money instead of real profits.',
    watchFor: '“Guaranteed” huge returns and pressure to recruit friends quickly.',
  },
  phishing: {
    id: 'phishing',
    term: 'Phishing',
    category: 'Cyber Scams',
    simpleDefinition: 'Fake emails pretending to be a bank, school, or boss to steal logins or trigger payments.',
    watchFor: 'Lookalike domains (like @oakridge-verify) and urgent countdown threats.',
  },
  smishing: {
    id: 'smishing',
    term: 'Smishing (SMS Phishing)',
    category: 'Cyber Scams',
    simpleDefinition: 'Scam text messages tricking you into tapping bad links or replying with bank codes.',
    watchFor: 'Random package, tuition, or bank-lock texts from unknown numbers.',
  },
  vishing: {
    id: 'vishing',
    term: 'Vishing (Voice Phishing)',
    category: 'Cyber Scams',
    simpleDefinition: 'Scam phone calls or cloned AI voices pretending to be support, police, or your boss.',
    watchFor: 'Callers demanding secret MFA codes or immediate gift-card/wire transfers.',
  },
  bec: {
    id: 'bec',
    term: 'Business Email Compromise',
    category: 'Cyber Scams',
    simpleDefinition: 'Breaking into or spoofing a boss’s email to redirect company payments to hackers.',
    watchFor: 'Last-minute “confidential wire change” requests sent over email.',
  },
  account_takeover: {
    id: 'account_takeover',
    term: 'Account Takeover',
    category: 'Cyber Scams',
    simpleDefinition: 'When an attacker steals a password or reset link and hijacks someone’s real account.',
    watchFor: 'Logins from another country minutes after a local login (“impossible travel”).',
  },
  valuation_multiple: {
    id: 'valuation_multiple',
    term: 'Valuation Multiple',
    category: 'Valuation & M&A',
    simpleDefinition: 'A benchmark multiplier (like 2.4x Revenue) used to estimate what a whole company is fairly worth.',
    watchFor: 'Founders claiming a huge valuation far above industry report benchmarks like Hamilton Partners’ 2.4x.',
  },
  ebitda: {
    id: 'ebitda',
    term: 'EBITDA',
    category: 'Valuation & M&A',
    simpleDefinition: 'A company’s core operating profit before taxes, interest, and non-cash equipment wear-and-tear.',
    watchFor: 'Sneaky “one-time add-backs” that erase real recurring payroll or maintenance bills.',
  },
  arr: {
    id: 'arr',
    term: 'Annual Recurring Revenue (ARR)',
    category: 'Valuation & M&A',
    simpleDefinition: 'Predictable yearly subscription money that software customers contractually pay every year.',
    watchFor: 'One-time setup fees or free pilot trials disguised as permanent subscription revenue.',
  },
  channel_stuffing: {
    id: 'channel_stuffing',
    term: 'Channel Stuffing',
    category: 'Accounting Fraud',
    simpleDefinition: 'Shipping extra unsold products to distributors right before quarter-end just to fake higher sales.',
    watchFor: 'Secret side-letters promising buyers they can return everything in January.',
  },
  insider_trading: {
    id: 'insider_trading',
    term: 'Insider Trading',
    category: 'Investment Fraud',
    simpleDefinition: 'Buying or selling stocks or options using secret non-public company news before everyone else sees it.',
    watchFor: 'Giant short-dated option bets placed days before a surprise FDA or merger press release.',
  },
  wash_trading: {
    id: 'wash_trading',
    term: 'Wash Trading',
    category: 'Investment Fraud',
    simpleDefinition: 'Buying and selling the same asset back and forth between linked accounts to fake high prices or volume.',
    watchFor: 'The exact same linked wallets or insiders trading an item 10+ times with zero outside buyers.',
  },
  escrow: {
    id: 'escrow',
    term: 'Escrow',
    category: 'Transactions',
    simpleDefinition: 'A neutral holding account that safely guards buyer money until both sides finish a big deal.',
    watchFor: 'Last-minute email changes asking you to wire house or ticket money to a brand-new routing number.',
  },
  sim_swap: {
    id: 'sim_swap',
    term: 'SIM Swapping',
    category: 'Cyber Scams',
    simpleDefinition: 'Tricking a phone carrier into moving a victim’s phone number onto a thief’s SIM card to steal 2FA texts.',
    watchFor: 'Sudden “No Service / SOS” phone signal followed immediately by password resets.',
  },
  money_mule: {
    id: 'money_mule',
    term: 'Money Mule',
    category: 'Personal & Cyber',
    simpleDefinition: 'Someone—often tricked by a fake remote job—who moves stolen money through their own bank account for crooks.',
    watchFor: '“Payment agent” jobs asking you to deposit wires or checks and convert them into crypto or gift cards.',
  },
  check_tampering: {
    id: 'check_tampering',
    term: 'Check Tampering',
    category: 'Accounting Fraud',
    simpleDefinition: 'Stealing or altering a real check’s payee name or dollar amount after an executive already signed it.',
    watchFor: 'Cleaned-up check amounts jumping from $1,800 to $11,800 on the bank statement compared to the invoice.',
  },
};

const DOC_TYPE_FALLBACK_VOCAB: Record<string, string[]> = {
  bank_statement: ['bank_reconciliation', 'transaction'],
  transaction_history: ['transaction', 'audit_trail'],
  invoice: ['invoice', 'invoice_verification'],
  purchase_order: ['purchase_order'],
  receipt: ['receipt', 'expenses'],
  expense_report: ['expense_report', 'expense_reimbursement'],
  payroll_record: ['payroll', 'payroll_fraud'],
  employee_record: ['segregation_of_duties'],
  vendor_record: ['vendor', 'vendor_verification'],
  delivery_record: ['purchase_order'],
  financial_statement: ['financial_statements', 'profit'],
  communication: ['phishing', 'bec'],
};

const VECTOR_FALLBACK_VOCAB: Record<string, string[]> = {
  phishing_smishing_vishing: ['phishing', 'smishing'],
  account_takeover: ['account_takeover'],
  bec: ['bec'],
  fake_invoice: ['invoice', 'billing_scheme'],
  ai_impersonation: ['vishing'],
  fake_job: ['payroll_fraud'],
};

export function getCaseVocabTerms(caseDef: CaseDefinition): CaseVocabItem[] {
  const seen = new Set<string>();
  const resolved: CaseVocabItem[] = [];

  const addId = (id: string) => {
    if (seen.has(id)) return;
    const item = VOCAB_GLOSSARY[id];
    if (!item) return;
    seen.add(id);
    resolved.push(item);
  };

  for (const doc of caseDef.documents) {
    for (const id of doc.vocabTermIds ?? []) {
      addId(id);
    }
  }

  for (const doc of caseDef.documents) {
    if (resolved.length >= 6) break;
    for (const id of DOC_TYPE_FALLBACK_VOCAB[doc.docType] ?? []) {
      addId(id);
    }
  }

  for (const vec of caseDef.cyberVectors) {
    if (resolved.length >= 6) break;
    for (const id of VECTOR_FALLBACK_VOCAB[vec] ?? []) {
      addId(id);
    }
  }

  if (caseDef.equationCheck && resolved.length < 7) {
    addId('assets');
    addId('profit');
  }

  return resolved.slice(0, 8);
}

export function getAllGlossaryIds(): string[] {
  return Object.keys(VOCAB_GLOSSARY);
}

export function getAllGlossaryItems(): CaseVocabItem[] {
  return Object.values(VOCAB_GLOSSARY);
}
