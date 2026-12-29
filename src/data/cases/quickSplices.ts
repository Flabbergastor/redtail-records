import type { DiagnosticPillar, FraudPillar } from '@/types';

export interface QuickSpliceExhibitRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface QuickSpliceOption {
  id: string;
  label: string;
}

export interface QuickCaseSplice {
  id: string;
  number: number;
  title: string;
  pillar: FraudPillar;
  diagnosticPillar: DiagnosticPillar;
  targetSeconds: number;
  xpReward: number;
  linkedCaseSlug: string;
  linkedCaseNumber: number;
  preVocabIds: string[];
  overview: string;
  exhibitTitle: string;
  exhibitSubtitle: string;
  exhibitRows: QuickSpliceExhibitRow[];
  questionPrompt: string;
  options: [
    QuickSpliceOption,
    QuickSpliceOption,
    QuickSpliceOption,
    QuickSpliceOption,
  ];
  correctOptionId: string;
  explanation: string;
  improvementTip: string;
}

export const QUICK_SPLICES: QuickCaseSplice[] = [
  {
    id: 'qs-01',
    number: 1,
    title: 'Swapped Vendor Routing Number',
    pillar: 'business_accounting',
    diagnosticPillar: 'business_accounting',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-06',
    linkedCaseNumber: 6,
    preVocabIds: ['vendor_verification', 'bec', 'invoice'],
    overview:
      'Accounts payable received an email claiming a long-time supplier switched banks and needs a $14,800 invoice paid today.',
    exhibitTitle: 'Vendor Master File vs. Rush Invoice #PS-441',
    exhibitSubtitle: 'Pinecrest Supplies (Fictional)',
    exhibitRows: [
      { label: 'Vendor Name', value: 'Pinecrest Supplies LLC' },
      { label: 'On-File Email Domain', value: '@pinecrestsupplies.example' },
      { label: 'Sender Email Domain', value: '@pinecrest-billing-pay.example', highlight: true },
      { label: 'On-File Routing / Acct', value: '021000021 / ****-4012' },
      { label: 'Invoice Routing / Acct', value: '099999418 / ****-8871', highlight: true },
      { label: 'Amount Due', value: '$14,800.00 (Due Today)' },
    ],
    questionPrompt: 'What proves this invoice is likely a Business Email Compromise scam?',
    options: [
      { id: 'a', label: 'The invoice asks to pay before the end of the quarter.' },
      { id: 'b', label: 'Both the sender domain and bank routing number changed without phone verification.' },
      { id: 'c', label: 'The vendor uses an LLC designation.' },
      { id: 'd', label: 'The invoice number contains letters and digits.' },
    ],
    correctOptionId: 'b',
    explanation:
      'Lookalike email domains paired with sudden bank routing changes are the classic signature of a BEC payment hijack.',
    improvementTip:
      'Always call the vendor using a known phone number from the vendor master file before editing bank details.',
  },
  {
    id: 'qs-02',
    number: 2,
    title: 'Ghost Employee on the Night Shift',
    pillar: 'business_accounting',
    diagnosticPillar: 'business_accounting',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-07',
    linkedCaseNumber: 7,
    preVocabIds: ['payroll_fraud', 'segregation_of_duties', 'payroll'],
    overview:
      'A warehouse manager who both adds new hires and approves payroll submitted biweekly checks for an unseen overnight worker.',
    exhibitTitle: 'Payroll Batch #114 Cross-Check',
    exhibitSubtitle: 'Night Shift Roster Audit',
    exhibitRows: [
      { label: 'Employee Listed', value: 'K. Mercer (Night Forklift)' },
      { label: 'Badge Door Scans (30d)', value: '0 entries recorded', highlight: true },
      { label: 'Direct Deposit Account', value: '****-7731 (matches Manager)', highlight: true },
      { label: 'Tax Withholding Form', value: 'W-4 Missing' },
      { label: 'Biweekly Gross Pay', value: '$2,180.00' },
    ],
    questionPrompt: 'Which control failure let this ghost employee stay on payroll?',
    options: [
      { id: 'a', label: 'The manager controlled both hiring records and payroll approval without separation.' },
      { id: 'b', label: 'Forklift operators were paid every two weeks instead of weekly.' },
      { id: 'c', label: 'The warehouse operated overnight hours.' },
      { id: 'd', label: 'Direct deposit was used instead of cash envelopes.' },
    ],
    correctOptionId: 'a',
    explanation:
      'Zero badge scans combined with a shared direct deposit account flag a ghost employee enabled by missing segregation of duties.',
    improvementTip:
      'Split HR onboarding, timecard approval, and bank account audits across separate people.',
  },
  {
    id: 'qs-03',
    number: 3,
    title: 'Quarter-End Channel Stuffing',
    pillar: 'business_accounting',
    diagnosticPillar: 'business_accounting',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-44',
    linkedCaseNumber: 44,
    preVocabIds: ['channel_stuffing', 'revenue', 'income_statement'],
    overview:
      'A sales VP shipped $900,000 of extra inventory on December 30 so Q4 revenue would beat investor targets.',
    exhibitTitle: 'Q4 Shipment & Side-Letter Snapshot',
    exhibitSubtitle: 'Distributor Deal #D-44',
    exhibitRows: [
      { label: 'Shipment Date', value: 'December 30 (1 day before close)' },
      { label: 'Booked Q4 Revenue', value: '$900,000.00' },
      { label: 'Side-Letter Email', value: 'Unconditional right to return all unsold units in January', highlight: true },
      { label: 'Distributor Storage Space', value: 'Warehouse already at 98% capacity', highlight: true },
      { label: 'Cash Collected by Dec 31', value: '$0.00' },
    ],
    questionPrompt: 'Why must this $900,000 shipment NOT count as final Q4 revenue?',
    options: [
      { id: 'a', label: 'Shipments made in December can never be recognized until March.' },
      { id: 'b', label: 'The distributor paid with wire transfer instead of check.' },
      { id: 'c', label: 'The secret right-to-return side letter means no final sale risk transferred.' },
      { id: 'd', label: 'Revenue only counts for online purchases.' },
    ],
    correctOptionId: 'c',
    explanation:
      'Under accrual accounting, shipping goods with a secret unconditional return agreement inflates revenue artificially (channel stuffing).',
    improvementTip:
      'Compare quarter-end revenue spikes with January return logs and search sales emails for side letters.',
  },
  {
    id: 'qs-04',
    number: 4,
    title: 'Altered Payee Check Tampering',
    pillar: 'business_accounting',
    diagnosticPillar: 'business_accounting',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-46',
    linkedCaseNumber: 46,
    preVocabIds: ['check_tampering', 'bank_reconciliation', 'audit_trail'],
    overview:
      'An executive signed a routine $1,800 check for office repairs, but the monthly bank statement shows a much bigger debit.',
    exhibitTitle: 'Check #4089 Ledger vs. Cleared Scan',
    exhibitSubtitle: 'Monthly Bank Reconciliation',
    exhibitRows: [
      { label: 'Approved Invoice Amount', value: '$1,800.00' },
      { label: 'Cleared Bank Amount', value: '$11,800.00', highlight: true },
      { label: 'Approved Payee', value: 'Apex Repairs Inc.' },
      { label: 'Cleared Payee Line', value: 'Apex Repairs & Supply Co. (ink mismatch)', highlight: true },
      { label: 'Signer Verification', value: 'Same CEO signature, altered numeric digit' },
    ],
    questionPrompt: 'What fraud technique turned a $1,800 payment into $11,800?',
    options: [
      { id: 'a', label: 'Credit card skimming at a retail register.' },
      { id: 'b', label: 'Check tampering after signature, revealed by bank reconciliation.' },
      { id: 'c', label: 'Accidental duplicate payroll processing.' },
      { id: 'd', label: 'Normal annual sales tax adjustment.' },
    ],
    correctOptionId: 'b',
    explanation:
      'Adding a leading "1" and changing the payee after the check was signed is classic check tampering caught by reconciling cleared check images.',
    improvementTip:
      'Use bank Positive Pay so only pre-uploaded check amounts and payees can clear.',
  },
  {
    id: 'qs-05',
    number: 5,
    title: 'The $1.00 Bank Micro-Test',
    pillar: 'personal_finance',
    diagnosticPillar: 'cybersecurity',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-01',
    linkedCaseNumber: 1,
    preVocabIds: ['phishing', 'bank_reconciliation', 'transaction'],
    overview:
      'Right after tapping a text link about a "frozen debit card," a student spotted two unfamiliar late-night charges.',
    exhibitTitle: 'Checking Account Activity (Overnight)',
    exhibitSubtitle: 'Account ****-4812',
    exhibitRows: [
      { label: '19:14 EST', value: 'Clicked link in @oakridge-secure-verify.example email', highlight: true },
      { label: '02:11 AM', value: 'Debit: $1.00 MICRO-TEST AUTH DIGITAL-CHK', highlight: true },
      { label: '02:14 AM', value: 'Debit: $640.00 P2P Instant Transfer', highlight: true },
      { label: 'Previous Day Balance', value: '$1,082.50' },
      { label: 'Current Balance', value: '$441.50' },
    ],
    questionPrompt: 'Why do scammers commonly run a $1.00 charge before draining $640.00?',
    options: [
      { id: 'a', label: 'Banks require a $1.00 receipt before allowing any transfers.' },
      { id: 'b', label: 'It tests whether the stolen card or account credentials are active and unlocked.' },
      { id: 'c', label: 'It earns cashback rewards for the victim.' },
      { id: 'd', label: 'It automatically upgrades the checking tier.' },
    ],
    correctOptionId: 'b',
    explanation:
      'A tiny $1.00 authorization verifies the stolen account works without immediately triggering high-value fraud blocks.',
    improvementTip:
      'Turn on real-time push alerts for every transaction over $0.01 and never log in through emailed links.',
  },
  {
    id: 'qs-06',
    number: 6,
    title: 'Sudden "No Service" SIM-Swap',
    pillar: 'personal_finance',
    diagnosticPillar: 'cybersecurity',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-20',
    linkedCaseNumber: 20,
    preVocabIds: ['sim_swap', 'account_takeover', 'vishing'],
    overview:
      'A student phone suddenly lost cellular bars at 4:12 PM. Six minutes later, $2,400 vanished from their digital wallet.',
    exhibitTitle: 'Carrier Alert & Wallet Timeline',
    exhibitSubtitle: 'Mobile Line ****-0194',
    exhibitRows: [
      { label: '16:12 EST', value: 'Carrier ported number to unknown eSIM (IMEI-9941)', highlight: true },
      { label: '16:12 EST', value: 'Owner handset drops to "No Service" / SOS' },
      { label: '16:15 EST', value: '3 SMS 2FA password-reset codes sent', highlight: true },
      { label: '16:18 EST', value: '$2,400 transferred out from IP 203.0.113.55', highlight: true },
    ],
    questionPrompt: 'What security upgrade directly stops a SIM swap from bypassing 2FA?',
    options: [
      { id: 'a', label: 'Switching from SMS text codes to an authenticator app or hardware passkey.' },
      { id: 'b', label: 'Using a longer voicemail greeting.' },
      { id: 'c', label: 'Turning off Wi-Fi while traveling.' },
      { id: 'd', label: 'Saving passwords inside a shared spreadsheet.' },
    ],
    correctOptionId: 'a',
    explanation:
      'SIM swapping steals SMS codes by hijacking the phone number. App-based TOTP codes or passkeys stay locked to the physical device.',
    improvementTip:
      'Add a carrier port-out PIN lock and move bank and email accounts off SMS 2FA.',
  },
  {
    id: 'qs-07',
    number: 7,
    title: 'Money-Mule Remote Job Check',
    pillar: 'personal_finance',
    diagnosticPillar: 'personal_finance',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-34',
    linkedCaseNumber: 34,
    preVocabIds: ['money_mule', 'receipt', 'transaction'],
    overview:
      'A remote "payment agent" job offered $500 a week just to deposit company checks in a personal bank and wire 90% to crypto.',
    exhibitTitle: 'Onboarding Instructions Excerpt',
    exhibitSubtitle: 'NovaLogix Remote Role (Fictional)',
    exhibitRows: [
      { label: 'Interview Process', value: 'Text-only chat, hired in 12 minutes' },
      { label: 'Deposit Task', value: 'Deposit $3,500 check into personal checking', highlight: true },
      { label: 'Payout Rule', value: 'Keep $350, buy $3,150 crypto today', highlight: true },
      { label: 'Bank Risk', value: 'Check bounces 5 days later; owner owes $3,500' },
    ],
    questionPrompt: 'What is the real danger of accepting this remote "payment agent" role?',
    options: [
      { id: 'a', label: 'You might be asked to work weekends during tax season.' },
      { id: 'b', label: 'You become an unwitting money mule and lose the full funds when the deposit reverses.' },
      { id: 'c', label: 'The bank pays lower interest on payroll deposits.' },
      { id: 'd', label: 'Remote jobs cannot pay in US dollars.' },
    ],
    correctOptionId: 'b',
    explanation:
      'Real employers never route company wires through a new hire personal account or demand immediate crypto transfers.',
    improvementTip:
      'Refuse any job offering pay to forward checks, wires, gift cards, or cryptocurrency through your bank.',
  },
  {
    id: 'qs-08',
    number: 8,
    title: 'Hijacked Home-Closing Escrow Wire',
    pillar: 'personal_finance',
    diagnosticPillar: 'cybersecurity',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-45',
    linkedCaseNumber: 45,
    preVocabIds: ['escrow', 'bec', 'phishing'],
    overview:
      'Three hours before closing on a house, a buyer got an urgent email swapping the title company escrow account.',
    exhibitTitle: 'Pre-Closing Wire Instruction Alert',
    exhibitSubtitle: 'Harborview Title Closing',
    exhibitRows: [
      { label: 'Verified Title Domain', value: '@harborview-title.example' },
      { label: 'Urgent Email Domain', value: '@harborview-tiitle.example (extra "i")', highlight: true },
      { label: 'Original Escrow Acct', value: '****-3190 (First Meridian Escrow)' },
      { label: 'Emailed New Acct', value: '****-7742 (Personal/Unlisted Wire)', highlight: true },
      { label: 'Wire Amount', value: '$62,000.00' },
    ],
    questionPrompt: 'What is the single safest step before wiring the $62,000?',
    options: [
      { id: 'a', label: 'Reply to the urgent email asking if it is authentic.' },
      { id: 'b', label: 'Wire half now to hold the closing date and half tomorrow.' },
      { id: 'c', label: 'Call the title officer at a verified phone number from earlier closing papers.' },
      { id: 'd', label: 'Forward the email to a friend to check the spelling.' },
    ],
    correctOptionId: 'c',
    explanation:
      'Replying to a spoofed email goes straight to the scammer. Out-of-band phone confirmation using an independent number stops wire diversion.',
    improvementTip:
      'Double-check every single character in email domains and inspect wire instructions with a verified callback.',
  },
  {
    id: 'qs-09',
    number: 9,
    title: 'Guaranteed 40% Monthly Club',
    pillar: 'investment',
    diagnosticPillar: 'investment',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-10',
    linkedCaseNumber: 10,
    preVocabIds: ['ponzi_scheme', 'cash_flow', 'financial_statements'],
    overview:
      'A campus trading club promised risk-free 40% monthly payouts and pushed members to recruit three friends to unlock withdrawals.',
    exhibitTitle: 'Club Pitch Sheet vs. Bank Ledger',
    exhibitSubtitle: 'Campus Crypto Yield Pool',
    exhibitRows: [
      { label: 'Promised Return', value: '40% per month, "zero risk guaranteed"', highlight: true },
      { label: 'Trading Revenue Verified', value: '$0.00 brokerage statements shown', highlight: true },
      { label: 'Source of Early Payouts', value: 'Incoming deposits from new recruits', highlight: true },
      { label: 'Withdrawal Rule', value: 'Locked unless you refer 3 new buyers' },
    ],
    questionPrompt: 'Which two clues clearly identify this as a Ponzi scheme?',
    options: [
      { id: 'a', label: 'Low fees and quarterly shareholder updates.' },
      { id: 'b', label: 'Guaranteed extreme returns plus payouts funded by new recruits instead of real profits.' },
      { id: 'c', label: 'Having a mobile app and college students in the group.' },
      { id: 'd', label: 'Allowing small $50 starter investments.' },
    ],
    correctOptionId: 'b',
    explanation:
      'No legitimate investment guarantees 40% monthly returns. Paying early members with new deposits is the definition of a Ponzi scheme.',
    improvementTip:
      'Demand audited brokerage statements showing where real profits come from before committing money.',
  },
  {
    id: 'qs-10',
    number: 10,
    title: 'HealthTech 2.4x Valuation Check',
    pillar: 'investment',
    diagnosticPillar: 'investment',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-40',
    linkedCaseNumber: 40,
    preVocabIds: ['valuation_multiple', 'revenue', 'ebitda'],
    overview:
      'A HealthTech startup earning $5M in annual revenue pitched investors at a $38M valuation ahead of an acquisition.',
    exhibitTitle: 'Pitch Valuation vs. Industry Report',
    exhibitSubtitle: 'Hamilton Partners Benchmark Check',
    exhibitRows: [
      { label: 'Startup Annual Revenue', value: '$5,000,000' },
      { label: 'Benchmark Multiple', value: '2.4x Revenue (Hamilton Partners HealthTech M&A)' },
      { label: 'Benchmark Fair Valuation', value: '$12,000,000 ($5M x 2.4)' },
      { label: 'Founder Claimed Valuation', value: '$38,000,000 (7.6x Revenue)', highlight: true },
      { label: 'Gap Above Benchmark', value: '+$26,000,000 (+216% higher)', highlight: true },
    ],
    questionPrompt: 'Based on the 2.4x benchmark, what is the implied fair valuation?',
    options: [
      { id: 'a', label: '$12,000,000' },
      { id: 'b', label: '$24,000,000' },
      { id: 'c', label: '$38,000,000' },
      { id: 'd', label: '$7,400,000' },
    ],
    correctOptionId: 'a',
    explanation:
      'Applying the Hamilton Partners 2.4x HealthTech M&A multiplier to $5M in revenue yields $12M, exposing a $26M overvaluation gap.',
    improvementTip:
      'Run claimed valuations through the Equation Lab HealthTech 2.4x checker before trusting pitch decks.',
  },
  {
    id: 'qs-11',
    number: 11,
    title: 'SaaS ARR One-Time Fee Illusion',
    pillar: 'investment',
    diagnosticPillar: 'investment',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-41',
    linkedCaseNumber: 41,
    preVocabIds: ['arr', 'revenue', 'valuation_multiple'],
    overview:
      'A software founder included massive one-time installation fees inside Annual Recurring Revenue (ARR) to raise the share price.',
    exhibitTitle: 'SaaS Revenue Breakdown Table',
    exhibitSubtitle: 'Series A Data Room Audit',
    exhibitRows: [
      { label: 'Annual Subscription Contracts', value: '$2,100,000' },
      { label: 'One-Time Setup & Migration Fees', value: '$900,000', highlight: true },
      { label: 'Free 90-Day Pilot Commitments', value: '$400,000 (non-binding)', highlight: true },
      { label: 'Founder Reported ARR', value: '$3,400,000', highlight: true },
    ],
    questionPrompt: 'What is the true Annual Recurring Revenue (ARR) in this breakdown?',
    options: [
      { id: 'a', label: '$3,400,000' },
      { id: 'b', label: '$3,000,000' },
      { id: 'c', label: '$2,100,000' },
      { id: 'd', label: '$1,300,000' },
    ],
    correctOptionId: 'c',
    explanation:
      'Only binding, repeating subscription contracts belong in ARR. One-time setup fees and free pilots inflate valuation multiples unfairly.',
    improvementTip:
      'Separate repeating subscription revenue from consulting, setup, or trial commitments in every SaaS audit.',
  },
  {
    id: 'qs-12',
    number: 12,
    title: 'Circular Wash-Trading Art Loop',
    pillar: 'investment',
    diagnosticPillar: 'investment',
    targetSeconds: 60,
    xpReward: 120,
    linkedCaseSlug: 'case-47',
    linkedCaseNumber: 47,
    preVocabIds: ['wash_trading', 'assets', 'valuation_multiple'],
    overview:
      'A digital collectible jumped from $400 to $19,000 in two weeks before a fund tried to sell shares to outside investors.',
    exhibitTitle: 'On-Chain Resale Log (14 Days)',
    exhibitSubtitle: 'Gallery Token #A-47',
    exhibitRows: [
      { label: 'Trade 1', value: 'Wallet 0xA1 -> Wallet 0xB2 ($400)' },
      { label: 'Trade 2', value: 'Wallet 0xB2 -> Wallet 0xC3 ($4,800)', highlight: true },
      { label: 'Trade 3', value: 'Wallet 0xC3 -> Wallet 0xA1 ($19,000)', highlight: true },
      { label: 'Unique External Buyers', value: '0 (all 3 wallets share one funding source)', highlight: true },
    ],
    questionPrompt: 'What market manipulation tactic created the fake $19,000 price jump?',
    options: [
      { id: 'a', label: 'Dividend reinvestment across mutual funds.' },
      { id: 'b', label: 'Wash trading between linked wallets owned by the same operator.' },
      { id: 'c', label: 'Standard auction bidding from museums.' },
      { id: 'd', label: 'Bond interest compounding.' },
    ],
    correctOptionId: 'b',
    explanation:
      'Trading the same asset in a circle among linked accounts manufactures fake demand and price history without real buyers.',
    improvementTip:
      'Check unique buyer counts and shared funding trails whenever an asset surges rapidly on thin volume.',
  },
];

export function getQuickSpliceById(id: string): QuickCaseSplice | undefined {
  return QUICK_SPLICES.find((s) => s.id === id);
}
