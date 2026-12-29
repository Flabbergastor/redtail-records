import type { VocabTerm } from '@/types';

export const VOCAB_TERMS: VocabTerm[] = [
  {
    id: 'assets',
    term: 'Asset (Assets)',
    category: 'Accounting Core',
    definition:
      'Resources owned or controlled by a business or individual that hold economic value, such as cash, inventory, equipment, or receivables.',
    gameApplication:
      'Examine company cash balances, inventory records, and bank statements to verify assets were not misappropriated.',
    exampleFormulaOrTip: 'Assets = Liabilities + Equity',
    relatedCaseIds: ['case-04', 'case-13'],
  },
  {
    id: 'liabilities',
    term: 'Liability (Liabilities)',
    category: 'Accounting Core',
    definition:
      'Financial obligations, unpaid vendor bills, loans, or debts owed by a business or individual to outside parties.',
    gameApplication:
      'Investigate unpaid invoices, hidden loans, and understated obligations on balance sheets.',
    exampleFormulaOrTip: 'Check whether Liabilities are omitted to inflate net worth.',
    relatedCaseIds: ['case-06', 'case-13'],
  },
  {
    id: 'equity',
    term: 'Equity',
    category: 'Accounting Core',
    definition:
      "The owner's residual interest in a business after all liabilities are subtracted from total assets.",
    gameApplication:
      'Verify that Assets minus Liabilities matches reported Equity on financial statements.',
    exampleFormulaOrTip: 'Equity = Assets - Liabilities',
    relatedCaseIds: ['case-13', 'case-11'],
  },
  {
    id: 'revenue',
    term: 'Revenue',
    category: 'Accounting Core',
    definition:
      'Total money earned by a business through its normal sales of goods or services before subtracting expenses.',
    gameApplication:
      'Compare reported revenue on the income statement with actual bank deposits and sales receipts.',
    exampleFormulaOrTip: 'Watch for phantom invoices recorded as revenue at quarter-end.',
    relatedCaseIds: ['case-04', 'case-13'],
  },
  {
    id: 'expenses',
    term: 'Expense (Expenses)',
    category: 'Accounting Core',
    definition:
      'Costs a business or household incurs while operating, such as supplies, travel, payroll, and rent.',
    gameApplication:
      'Examine expense reports and receipts to spot personal charges, duplicate claims, or unapproved vendors.',
    exampleFormulaOrTip: 'Every legitimate business expense needs an itemized receipt and business purpose.',
    relatedCaseIds: ['case-08', 'case-05'],
  },
  {
    id: 'profit',
    term: 'Profit',
    category: 'Accounting Core',
    definition:
      'The net financial gain remaining after subtracting total costs and expenses from total revenue.',
    gameApplication:
      'Recalculate Profit = Total Revenue - Total Costs / Expenses to catch overstated earnings or hidden losses.',
    exampleFormulaOrTip: 'Profit = Total Revenue - Total Costs / Expenses',
    relatedCaseIds: ['case-04', 'case-13'],
  },
  {
    id: 'invoice',
    term: 'Invoice',
    category: 'Financial Documents',
    definition:
      'A formal document issued by a seller or vendor requesting payment for goods delivered or services performed.',
    gameApplication:
      'Cross-reference invoices against purchase orders, delivery records, and verified vendor bank routing numbers.',
    exampleFormulaOrTip: 'Never pay an invoice solely from an emailed PDF without verifying routing changes.',
    relatedCaseIds: ['case-05', 'case-06'],
  },
  {
    id: 'purchase_order',
    term: 'Purchase Order',
    category: 'Financial Documents',
    definition:
      "A buyer's officially authorized document specifying items, quantities, and agreed prices before goods are ordered.",
    gameApplication:
      'Check whether an invoice matches an approved purchase order quantity and price.',
    exampleFormulaOrTip: '3-Way Match: Purchase Order + Delivery Record + Invoice.',
    relatedCaseIds: ['case-05', 'case-14'],
  },
  {
    id: 'receipt',
    term: 'Receipt',
    category: 'Financial Documents',
    definition:
      'Written or digital confirmation proving that a specific payment or purchase actually occurred at a merchant.',
    gameApplication:
      'Compare itemized receipts against expense reports and bank transaction histories to detect altered totals.',
    exampleFormulaOrTip: 'Summary credit-card slips without line items often hide prohibited purchases.',
    relatedCaseIds: ['case-04', 'case-08'],
  },
  {
    id: 'payroll',
    term: 'Payroll',
    category: 'Financial Documents',
    definition:
      'The process and ledger used to calculate, approve, and distribute wages or salaries to employees.',
    gameApplication:
      'Compare payroll batches against HR employee rosters and approved timesheets to uncover ghost employees.',
    exampleFormulaOrTip: 'Flag terminated employees or duplicate direct-deposit bank accounts in payroll.',
    relatedCaseIds: ['case-07'],
  },
  {
    id: 'bank_reconciliation',
    term: 'Bank Reconciliation',
    category: 'Financial Documents',
    definition:
      'The process of comparing internal accounting records against official bank statements to identify missing or unauthorized differences.',
    gameApplication:
      'Spot transactions appearing on the bank statement that are missing from the ledger—or vice versa.',
    exampleFormulaOrTip: 'Perform reconciliation by someone who does not write checks or handle cash.',
    relatedCaseIds: ['case-01', 'case-04'],
  },
  {
    id: 'financial_statements',
    term: 'Financial Statements',
    category: 'Financial Documents',
    definition:
      "Formal reports summarizing an organization's financial position, performance, and cash movements over a period.",
    gameApplication:
      'Audit summary statements against underlying bank records and transaction histories for misstatements.',
    exampleFormulaOrTip: 'Consistent, unusually smooth returns are a classic red flag in investment reports.',
    relatedCaseIds: ['case-11', 'case-13'],
  },
  {
    id: 'balance_sheet',
    term: 'Balance Sheet',
    category: 'Financial Documents',
    definition:
      'A financial statement snapshot showing assets, liabilities, and equity at a specific point in time.',
    gameApplication:
      'Test whether Assets equal Liabilities plus Equity to expose hidden debts or fabricated cash.',
    exampleFormulaOrTip: 'Assets = Liabilities + Equity must always balance.',
    relatedCaseIds: ['case-13'],
  },
  {
    id: 'income_statement',
    term: 'Income Statement',
    category: 'Financial Documents',
    definition:
      'A financial statement showing revenue, expenses, and net profit or loss over a reporting period.',
    gameApplication:
      'Verify that reported revenue and expenses match real customer sales and vendor bills.',
    exampleFormulaOrTip: 'Profit = Total Revenue - Total Costs / Expenses',
    relatedCaseIds: ['case-04', 'case-13'],
  },
  {
    id: 'cash_flow',
    term: 'Cash Flow',
    category: 'Financial Documents',
    definition:
      'The actual movement of money into and out of an account or organization during a period.',
    gameApplication:
      'Track whether payouts to early investors come from real business cash flow or new investor deposits.',
    exampleFormulaOrTip: 'Profit on paper can be faked; real cash flow leaves bank traces.',
    relatedCaseIds: ['case-11', 'case-12'],
  },
  {
    id: 'accounts_payable',
    term: 'Accounts Payable',
    category: 'Accounting Core',
    definition:
      'Money a business owes to suppliers, contractors, or creditors for goods and services received on credit.',
    gameApplication:
      'Inspect pending vendor payables for duplicate bills, shell companies, or altered routing numbers.',
    exampleFormulaOrTip: 'Always verify vendor master-file bank changes via a trusted phone callback.',
    relatedCaseIds: ['case-05', 'case-06', 'case-14'],
  },
  {
    id: 'accounts_receivable',
    term: 'Accounts Receivable',
    category: 'Accounting Core',
    definition:
      'Money customers or clients owe to a business for goods or services already provided.',
    gameApplication:
      'Check if customer payments were intercepted or if fake receivables were booked to inflate revenue.',
    exampleFormulaOrTip: 'Aging receivables that never collect cash may indicate fictitious sales.',
    relatedCaseIds: ['case-13'],
  },
  {
    id: 'vendor',
    term: 'Vendor',
    category: 'Accounting Core',
    definition:
      'A person or business supplying goods or services to an organization.',
    gameApplication:
      'Audit vendor addresses, tax IDs, and bank accounts against employee records to catch shell-vendor schemes.',
    exampleFormulaOrTip: 'A vendor sharing an address or bank account with an employee is a major red flag.',
    relatedCaseIds: ['case-06', 'case-14'],
  },
  {
    id: 'transaction',
    term: 'Transaction',
    category: 'Accounting Core',
    definition:
      'Any exchange, deposit, withdrawal, card charge, or digital transfer of money or financial value.',
    gameApplication:
      'Scan 30-day transaction histories for unauthorized $1 micro-test charges, odd-hour wires, or unfamiliar merchants.',
    exampleFormulaOrTip: 'Scammers often test stolen cards with a $1-$2 micro-charge before draining funds.',
    relatedCaseIds: ['case-01', 'case-03', 'case-09'],
  },
  {
    id: 'internal_controls',
    term: 'Internal Controls',
    category: 'Governance & Prevention',
    definition:
      'Policies and procedures designed to protect an organization, prevent fraud, and maintain accurate financial records.',
    gameApplication:
      'Identify which missing control—such as Segregation of Duties or Dual Authorization—allowed the fraud to happen.',
    exampleFormulaOrTip: 'Strong controls stop both insider dishonesty and external cyber social engineering.',
    relatedCaseIds: ['case-05', 'case-06', 'case-14'],
  },
  {
    id: 'audit_trail',
    term: 'Audit Trail',
    category: 'Forensic Investigation',
    definition:
      'A chronological record of logins, approvals, edits, emails, and transactions showing who did what and when.',
    gameApplication:
      'Reconstruct timelines and inspect IP login logs to prove how an attacker or insider altered records.',
    exampleFormulaOrTip: 'Follow timestamps across email, login logs, and bank transfers.',
    relatedCaseIds: ['case-06', 'case-07', 'case-15'],
  },
  {
    id: 'segregation_of_duties',
    term: 'Segregation of Duties',
    category: 'Governance & Prevention',
    definition:
      'Dividing key financial tasks—authorization, recordkeeping, and custody of funds—among separate people.',
    gameApplication:
      'Spot cases where one employee both creates a vendor or payroll entry and approves payment.',
    exampleFormulaOrTip: 'No single person should control a transaction from start to finish.',
    relatedCaseIds: ['case-05', 'case-07', 'case-14'],
  },
  {
    id: 'embezzlement',
    term: 'Embezzlement',
    category: 'Fraud Schemes',
    definition:
      'The fraudulent misappropriation or theft of money or property entrusted to someone in a position of trust.',
    gameApplication:
      'Trace missing organization funds diverted by an employee, treasurer, or trusted insider.',
    exampleFormulaOrTip: 'Look for insiders with broad system access and unreviewed reconciliations.',
    relatedCaseIds: ['case-04', 'case-07'],
  },
  {
    id: 'skimming',
    term: 'Skimming',
    category: 'Fraud Schemes',
    definition:
      'Stealing cash or customer payments before they are ever recorded in the accounting system.',
    gameApplication:
      'Compare physical register totals, inventory sold, or event tickets against recorded cash deposits.',
    exampleFormulaOrTip: 'Skimming happens off the books, prior to recording the sale.',
    relatedCaseIds: ['case-04'],
  },
  {
    id: 'larceny',
    term: 'Larceny',
    category: 'Fraud Schemes',
    definition:
      'Stealing cash or assets after they have already been recorded in the organization’s accounting books.',
    gameApplication:
      'Check bank deposit slips against recorded cash receipts to spot funds taken after entry.',
    exampleFormulaOrTip: 'Skimming steals before recording; larceny steals after recording.',
    relatedCaseIds: ['case-04'],
  },
  {
    id: 'billing_scheme',
    term: 'Billing Scheme',
    category: 'Fraud Schemes',
    definition:
      'Submitting false, inflated, or shell-company invoices so an organization pays for goods or services never legitimately provided.',
    gameApplication:
      'Check vendor records, POs, and delivery receipts to expose fictitious vendors or duplicate bills.',
    exampleFormulaOrTip: 'Verify physical addresses and delivery confirmations on every vendor bill.',
    relatedCaseIds: ['case-05', 'case-06', 'case-14'],
  },
  {
    id: 'payroll_fraud',
    term: 'Payroll Fraud',
    category: 'Fraud Schemes',
    definition:
      'Manipulating payroll systems through ghost employees, falsified work hours, or unauthorized wage changes.',
    gameApplication:
      'Cross-check payroll logs against active HR rosters and direct-deposit routing updates.',
    exampleFormulaOrTip: 'Ghost employees often have missing badge swipes or shared bank accounts.',
    relatedCaseIds: ['case-07'],
  },
  {
    id: 'expense_reimbursement',
    term: 'Expense Reimbursement Fraud',
    category: 'Fraud Schemes',
    definition:
      'Submitting falsified, personal, inflated, or duplicate receipts to claim improper employee repayment.',
    gameApplication:
      'Match expense line items against original itemized receipts, event dates, and travel policies.',
    exampleFormulaOrTip: 'Watch for weekend personal dining disguised as client meetings.',
    relatedCaseIds: ['case-08'],
  },
  {
    id: 'ponzi_scheme',
    term: 'Ponzi Scheme',
    category: 'Investment Fraud',
    definition:
      'An investment scam that uses money from newer investors to pay promised returns to earlier investors instead of generating real profits.',
    gameApplication:
      'Trace cash inflows vs. asset performance to prove returns depend on incoming deposits.',
    exampleFormulaOrTip: 'Guaranteed high monthly returns with zero verifiable trading activity signal a Ponzi scheme.',
    relatedCaseIds: ['case-10', 'case-11'],
  },
  {
    id: 'phishing',
    term: 'Phishing',
    category: 'Cyber Vectors',
    definition:
      'Deceptive emails impersonating a trusted bank, school, or vendor to steal logins, card numbers, or payments.',
    gameApplication:
      'Click spoofed sender domains, urgent threats, and mismatched hover URLs inside communication logs.',
    exampleFormulaOrTip: 'Inspect exact sender domains such as @chase-alert-verify.com vs official @chase.com.',
    relatedCaseIds: ['case-01', 'case-02', 'case-08'],
  },
  {
    id: 'smishing',
    term: 'Smishing',
    category: 'Cyber Vectors',
    definition:
      'SMS or text-message phishing that lures victims into clicking shady links or sharing verification codes.',
    gameApplication:
      'Examine urgent delivery, tuition, or bank-freeze text messages for short links and fake domains.',
    exampleFormulaOrTip: 'Never tap text-message links; open your bank or school portal directly.',
    relatedCaseIds: ['case-02', 'case-09'],
  },
  {
    id: 'vishing',
    term: 'Vishing',
    category: 'Cyber Vectors',
    definition:
      'Voice-call phishing where scammers pose as bank fraud teams, IT support, or relatives—increasingly aided by AI voice cloning.',
    gameApplication:
      'Inspect voice transcripts for requests to read back MFA codes or send urgent Zelle/wire transfers.',
    exampleFormulaOrTip: 'Hang up and call back using a trusted family number or the number on your bank card.',
    relatedCaseIds: ['case-09', 'case-15'],
  },
  {
    id: 'bec',
    term: 'Business Email Compromise (BEC)',
    category: 'Cyber Vectors',
    definition:
      'Attackers compromise or spoof a vendor or executive email account to trick staff into wiring money or changing invoice bank routing details.',
    gameApplication:
      'Compare updated invoice bank routing numbers against verified vendor onboarding records and login trails.',
    exampleFormulaOrTip: 'Always verify bank account changes out-of-band before sending funds.',
    relatedCaseIds: ['case-05', 'case-06', 'case-12', 'case-15'],
  },
  {
    id: 'account_takeover',
    term: 'Account Takeover (ATO)',
    category: 'Cyber Vectors',
    definition:
      'Unauthorized access to a victim’s bank, payroll, or portal account—often via credential stuffing or stolen session tokens.',
    gameApplication:
      'Analyze IP login logs for impossible travel, unfamiliar devices, and MFA bypasses before an unauthorized transfer.',
    exampleFormulaOrTip: 'Unique passwords plus MFA/passkeys stop 99%+ of credential-stuffing takeovers.',
    relatedCaseIds: ['case-01', 'case-04', 'case-07', 'case-11', 'case-15'],
  },
];
