import type { AccountingEquationSpec, ExtendedEquationSpec } from '@/types';

export const ACCOUNTING_EQUATIONS: AccountingEquationSpec[] = [
  {
    id: 'accounting_equation',
    title: 'Fundamental Accounting Equation',
    formula: 'Assets = Liabilities + Equity',
    explanation:
      'Every dollar of resources a company controls (Assets) must be funded either by what it owes to creditors (Liabilities) or what belongs to owners (Equity). If the two sides do not balance, records have been omitted, duplicated, or manipulated.',
    forensicUse:
      'Investigators test Assets = Liabilities + Equity when auditing Balance Sheets for hidden debt, inflated cash, or fictitious receivables.',
    variables: [
      {
        key: 'assets',
        label: 'Assets ($)',
        description: 'Cash, bank balances, inventory, accounts receivable, and equipment owned.',
      },
      {
        key: 'liabilities',
        label: 'Liabilities ($)',
        description: 'Accounts payable, unpaid vendor bills, loans, and obligations owed.',
      },
      {
        key: 'equity',
        label: 'Equity ($)',
        description: "Owners' or members' net stake remaining after liabilities are paid.",
      },
    ],
    scenarios: [
      {
        id: 'eq_balanced_cafe',
        title: 'Clean Student Café Balance Sheet',
        description: 'Cash ($4,200) + Equipment ($3,800) = $8,000 Assets; Unpaid Supply Bills ($2,500) + Club Equity ($5,500).',
        values: { assets: 8000, liabilities: 2500, equity: 5500 },
        isBalancedOrValid: true,
        explanation: '$8,000 = $2,500 + $5,500. Both sides balance cleanly.',
      },
      {
        id: 'eq_hidden_debt',
        title: 'Suspected Hidden Vendor Debt (Imbalance)',
        description: 'Reported Assets are $120,000, reported Liabilities are $35,000, and reported Equity is $60,000.',
        values: { assets: 120000, liabilities: 35000, equity: 60000 },
        isBalancedOrValid: false,
        explanation:
          'Assets ($120,000) do not equal Liabilities + Equity ($95,000) — a $25,000 discrepancy indicates omitted liabilities or fabricated assets.',
      },
    ],
  },
  {
    id: 'profit_equation',
    title: 'Net Profit Calculation',
    formula: 'Profit = Total Revenue - Total Costs / Expenses',
    explanation:
      'Net Profit measures true operating performance by subtracting every operating cost and expense from total sales revenue. When Costs exceed Revenue, the result is a negative Net Loss.',
    forensicUse:
      'Investigators recalculate Profit = Total Revenue - Total Costs / Expenses to catch phantom revenue booked at quarter-end or unrecorded skimming expenses.',
    variables: [
      {
        key: 'revenue',
        label: 'Total Revenue ($)',
        description: 'Verified income earned from customer sales and services.',
      },
      {
        key: 'costs',
        label: 'Total Costs / Expenses ($)',
        description: 'All cost of goods sold, payroll, rent, supplies, and operating expenses.',
      },
    ],
    scenarios: [
      {
        id: 'profit_healthy',
        title: 'Healthy Quarterly Operations',
        description: 'Verified Revenue is $18,500 and Total Costs / Expenses are $12,300.',
        values: { revenue: 18500, costs: 12300 },
        isBalancedOrValid: true,
        explanation: 'Profit = $18,500 - $12,300 = $6,200 net profit.',
      },
      {
        id: 'profit_loss',
        title: 'Operating Loss Masked by Skimming',
        description: 'Recorded Revenue is $1,000 while Total Costs / Expenses are $2,500.',
        values: { revenue: 1000, costs: 2500 },
        isBalancedOrValid: false,
        explanation: 'Profit = $1,000 - $2,500 = -$1,500 (a $1,500 net loss).',
      },
    ],
  },
];

export const EXTENDED_EQUATIONS: ExtendedEquationSpec[] = [
  {
    id: 'healthtech_valuation',
    title: 'HealthTech M&A Valuation (2.4x Multiple)',
    category: 'valuation_ma',
    formula: 'Estimated Valuation = Annual Revenue x 2.4',
    benchmarkSource: 'Hamilton Partners HealthTech M&A Market Report (2.4x benchmark)',
    summary:
      'Values a HealthTech company using the 2.4x revenue multiple from Hamilton Partners’ HealthTech M&A Market Report and compares it against a founder or buyer pitch.',
    forensicTip:
      'If a HealthTech pitch claims a valuation far above 2.4x revenue without clear IP or profit proof, check for inflated user metrics or fake hospital contracts.',
    inputs: [
      { key: 'revenue', label: 'Annual Revenue ($)', defaultValue: 5000000, prefix: '$' },
      { key: 'claimed', label: 'Claimed Pitch Valuation ($)', defaultValue: 12000000, prefix: '$' },
    ],
    presets: [
      {
        id: 'ht_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { revenue: 5000000, claimed: 12000000 },
      },
      {
        id: 'ht_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { revenue: 5000000, claimed: 38000000 },
      },
    ],
  },
  {
    id: 'saas_arr_multiple',
    title: 'SaaS ARR Valuation Multiple',
    category: 'valuation_ma',
    formula: 'Implied Multiple = Claimed Valuation / Annual Recurring Revenue (ARR)',
    benchmarkSource: 'B2B SaaS M&A Median Benchmark (~5.5x ARR)',
    summary:
      'Checks whether a software company’s asking valuation matches recurring subscription revenue rather than one-time consulting fees.',
    forensicTip:
      'Watch out for founders counting one-off setup fees or refundable pilots as “ARR” to push a 10x+ valuation multiple.',
    inputs: [
      { key: 'arr', label: 'Annual Recurring Revenue ($)', defaultValue: 4000000, prefix: '$' },
      { key: 'claimed', label: 'Claimed Valuation ($)', defaultValue: 22000000, prefix: '$' },
    ],
    presets: [
      {
        id: 'saas_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { arr: 4000000, claimed: 22000000 },
      },
      {
        id: 'saas_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { arr: 4000000, claimed: 60000000 },
      },
    ],
  },
  {
    id: 'ebitda_multiple',
    title: 'EBITDA Acquisition Multiple (EV / EBITDA)',
    category: 'valuation_ma',
    formula: 'Acquisition Multiple = Asking Enterprise Value / Annual EBITDA',
    benchmarkSource: 'Mid-Market M&A Benchmark (~8.5x EBITDA)',
    summary:
      'Measures how many years of core operating cash flow (EBITDA) it takes for an acquirer’s purchase price to pay for itself.',
    forensicTip:
      'Auditors watch for “adjusted EBITDA” tricks where owners remove real recurring payroll or rent costs to make the multiple look artificially cheap.',
    inputs: [
      { key: 'ebitda', label: 'Annual EBITDA ($)', defaultValue: 2000000, prefix: '$' },
      { key: 'askingPrice', label: 'Asking Enterprise Value ($)', defaultValue: 17000000, prefix: '$' },
    ],
    presets: [
      {
        id: 'ebitda_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { ebitda: 2000000, askingPrice: 17000000 },
      },
      {
        id: 'ebitda_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { ebitda: 2000000, askingPrice: 36000000 },
      },
    ],
  },
  {
    id: 'pe_ratio_check',
    title: 'Price-to-Earnings (P/E) Ratio Check',
    category: 'valuation_ma',
    formula: 'P/E Ratio = Share Price / Earnings Per Share (EPS)',
    benchmarkSource: 'Broad Market Historical Benchmark (~20x P/E)',
    summary:
      'Compares a stock or buyout share price against real per-share annual earnings to spot overhyped valuations.',
    forensicTip:
      'Extremely high P/E multiples (50x+) or negative EPS packaged into a “guaranteed growth” stock pitch often precede steep price crashes.',
    inputs: [
      { key: 'sharePrice', label: 'Share Price ($)', defaultValue: 50, step: '0.01', prefix: '$' },
      { key: 'eps', label: 'Earnings Per Share ($)', defaultValue: 2.5, step: '0.01', prefix: '$' },
    ],
    presets: [
      {
        id: 'pe_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { sharePrice: 50, eps: 2.5 },
      },
      {
        id: 'pe_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { sharePrice: 120, eps: 1.25 },
      },
    ],
  },
  {
    id: 'startup_dilution_check',
    title: 'Startup Equity Dilution & Implied Valuation',
    category: 'valuation_ma',
    formula: 'Post-Money Valuation = Investment / (Equity Offered / 100)',
    benchmarkSource: 'Early-Stage Venture Math Benchmark',
    summary:
      'Calculates the implied post-money valuation and revenue multiple from an investor cash offer and equity percentage.',
    forensicTip:
      'Offering tiny equity (like 2%) for moderate cash implies a huge post-money cap—compare it against real revenue before wiring funds.',
    inputs: [
      { key: 'investment', label: 'Cash Investment ($)', defaultValue: 500000, prefix: '$' },
      { key: 'equityPct', label: 'Equity Offered (%)', defaultValue: 10, step: '0.1', suffix: '%' },
      { key: 'revenue', label: 'Current Annual Revenue ($)', defaultValue: 1000000, prefix: '$' },
    ],
    presets: [
      {
        id: 'dil_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { investment: 500000, equityPct: 10, revenue: 1000000 },
      },
      {
        id: 'dil_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { investment: 500000, equityPct: 2, revenue: 400000 },
      },
    ],
  },
  {
    id: 'profit_margin',
    title: 'Profit Margin %',
    category: 'business_billing',
    formula: 'Profit Margin = (Net Profit / Revenue) x 100',
    summary: 'Shows how many cents of profit a business keeps from every $1 of sales.',
    forensicTip: 'Sudden 90%+ margins on a normal retail club can signal fake revenue or hidden expenses.',
    inputs: [
      { key: 'profit', label: 'Net Profit ($)', defaultValue: 6200, prefix: '$' },
      { key: 'revenue', label: 'Total Revenue ($)', defaultValue: 18500, prefix: '$' },
    ],
    presets: [
      {
        id: 'pm_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { profit: 6200, revenue: 18500 },
      },
      {
        id: 'pm_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { profit: -1500, revenue: 10000 },
      },
    ],
  },
  {
    id: 'invoice_overbilling',
    title: '3-Way Invoice Match & Overbilling',
    category: 'business_billing',
    formula: 'Overcharge = Billed Amount - (Approved Qty x Unit Price)',
    summary: 'Compares what a vendor billed against what the Purchase Order actually approved.',
    forensicTip: 'Always check Qty x Unit Price on invoices before paying—shell vendors pad totals.',
    inputs: [
      { key: 'billed', label: 'Billed Amount ($)', defaultValue: 2400, prefix: '$' },
      { key: 'qty', label: 'Approved Qty', defaultValue: 40 },
      { key: 'unitPrice', label: 'Unit Price ($)', defaultValue: 45, prefix: '$' },
    ],
    presets: [
      {
        id: 'inv_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { billed: 1800, qty: 40, unitPrice: 45 },
      },
      {
        id: 'inv_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { billed: 2400, qty: 40, unitPrice: 45 },
      },
    ],
  },
  {
    id: 'bank_reconciliation',
    title: 'Bank Reconciliation Discrepancy',
    category: 'fraud_forensics',
    formula: 'Diff = (Book + Pending Deposits - Pending Checks) - Bank',
    summary: 'Checks whether company books match the official bank statement after timing items.',
    forensicTip: 'Any non-zero difference means an unrecorded fee, altered check, or stolen transfer.',
    inputs: [
      { key: 'book', label: 'Book Balance ($)', defaultValue: 9400, prefix: '$' },
      { key: 'deposits', label: 'Pending Deposits ($)', defaultValue: 800, prefix: '$' },
      { key: 'checks', label: 'Pending Checks ($)', defaultValue: 500, prefix: '$' },
      { key: 'bank', label: 'Bank Balance ($)', defaultValue: 9059, prefix: '$' },
    ],
    presets: [
      {
        id: 'br_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { book: 9400, deposits: 800, checks: 500, bank: 9700 },
      },
      {
        id: 'br_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { book: 9400, deposits: 800, checks: 500, bank: 9059 },
      },
    ],
  },
  {
    id: 'payroll_audit',
    title: 'Payroll & Ghost Hours Check',
    category: 'fraud_forensics',
    formula: 'Overpayment = Paid Wages - (Approved Hours x Rate)',
    summary: 'Detects padded timesheets, fake overtime, or ghost-employee paychecks.',
    forensicTip: 'Compare paid wages against badge swipe hours to catch phantom shifts.',
    inputs: [
      { key: 'paid', label: 'Paid Wages ($)', defaultValue: 1840, prefix: '$' },
      { key: 'hours', label: 'Approved Hours', defaultValue: 40 },
      { key: 'rate', label: 'Hourly Rate ($)', defaultValue: 22, prefix: '$' },
    ],
    presets: [
      {
        id: 'pay_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { paid: 880, hours: 40, rate: 22 },
      },
      {
        id: 'pay_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { paid: 1840, hours: 40, rate: 22 },
      },
    ],
  },
  {
    id: 'cash_skimming',
    title: 'Cash Register Skimming Variance',
    category: 'fraud_forensics',
    formula: 'Variance = Deposit - (Opening Till + Cash Sales - Refunds)',
    summary: 'Matches daily bank cash deposits against expected cash register drawer totals.',
    forensicTip: 'Repeated small shortages point to skimming before sales are booked.',
    inputs: [
      { key: 'deposit', label: 'Bank Deposit ($)', defaultValue: 1120, prefix: '$' },
      { key: 'till', label: 'Opening Till ($)', defaultValue: 200, prefix: '$' },
      { key: 'sales', label: 'Cash Sales ($)', defaultValue: 1250, prefix: '$' },
      { key: 'refunds', label: 'Cash Refunds ($)', defaultValue: 50, prefix: '$' },
    ],
    presets: [
      {
        id: 'skim_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { deposit: 1400, till: 200, sales: 1250, refunds: 50 },
      },
      {
        id: 'skim_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { deposit: 1120, till: 200, sales: 1250, refunds: 50 },
      },
    ],
  },
  {
    id: 'roi_scam_check',
    title: 'ROI & Ponzi Return Checker',
    category: 'personal_scams',
    formula: 'ROI % = ((Final Value - Initial) / Initial) x 100',
    summary: 'Calculates real percentage return and flags impossible "guaranteed" scam promises.',
    forensicTip: 'Guaranteed 50%+ quick returns are a classic Ponzi or crypto-rug-pull trap.',
    inputs: [
      { key: 'finalVal', label: 'Final / Promised Value ($)', defaultValue: 1950, prefix: '$' },
      { key: 'initial', label: 'Initial Investment ($)', defaultValue: 1000, prefix: '$' },
    ],
    presets: [
      {
        id: 'roi_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { finalVal: 1080, initial: 1000 },
      },
      {
        id: 'roi_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { finalVal: 1950, initial: 1000 },
      },
    ],
  },
  {
    id: 'compound_interest',
    title: 'Compound Interest Growth',
    category: 'personal_scams',
    formula: 'Future Value = Principal x (1 + Rate / 100)^Years',
    summary: 'Projects long-term savings growth—or shows how high-APR debt snowballs.',
    forensicTip: 'Legit index savings grow around 6%–10% a year, never 20% every week.',
    inputs: [
      { key: 'principal', label: 'Starting Principal ($)', defaultValue: 2000, prefix: '$' },
      { key: 'rate', label: 'Annual Rate (%)', defaultValue: 7, step: '0.5', suffix: '%' },
      { key: 'years', label: 'Years', defaultValue: 10 },
    ],
    presets: [
      {
        id: 'ci_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { principal: 2000, rate: 7, years: 10 },
      },
      {
        id: 'ci_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { principal: 2000, rate: 28, years: 10 },
      },
    ],
  },
  {
    id: 'credit_utilization',
    title: 'Credit Utilization & Spike Check',
    category: 'personal_scams',
    formula: 'Utilization % = (Card Balance / Credit Limit) x 100',
    summary: 'Checks how much of a credit limit is used—sudden jumps can reveal identity theft.',
    forensicTip: 'Healthy credit stays under 30%; a sudden spike above 75% signals unauthorized cards.',
    inputs: [
      { key: 'balance', label: 'Card Balance ($)', defaultValue: 2650, prefix: '$' },
      { key: 'limit', label: 'Credit Limit ($)', defaultValue: 3000, prefix: '$' },
    ],
    presets: [
      {
        id: 'cu_clean',
        label: 'Clean Example',
        tone: 'clean',
        values: { balance: 450, limit: 3000 },
      },
      {
        id: 'cu_flag',
        label: 'Red Flag Example',
        tone: 'flag',
        values: { balance: 2650, limit: 3000 },
      },
    ],
  },
];

export interface ExtendedEquationResult {
  primaryLabel: string;
  primaryValue: string;
  secondaryLine: string;
  status: 'healthy' | 'warning' | 'flag';
  verdict: string;
}

function fmtUsd(n: number): string {
  if (!Number.isFinite(n)) return '$0';
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: Math.abs(n % 1) > 0.005 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `-$${abs}` : `$${abs}`;
}

function num(values: Record<string, number>, key: string): number {
  const v = values[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

export function evaluateExtendedEquation(
  id: string,
  values: Record<string, number>,
): ExtendedEquationResult {
  switch (id) {
    case 'healthtech_valuation': {
      const revenue = num(values, 'revenue');
      const claimed = num(values, 'claimed');
      if (revenue <= 0) {
        return {
          primaryLabel: 'Benchmark Valuation (2.4x)',
          primaryValue: 'N/A',
          secondaryLine: 'Enter Annual Revenue above $0',
          status: 'warning',
          verdict: 'Annual revenue must be positive to apply the 2.4x HealthTech multiple.',
        };
      }
      const benchmarkVal = revenue * 2.4;
      const impliedMultiple = claimed / revenue;
      const gap = claimed - benchmarkVal;
      if (impliedMultiple >= 3.6) {
        return {
          primaryLabel: 'Benchmark Valuation (2.4x)',
          primaryValue: fmtUsd(benchmarkVal),
          secondaryLine: `Claimed ${fmtUsd(claimed)} = ${impliedMultiple.toFixed(1)}x revenue (+${fmtUsd(gap)} over 2.4x)`,
          status: 'flag',
          verdict: `Red Flag — pitch asks ${impliedMultiple.toFixed(1)}x revenue vs. Hamilton Partners 2.4x HealthTech benchmark.`,
        };
      }
      if (impliedMultiple > 2.8) {
        return {
          primaryLabel: 'Benchmark Valuation (2.4x)',
          primaryValue: fmtUsd(benchmarkVal),
          secondaryLine: `Claimed ${fmtUsd(claimed)} = ${impliedMultiple.toFixed(1)}x revenue (+${fmtUsd(gap)} over 2.4x)`,
          status: 'warning',
          verdict: `Premium ask (${impliedMultiple.toFixed(1)}x vs. 2.4x benchmark) — audit growth and hospital retention proof.`,
        };
      }
      return {
        primaryLabel: 'Benchmark Valuation (2.4x)',
        primaryValue: fmtUsd(benchmarkVal),
        secondaryLine: `Claimed ${fmtUsd(claimed)} = ${impliedMultiple.toFixed(1)}x revenue (Benchmark: ${fmtUsd(benchmarkVal)})`,
        status: 'healthy',
        verdict: `Aligned with Hamilton Partners’ 2.4x HealthTech M&A benchmark (${impliedMultiple.toFixed(1)}x revenue).`,
      };
    }

    case 'saas_arr_multiple': {
      const arr = num(values, 'arr');
      const claimed = num(values, 'claimed');
      if (arr <= 0) {
        return {
          primaryLabel: 'Implied ARR Multiple',
          primaryValue: 'N/A',
          secondaryLine: 'Enter ARR above $0',
          status: 'warning',
          verdict: 'Annual Recurring Revenue (ARR) must be positive to compute multiple.',
        };
      }
      const multiple = claimed / arr;
      const medianBenchmark = arr * 5.5;
      if (multiple >= 10) {
        return {
          primaryLabel: 'Implied ARR Multiple',
          primaryValue: `${multiple.toFixed(1)}x ARR`,
          secondaryLine: `5.5x median = ${fmtUsd(medianBenchmark)} vs. Claimed ${fmtUsd(claimed)}`,
          status: 'flag',
          verdict: `Aggressive valuation (${multiple.toFixed(1)}x ARR) — audit churn and non-recurring revenue inflation.`,
        };
      }
      if (multiple > 7) {
        return {
          primaryLabel: 'Implied ARR Multiple',
          primaryValue: `${multiple.toFixed(1)}x ARR`,
          secondaryLine: `5.5x median = ${fmtUsd(medianBenchmark)} vs. Claimed ${fmtUsd(claimed)}`,
          status: 'warning',
          verdict: 'Above 5.5x median SaaS benchmark — requires strong net revenue retention.',
        };
      }
      return {
        primaryLabel: 'Implied ARR Multiple',
        primaryValue: `${multiple.toFixed(1)}x ARR`,
        secondaryLine: `5.5x median = ${fmtUsd(medianBenchmark)} vs. Claimed ${fmtUsd(claimed)}`,
        status: 'healthy',
        verdict: 'Reasonable SaaS acquisition multiple near the ~5.5x ARR benchmark.',
      };
    }

    case 'ebitda_multiple': {
      const ebitda = num(values, 'ebitda');
      const askingPrice = num(values, 'askingPrice');
      if (ebitda <= 0) {
        return {
          primaryLabel: 'EV / EBITDA Multiple',
          primaryValue: 'N/A',
          secondaryLine: 'Enter positive Annual EBITDA above $0',
          status: 'warning',
          verdict: 'EBITDA must be above $0 to evaluate earnings-based acquisition pricing.',
        };
      }
      const multiple = askingPrice / ebitda;
      const benchmarkVal = ebitda * 8.5;
      if (multiple >= 14) {
        return {
          primaryLabel: 'EV / EBITDA Multiple',
          primaryValue: `${multiple.toFixed(1)}x EBITDA`,
          secondaryLine: `8.5x benchmark = ${fmtUsd(benchmarkVal)} vs. Asking ${fmtUsd(askingPrice)}`,
          status: 'flag',
          verdict: `Overpriced ask (${multiple.toFixed(1)}x EBITDA) — inspect "adjusted EBITDA" add-backs for missing costs.`,
        };
      }
      if (multiple > 10.5) {
        return {
          primaryLabel: 'EV / EBITDA Multiple',
          primaryValue: `${multiple.toFixed(1)}x EBITDA`,
          secondaryLine: `8.5x benchmark = ${fmtUsd(benchmarkVal)} vs. Asking ${fmtUsd(askingPrice)}`,
          status: 'warning',
          verdict: 'Above ~8.5x mid-market median — verify sustainability of cash flow.',
        };
      }
      return {
        primaryLabel: 'EV / EBITDA Multiple',
        primaryValue: `${multiple.toFixed(1)}x EBITDA`,
        secondaryLine: `8.5x benchmark = ${fmtUsd(benchmarkVal)} vs. Asking ${fmtUsd(askingPrice)}`,
        status: 'healthy',
        verdict: 'Reasonable M&A earnings multiple in line with mid-market deals (~8.5x).',
      };
    }

    case 'pe_ratio_check': {
      const sharePrice = num(values, 'sharePrice');
      const eps = num(values, 'eps');
      if (eps <= 0) {
        return {
          primaryLabel: 'P/E Ratio',
          primaryValue: 'N/A',
          secondaryLine: 'Enter positive Earnings Per Share (EPS) above $0',
          status: 'warning',
          verdict: 'Zero or negative EPS means the business is unprofitable — high speculation risk.',
        };
      }
      const pe = sharePrice / eps;
      if (pe >= 45) {
        return {
          primaryLabel: 'P/E Ratio',
          primaryValue: `${pe.toFixed(1)}x`,
          secondaryLine: `Share ${fmtUsd(sharePrice)} / EPS ${fmtUsd(eps)} (20x fair ref = ${fmtUsd(eps * 20)})`,
          status: 'flag',
          verdict: `Very steep P/E (${pe.toFixed(1)}x vs. ~20x historical average) — heavy bubble or hype risk.`,
        };
      }
      if (pe > 28) {
        return {
          primaryLabel: 'P/E Ratio',
          primaryValue: `${pe.toFixed(1)}x`,
          secondaryLine: `Share ${fmtUsd(sharePrice)} / EPS ${fmtUsd(eps)} (20x fair ref = ${fmtUsd(eps * 20)})`,
          status: 'warning',
          verdict: 'Elevated P/E multiple — priced for rapid future earnings growth.',
        };
      }
      return {
        primaryLabel: 'P/E Ratio',
        primaryValue: `${pe.toFixed(1)}x`,
        secondaryLine: `Share ${fmtUsd(sharePrice)} / EPS ${fmtUsd(eps)} (20x fair ref = ${fmtUsd(eps * 20)})`,
        status: 'healthy',
        verdict: 'Grounded valuation near historical ~20x market earnings multiples.',
      };
    }

    case 'startup_dilution_check': {
      const investment = num(values, 'investment');
      const equityPct = num(values, 'equityPct');
      const revenue = num(values, 'revenue');
      if (equityPct <= 0 || equityPct > 100) {
        return {
          primaryLabel: 'Post-Money Valuation',
          primaryValue: 'N/A',
          secondaryLine: 'Enter Equity Offered between 0.1% and 100%',
          status: 'warning',
          verdict: 'Equity percentage must be greater than 0% and at most 100%.',
        };
      }
      const postMoney = investment / (equityPct / 100);
      const revMultiple = revenue > 0 ? postMoney / revenue : null;
      if (revMultiple !== null && revMultiple >= 15) {
        return {
          primaryLabel: 'Post-Money Valuation',
          primaryValue: fmtUsd(postMoney),
          secondaryLine: `${equityPct.toFixed(1)}% stake implies ${revMultiple.toFixed(1)}x revenue valuation`,
          status: 'flag',
          verdict: `Extreme implied multiple (${revMultiple.toFixed(1)}x revenue) — equity offer gives tiny ownership for high cash.`,
        };
      }
      if (revMultiple === null || revMultiple > 8) {
        return {
          primaryLabel: 'Post-Money Valuation',
          primaryValue: fmtUsd(postMoney),
          secondaryLine:
            revMultiple === null
              ? `${equityPct.toFixed(1)}% stake on $0 revenue (pre-revenue deal)`
              : `${equityPct.toFixed(1)}% stake implies ${revMultiple.toFixed(1)}x revenue valuation`,
          status: 'warning',
          verdict:
            revMultiple === null
              ? 'Pre-revenue valuation — verify signed pilot contracts before investing.'
              : 'High revenue multiple for an early round — inspect growth metrics.',
        };
      }
      return {
        primaryLabel: 'Post-Money Valuation',
        primaryValue: fmtUsd(postMoney),
        secondaryLine: `${equityPct.toFixed(1)}% stake implies ${revMultiple.toFixed(1)}x revenue valuation`,
        status: 'healthy',
        verdict: 'Implied post-money valuation is grounded relative to current annual revenue.',
      };
    }

    case 'profit_margin': {
      const profit = num(values, 'profit');
      const revenue = num(values, 'revenue');
      if (revenue <= 0) {
        return {
          primaryLabel: 'Profit Margin',
          primaryValue: 'N/A',
          secondaryLine: 'Enter Revenue above $0',
          status: 'warning',
          verdict: 'Revenue must be positive to compute margin %.',
        };
      }
      const margin = (profit / revenue) * 100;
      if (margin < 0) {
        return {
          primaryLabel: 'Profit Margin',
          primaryValue: `${margin.toFixed(1)}%`,
          secondaryLine: `${fmtUsd(profit)} net on ${fmtUsd(revenue)} sales`,
          status: 'flag',
          verdict: 'Negative margin — costs exceed sales (check for skimming or fake costs).',
        };
      }
      if (margin > 65) {
        return {
          primaryLabel: 'Profit Margin',
          primaryValue: `${margin.toFixed(1)}%`,
          secondaryLine: `${fmtUsd(profit)} net on ${fmtUsd(revenue)} sales`,
          status: 'warning',
          verdict: 'Unusually high margin — verify sales invoices are real.',
        };
      }
      return {
        primaryLabel: 'Profit Margin',
        primaryValue: `${margin.toFixed(1)}%`,
        secondaryLine: `${fmtUsd(profit)} net on ${fmtUsd(revenue)} sales`,
        status: 'healthy',
        verdict: 'Healthy operating margin.',
      };
    }

    case 'invoice_overbilling': {
      const billed = num(values, 'billed');
      const qty = num(values, 'qty');
      const unitPrice = num(values, 'unitPrice');
      const approved = qty * unitPrice;
      const overcharge = billed - approved;
      if (Math.abs(overcharge) <= 0.01) {
        return {
          primaryLabel: 'Overcharge',
          primaryValue: '$0',
          secondaryLine: `Approved PO: ${fmtUsd(approved)} = Billed: ${fmtUsd(billed)}`,
          status: 'healthy',
          verdict: '3-Way Match clean — invoice matches Purchase Order.',
        };
      }
      return {
        primaryLabel: overcharge > 0 ? 'Overbilling Detected' : 'Underbilled Variance',
        primaryValue: fmtUsd(overcharge),
        secondaryLine: `Approved PO: ${fmtUsd(approved)} vs. Billed: ${fmtUsd(billed)}`,
        status: 'flag',
        verdict:
          overcharge > 0
            ? `Vendor overbilled by ${fmtUsd(overcharge)} — hold payment and audit!`
            : `Billed ${fmtUsd(Math.abs(overcharge))} less than PO — verify quantity.`,
      };
    }

    case 'bank_reconciliation': {
      const book = num(values, 'book');
      const deposits = num(values, 'deposits');
      const checks = num(values, 'checks');
      const bank = num(values, 'bank');
      const adjustedBook = book + deposits - checks;
      const diff = adjustedBook - bank;
      if (Math.abs(diff) <= 0.01) {
        return {
          primaryLabel: 'Discrepancy',
          primaryValue: '$0',
          secondaryLine: `Adjusted Book (${fmtUsd(adjustedBook)}) = Bank (${fmtUsd(bank)})`,
          status: 'healthy',
          verdict: 'Bank statement reconciles cleanly.',
        };
      }
      return {
        primaryLabel: 'Unexplained Difference',
        primaryValue: fmtUsd(Math.abs(diff)),
        secondaryLine: `Adjusted Book (${fmtUsd(adjustedBook)}) vs. Bank (${fmtUsd(bank)})`,
        status: 'flag',
        verdict:
          diff > 0
            ? `${fmtUsd(diff)} missing from the bank — check unauthorized transfers!`
            : `Bank has ${fmtUsd(Math.abs(diff))} extra — verify unlogged deposits.`,
      };
    }

    case 'payroll_audit': {
      const paid = num(values, 'paid');
      const hours = num(values, 'hours');
      const rate = num(values, 'rate');
      const expected = hours * rate;
      const overpay = paid - expected;
      if (Math.abs(overpay) <= 0.01) {
        return {
          primaryLabel: 'Payroll Variance',
          primaryValue: '$0',
          secondaryLine: `Expected Pay: ${fmtUsd(expected)} (${hours} hrs x ${fmtUsd(rate)})`,
          status: 'healthy',
          verdict: 'Payroll matches approved timesheet hours.',
        };
      }
      return {
        primaryLabel: overpay > 0 ? 'Payroll Overpayment' : 'Underpayment Variance',
        primaryValue: fmtUsd(overpay),
        secondaryLine: `Expected: ${fmtUsd(expected)} vs. Paid: ${fmtUsd(paid)}`,
        status: 'flag',
        verdict:
          overpay > 0
            ? `${fmtUsd(overpay)} extra paid — inspect for ghost hours or altered rates!`
            : `Paid ${fmtUsd(Math.abs(overpay))} below expected wages.`,
      };
    }

    case 'cash_skimming': {
      const deposit = num(values, 'deposit');
      const till = num(values, 'till');
      const sales = num(values, 'sales');
      const refunds = num(values, 'refunds');
      const expected = till + sales - refunds;
      const variance = deposit - expected;
      if (Math.abs(variance) <= 0.01) {
        return {
          primaryLabel: 'Register Variance',
          primaryValue: '$0',
          secondaryLine: `Expected Drawer: ${fmtUsd(expected)} = Deposit: ${fmtUsd(deposit)}`,
          status: 'healthy',
          verdict: 'Cash drawer matches bank deposit cleanly.',
        };
      }
      return {
        primaryLabel: variance < 0 ? 'Missing Cash (Skimming)' : 'Over-Deposit Variance',
        primaryValue: fmtUsd(variance),
        secondaryLine: `Expected: ${fmtUsd(expected)} vs. Deposit: ${fmtUsd(deposit)}`,
        status: 'flag',
        verdict:
          variance < 0
            ? `${fmtUsd(Math.abs(variance))} cash missing before deposit — possible skimming!`
            : `Deposit is ${fmtUsd(variance)} higher than drawer sales.`,
      };
    }

    case 'roi_scam_check': {
      const finalVal = num(values, 'finalVal');
      const initial = num(values, 'initial');
      if (initial <= 0) {
        return {
          primaryLabel: 'Return (ROI)',
          primaryValue: 'N/A',
          secondaryLine: 'Enter Initial Investment above $0',
          status: 'warning',
          verdict: 'Initial investment must be positive.',
        };
      }
      const gain = finalVal - initial;
      const roi = (gain / initial) * 100;
      if (roi >= 35) {
        return {
          primaryLabel: 'Promised ROI',
          primaryValue: `${roi.toFixed(1)}%`,
          secondaryLine: `Net gain: ${fmtUsd(gain)} on ${fmtUsd(initial)}`,
          status: 'flag',
          verdict: 'Extreme return claim — high risk of Ponzi or fake-crypto scam!',
        };
      }
      if (roi < 0) {
        return {
          primaryLabel: 'Return (ROI)',
          primaryValue: `${roi.toFixed(1)}%`,
          secondaryLine: `Net loss: ${fmtUsd(gain)} on ${fmtUsd(initial)}`,
          status: 'warning',
          verdict: 'Negative return — investment lost money.',
        };
      }
      return {
        primaryLabel: 'Return (ROI)',
        primaryValue: `${roi.toFixed(1)}%`,
        secondaryLine: `Net gain: ${fmtUsd(gain)} on ${fmtUsd(initial)}`,
        status: 'healthy',
        verdict: 'Realistic market return range.',
      };
    }

    case 'compound_interest': {
      const principal = Math.max(0, num(values, 'principal'));
      const rate = num(values, 'rate');
      const years = Math.max(0, Math.min(100, num(values, 'years')));
      const future = principal * Math.pow(1 + rate / 100, years);
      const interestEarned = future - principal;
      if (rate > 18) {
        return {
          primaryLabel: 'Future Value',
          primaryValue: fmtUsd(future),
          secondaryLine: `Interest: +${fmtUsd(interestEarned)} over ${years} yrs @ ${rate}%`,
          status: 'flag',
          verdict:
            rate >= 25
              ? 'Unrealistic return or high-APR debt trap — double-check terms!'
              : 'High APR rate — watch out on loans or credit cards.',
        };
      }
      return {
        primaryLabel: 'Future Value',
        primaryValue: fmtUsd(future),
        secondaryLine: `Interest earned: +${fmtUsd(interestEarned)} over ${years} yrs`,
        status: 'healthy',
        verdict: 'Steady compounding growth over time.',
      };
    }

    case 'credit_utilization': {
      const balance = Math.max(0, num(values, 'balance'));
      const limit = num(values, 'limit');
      if (limit <= 0) {
        return {
          primaryLabel: 'Utilization %',
          primaryValue: 'N/A',
          secondaryLine: 'Enter Credit Limit above $0',
          status: 'warning',
          verdict: 'Credit limit must be greater than $0.',
        };
      }
      const util = (balance / limit) * 100;
      if (util >= 60) {
        return {
          primaryLabel: 'Utilization %',
          primaryValue: `${util.toFixed(1)}%`,
          secondaryLine: `${fmtUsd(balance)} used of ${fmtUsd(limit)} limit`,
          status: 'flag',
          verdict: 'Danger zone (>60%) — check statements for unauthorized card theft!',
        };
      }
      if (util > 30) {
        return {
          primaryLabel: 'Utilization %',
          primaryValue: `${util.toFixed(1)}%`,
          secondaryLine: `${fmtUsd(balance)} used of ${fmtUsd(limit)} limit`,
          status: 'warning',
          verdict: 'Above 30% target — can lower credit score.',
        };
      }
      return {
        primaryLabel: 'Utilization %',
        primaryValue: `${util.toFixed(1)}%`,
        secondaryLine: `${fmtUsd(balance)} used of ${fmtUsd(limit)} limit`,
        status: 'healthy',
        verdict: 'Healthy utilization (under 30%).',
      };
    }

    default:
      return {
        primaryLabel: 'Result',
        primaryValue: '$0',
        secondaryLine: 'Select a valid equation',
        status: 'warning',
        verdict: 'Unknown calculator ID.',
      };
  }
}
