import type { EvidenceDocType } from '@/types';

export interface EvidenceDocGuideItem {
  docType: EvidenceDocType;
  label: string;
  contains: string;
  howStudentsUseIt: string;
}

export const EVIDENCE_DOC_GUIDE: EvidenceDocGuideItem[] = [
  {
    docType: 'bank_statement',
    label: 'Bank Statement',
    contains: 'Deposits, withdrawals, payments, routing details, and opening/closing balances.',
    howStudentsUseIt: 'Identify unauthorized micro-charges, odd-hour wires, or missing cash deposits.',
  },
  {
    docType: 'transaction_history',
    label: 'Transaction History',
    contains: 'Chronological ledger of ACH, wire, card, P2P, and portal transactions.',
    howStudentsUseIt: 'Track exact payment timestamps and compare reference codes across records.',
  },
  {
    docType: 'invoice',
    label: 'Invoice',
    contains: 'Amount owed, vendor identity, line items, payment terms, and bank routing numbers.',
    howStudentsUseIt: 'Verify billed quantities and detect swapped routing numbers in BEC attacks.',
  },
  {
    docType: 'purchase_order',
    label: 'Purchase Order',
    contains: 'Pre-approved purchases, requested SKUs, quantities, and manager sign-off.',
    howStudentsUseIt: 'Confirm whether an invoice corresponds to an officially authorized purchase.',
  },
  {
    docType: 'receipt',
    label: 'Receipt',
    contains: 'Itemized point-of-sale confirmation of payment, merchant domain, and authorization code.',
    howStudentsUseIt: 'Verify whether claimed expenses actually occurred or included personal items.',
  },
  {
    docType: 'expense_report',
    label: 'Expense Report',
    contains: 'Employee-submitted business expenses, categories, dates, and reimbursement totals.',
    howStudentsUseIt: 'Spot unsupported, duplicate, or out-of-policy reimbursement requests.',
  },
  {
    docType: 'payroll_record',
    label: 'Payroll Record',
    contains: 'Pay period dates, hours logged, pay rates, gross pay, and direct-deposit accounts.',
    howStudentsUseIt: 'Compare payouts against active HR rosters to spot ghost employees or padded hours.',
  },
  {
    docType: 'employee_record',
    label: 'Employee Record',
    contains: 'Employee names, roles, hire/termination status, work email, and bank account last-4.',
    howStudentsUseIt: 'Verify whether payroll recipients or vendor contacts belong to real active staff.',
  },
  {
    docType: 'vendor_record',
    label: 'Vendor Record',
    contains: 'Legal business name, verified contact email/phone, address, tax ID, and bank routing.',
    howStudentsUseIt: 'Cross-check invoice routing updates against the official verified vendor master file.',
  },
  {
    docType: 'delivery_record',
    label: 'Delivery Record',
    contains: 'Carrier, shipped/received dates, receiver signature, and actual quantities delivered.',
    howStudentsUseIt: 'Confirm the organization actually received the goods before paying an invoice.',
  },
  {
    docType: 'financial_statement',
    label: 'Financial Statement',
    contains: 'Balance Sheet, Income Statement, Cash Flow, or Credit Summary figures.',
    howStudentsUseIt: 'Test accounting equations and spot inflated revenue or identity-theft credit damage.',
  },
  {
    docType: 'communication',
    label: 'Communication',
    contains: 'Emails, SMS texts, chat logs, portal alerts, and voice-call transcripts.',
    howStudentsUseIt: 'Spot spoofed sender domains, manufactured urgency, shady URLs, and deepfake cues.',
  },
];

export const CYBER_ATTACK_VECTORS = [
  {
    id: 'phishing_smishing_vishing',
    title: 'Phishing, Smishing (Texts) & Vishing (Calls)',
    description:
      'Deceptive emails (Phishing), SMS text messages (Smishing), and phone calls (Vishing) pretending to be a bank, school financial aid office, or delivery carrier.',
    studentHooks:
      'Fake scholarship offers, urgent tuition hold warnings, prize claims, or "package cannot be delivered" fee texts.',
    defenseTip:
      'Inspect exact sender domains, treat manufactured urgency as a red flag, and never click unexpected links—open your official bank or school app directly.',
  },
  {
    id: 'fake_job_internship',
    title: 'Fake Job & Internship Scams',
    description:
      'Too-good-to-be-true remote assistant or campus internship offers that send a counterfeit check for "home office equipment" and tell the student to wire part of it to a "vendor."',
    studentHooks:
      'High hourly pay with zero interview, upfront equipment checks, and pressure to send money via Zelle, CashApp, or wire before the check clears.',
    defenseTip:
      'Legitimate employers never ask new hires to deposit a check and wire funds back. Funds appearing available early does not mean a check has cleared.',
  },
  {
    id: 'account_takeover',
    title: 'Account Takeover (Credential Stuffing)',
    description:
      'Attackers test username/password pairs leaked from unrelated data breaches against banking, payroll, or student portals.',
    studentHooks:
      'Reusing the same password across gaming sites, school portals, and banking apps without Multi-Factor Authentication (MFA).',
    defenseTip:
      'Use unique passwords via a password manager and enable phishing-resistant MFA or passkeys on every financial account.',
  },
  {
    id: 'ai_impersonation',
    title: 'AI Impersonation & Deepfakes',
    description:
      'Scammers clone a friend’s, parent’s, or executive’s voice from short social-media clips or craft hyper-polished AI messages demanding immediate transfers.',
    studentHooks:
      'Panicked "I lost my phone / need bail or emergency cash right now via Zelle/Venmo" calls or cloned CEO voice instructions.',
    defenseTip:
      'Use a family safe-word or hang up and call back on the real saved phone number before ever sending money.',
  },
  {
    id: 'bec_fake_invoice',
    title: 'Business Email Compromise (BEC) & Fake Invoices',
    description:
      'Hackers compromise or spoof a vendor or executive email account and send an "updated" invoice with attacker-controlled bank routing numbers.',
    studentHooks:
      'Urgent Friday-afternoon requests to update vendor direct-deposit details or bypass normal Purchase Order verification.',
    defenseTip:
      'Require Dual Authorization and out-of-band phone verification to a known number on file before changing any routing number.',
  },
] as const;

export const CYBER_DEFENSE_HABITS = [
  {
    title: 'Multi-Factor Authentication (MFA) & Passkeys',
    detail:
      'Passwords alone are no longer enough. Phishing-resistant MFA and passkeys block the vast majority of credential-stuffing Account Takeovers.',
  },
  {
    title: 'Verify the Source (Zero Trust)',
    detail:
      'Never trust links or callback numbers inside an unexpected email, text, or voice call. Independently open the official app or call the pre-saved number.',
  },
  {
    title: 'Spotting the Details',
    detail:
      'Check email domains character by character (support@chase-bank.com vs support@chase.com), look for generic greetings ("Dear Customer"), and question artificial urgency.',
  },
  {
    title: 'Routine Monitoring',
    detail:
      'Review 30-day bank statements and credit summaries for $1 micro-test charges, unfamiliar logins, and unauthorized accounts.',
  },
] as const;

export const RESEARCH_SOURCES = [
  'Association of Certified Fraud Examiners (ACFE) — Fraud Tree & Occupational Fraud Classification',
  'Consumer Financial Protection Bureau (CFPB) — Common Types of Fraud and Scams',
  'Federal Trade Commission (FTC) — Identity Theft & Consumer Protection Guidance',
  'Internal Revenue Service (IRS) — Publication 583: Starting a Business and Keeping Records',
  'U.S. Securities and Exchange Commission (SEC) — Investor Alerts and Ponzi/Pyramid Warnings',
  'Cybersecurity Guide — Internet Safety for Students',
  'FNBN Blog — Cyber Threats Every Student Should Recognize & Avoid',
  'BlueFCU — The Connection Between Cybersecurity and Finance',
  'IMSI — Financial Literacy and Cybersecurity: How They Are Linked',
  'ResearchGate — The Intersection of Digital Safety and Financial Literacy',
] as const;
