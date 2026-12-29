'use client';

import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  EXTENDED_EQUATIONS,
  evaluateExtendedEquation,
} from '@/data/curriculum/equations';
import { playUiClick } from '@/lib/gameAudio';
import type {
  EquationCheckSpec,
  ExtendedEquationCategory,
  ExtendedEquationSpec,
} from '@/types';

export interface EquationLabPanelProps {
  equationCheck?: EquationCheckSpec;
  equationSolved?: boolean;
  onLogSolved?: () => void;
  onWrongMath?: (reason: string) => void;
  showAllExtendedByDefault?: boolean;
}

const CATEGORY_LABELS: Record<'all' | ExtendedEquationCategory, string> = {
  all: `All (${EXTENDED_EQUATIONS.length})`,
  valuation_ma: 'Valuation & M&A',
  business_billing: 'Business & Billing',
  fraud_forensics: 'Fraud Forensics',
  personal_scams: 'Personal & Scams',
};

function buildInitialExtendedInputs(): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const eq of EXTENDED_EQUATIONS) {
    const vals: Record<string, string> = {};
    for (const inp of eq.inputs) {
      vals[inp.key] = String(inp.defaultValue);
    }
    out[eq.id] = vals;
  }
  return out;
}

function parseSafeNumber(raw: string): number {
  if (!raw.trim()) return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 0;
  return parsed;
}

function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return '$0';
  const abs = Math.abs(value).toLocaleString('en-US', {
    maximumFractionDigits: 2,
  });
  return value < 0 ? `-$${abs}` : `$${abs}`;
}

export function EquationLabPanel({
  equationCheck,
  equationSolved = false,
  onLogSolved,
  onWrongMath,
  showAllExtendedByDefault = false,
}: EquationLabPanelProps) {
  const [assetsRaw, setAssetsRaw] = useState('10000');
  const [liabilitiesRaw, setLiabilitiesRaw] = useState('4000');
  const [equityRaw, setEquityRaw] = useState('6000');

  const [revenueRaw, setRevenueRaw] = useState('12000');
  const [costsRaw, setCostsRaw] = useState('8500');

  const [auditAnswerRaw, setAuditAnswerRaw] = useState('');
  const [auditFeedback, setAuditFeedback] = useState<string | null>(null);

  const [extCategory, setExtCategory] = useState<'all' | ExtendedEquationCategory>('all');
  const [showAllExtended, setShowAllExtended] = useState(showAllExtendedByDefault);
  const [activeExtendedId, setActiveExtendedId] = useState<string>(
    EXTENDED_EQUATIONS[0]?.id ?? 'profit_margin',
  );
  const [extInputs, setExtInputs] = useState<Record<string, Record<string, string>>>(
    () => buildInitialExtendedInputs(),
  );

  const filteredExtended = useMemo(() => {
    if (extCategory === 'all') return EXTENDED_EQUATIONS;
    return EXTENDED_EQUATIONS.filter((eq) => eq.category === extCategory);
  }, [extCategory]);

  const activeExtendedSpec =
    filteredExtended.find((eq) => eq.id === activeExtendedId) ??
    filteredExtended[0] ??
    EXTENDED_EQUATIONS[0]!;

  const updateExtInput = (eqId: string, key: string, rawVal: string) => {
    setExtInputs((prev) => ({
      ...prev,
      [eqId]: {
        ...(prev[eqId] ?? {}),
        [key]: rawVal,
      },
    }));
  };

  const applyExtPreset = (eqId: string, values: Record<string, number>) => {
    playUiClick();
    const formatted: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      formatted[k] = String(v);
    }
    setExtInputs((prev) => ({
      ...prev,
      [eqId]: formatted,
    }));
  };

  const renderExtendedCard = (eq: ExtendedEquationSpec) => {
    const rawMap = extInputs[eq.id] ?? {};
    const numMap: Record<string, number> = {};
    for (const inp of eq.inputs) {
      numMap[inp.key] = parseSafeNumber(rawMap[inp.key] ?? String(inp.defaultValue));
    }
    const result = evaluateExtendedEquation(eq.id, numMap);

    const statusStyle =
      result.status === 'healthy'
        ? 'border-semantic-verified bg-semantic-verified/10 text-ink-charcoal'
        : result.status === 'warning'
          ? 'border-brand-primary bg-brand-coral/20 text-ink-charcoal'
          : 'border-brand-rust bg-brand-rust/10 text-brand-rust';

    return (
      <article
        key={eq.id}
        aria-label={eq.title}
        className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4 sm:p-5"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-base font-extrabold text-ink-charcoal sm:text-lg">
                {eq.title}
              </h4>
              <p className="mt-0.5 font-mono text-[11px] font-bold text-brand-rust">
                {eq.formula}
              </p>
            </div>
            <span className="rounded-md border border-ink-charcoal/20 bg-surface-cream px-2 py-0.5 font-mono text-[10px] font-bold text-ink-charcoal uppercase">
              {CATEGORY_LABELS[eq.category]}
            </span>
          </div>

          <p className="text-xs text-ink-charcoal/85">{eq.summary}</p>
        {eq.benchmarkSource ? (
          <p className="rounded-md border border-sky-700/20 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-900">
            Market Benchmark: {eq.benchmarkSource}
          </p>
        ) : null}

          {/* Preset Scenario Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {eq.presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyExtPreset(eq.id, preset.values)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  preset.tone === 'flag'
                    ? 'border-brand-rust/40 bg-brand-rust/10 text-brand-rust hover:bg-brand-rust hover:text-white'
                    : 'border-semantic-verified/40 bg-semantic-verified/10 text-semantic-verified hover:bg-semantic-verified hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Numeric Inputs */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {eq.inputs.map((inp) => (
              <label key={inp.key} className="block text-xs font-bold text-ink-charcoal">
                <span>{inp.label}</span>
                <input
                  type="number"
                  step={inp.step ?? 'any'}
                  value={rawMap[inp.key] ?? String(inp.defaultValue)}
                  onChange={(e) => updateExtInput(eq.id, inp.key, e.target.value)}
                  className="mt-1 block min-h-[38px] w-full rounded-lg border-2 border-ink-charcoal bg-white px-2.5 py-1 font-mono text-sm text-ink-charcoal"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className={`rounded-xl border-2 p-3 text-xs sm:text-sm ${statusStyle}`}>
            <div className="flex items-center justify-between gap-2 font-mono font-extrabold">
              <span>{result.primaryLabel}</span>
              <span className="text-base">{result.primaryValue}</span>
            </div>
            <p className="mt-1 font-mono text-[11px] opacity-85">{result.secondaryLine}</p>
            <p className="mt-1.5 flex items-start gap-1.5 text-xs font-bold">
              {result.status === 'healthy' ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-semantic-verified" aria-hidden="true" />
              ) : result.status === 'flag' ? (
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-rust" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              )}
              <span>{result.verdict}</span>
            </p>
          </div>

          <p className="text-[11px] font-medium text-ink-charcoal/75">
            <strong className="text-brand-rust">Forensic Tip:</strong> {eq.forensicTip}
          </p>
        </div>
      </article>
    );
  };

  const assets = parseSafeNumber(assetsRaw);
  const liabilities = parseSafeNumber(liabilitiesRaw);
  const equity = parseSafeNumber(equityRaw);
  const rightSide = liabilities + equity;
  const balanceDiff = assets - rightSide;
  const isBalanced = Math.abs(balanceDiff) < 0.01;
  const tiltDeg = isBalanced
    ? 0
    : Math.max(-7, Math.min(7, balanceDiff > 0 ? -5 : 5));

  const revenue = parseSafeNumber(revenueRaw);
  const costs = parseSafeNumber(costsRaw);
  const netProfit = revenue - costs;

  const handleLoadCaseFigures = () => {
    if (!equationCheck) return;
    playUiClick();
    const p = equationCheck.prefill;
    if (p.assets !== undefined) setAssetsRaw(String(p.assets));
    if (p.liabilities !== undefined) setLiabilitiesRaw(String(p.liabilities));
    if (p.equity !== undefined) setEquityRaw(String(p.equity));
    if (p.revenue !== undefined) setRevenueRaw(String(p.revenue));
    if (p.costs !== undefined) setCostsRaw(String(p.costs));
  };

  const handleVerifyMathAudit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!equationCheck || equationSolved) return;

    const clean = auditAnswerRaw.replace(/[$,\s]/g, '');
    const numeric = Number(clean);
    if (!clean || !Number.isFinite(numeric)) {
      setAuditFeedback('Enter your calculated dollar amount before submitting.');
      return;
    }

    const expected = equationCheck.expectedDiscrepancy;
    const matchesSigned = Math.abs(numeric - expected) <= 1;
    const matchesAbsolute = Math.abs(Math.abs(numeric) - Math.abs(expected)) <= 1;

    if (matchesSigned || matchesAbsolute) {
      setAuditFeedback('Math Audit Verified! +100 XP awarded.');
      onLogSolved?.();
      return;
    }

    const msg =
      'Not quite! Load the case figures into the calculator below and check the formula again.';
    setAuditFeedback(msg);
    onWrongMath?.(msg);
  };

  return (
    <div className="space-y-6">
      {equationCheck ? (
        <section
          aria-label="Forensic Math Audit Challenge"
          className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-brand-coral" aria-hidden="true" />
              <h3 className="font-display text-lg font-extrabold text-surface-paper">
                Forensic Math Audit Challenge (+100 XP)
              </h3>
            </div>
            {equationSolved ? (
              <span className="animate-stamp-in inline-flex items-center gap-1.5 rounded-lg bg-semantic-verified px-3 py-1 font-mono text-xs font-extrabold text-white">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Math Audit Verified (+100 XP)</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleLoadCaseFigures}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-surface-cream/25 bg-surface-slate px-3.5 py-1.5 text-xs font-bold text-brand-coral hover:border-brand-coral hover:text-surface-paper"
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load Case Figures into Calculator</span>
              </button>
            )}
          </div>

          <p className="mt-3 border-l-2 border-brand-primary pl-3 text-sm font-medium text-surface-cream">
            {equationCheck.prompt}
          </p>

          {!equationSolved && onLogSolved ? (
            <form
              onSubmit={handleVerifyMathAudit}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <label className="block flex-1 text-xs font-bold text-brand-coral">
                <span>Your Calculated Result / Discrepancy ($)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={auditAnswerRaw}
                  onChange={(e) => {
                    setAuditAnswerRaw(e.target.value);
                    if (auditFeedback) setAuditFeedback(null);
                  }}
                  placeholder="e.g. 641 or -1500"
                  className="mt-1 block min-h-[44px] w-full rounded-xl border border-surface-cream/25 bg-surface-slate px-3 py-2 font-mono text-sm font-bold text-white placeholder:text-surface-cream/45"
                />
              </label>
              <button
                type="submit"
                className="arcade-press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-brand-rust"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Submit Math Audit (+100 XP)</span>
              </button>
            </form>
          ) : null}

          {auditFeedback ? (
            <p
              role="status"
              className={`mt-3 rounded-xl border px-3 py-2 text-xs font-bold ${
                equationSolved
                  ? 'border-semantic-verified bg-semantic-verified/20 text-emerald-300'
                  : 'border-brand-rust bg-brand-rust/25 text-brand-coral'
              }`}
            >
              {auditFeedback}
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Accounting Equation + Visual Scale */}
        <section
          aria-label="Accounting Equation Calculator"
          className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-brand-rust" aria-hidden="true" />
              <h3 className="font-display text-lg font-extrabold text-ink-charcoal">
                Assets = Liabilities + Equity
              </h3>
            </div>
            <Scale
              className={`h-5 w-5 transition-transform duration-300 ${
                isBalanced ? 'text-semantic-verified' : 'text-brand-rust'
              }`}
              style={{ transform: `rotate(${tiltDeg}deg)` }}
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-xs text-ink-charcoal/80">
            Check Balance Sheet numbers for missing debt or fake assets.
          </p>

          {/* Visual Balance Scale Beam */}
          <div className="mt-3 rounded-xl border border-ink-charcoal/20 bg-surface-cream p-3">
            <div className="flex items-center justify-between font-mono text-[10px] font-extrabold text-ink-charcoal/70 uppercase">
              <span>LEFT: ASSETS</span>
              <span>{isBalanced ? 'LEVEL' : 'TILTED'}</span>
              <span>RIGHT: L + E</span>
            </div>
            <div className="relative mt-2 flex h-3 items-center justify-center">
              <div
                className={`h-2 w-full rounded-full transition-transform duration-300 ${
                  isBalanced ? 'bg-semantic-verified' : 'bg-brand-rust'
                }`}
                style={{ transform: `rotate(${tiltDeg}deg)` }}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs font-bold text-ink-charcoal">
              <span>Assets ($)</span>
              <input
                type="number"
                value={assetsRaw}
                onChange={(e) => setAssetsRaw(e.target.value)}
                className="mt-1 block min-h-[40px] w-full rounded-lg border-2 border-ink-charcoal bg-white px-2.5 py-1.5 font-mono text-sm text-ink-charcoal"
              />
            </label>
            <label className="block text-xs font-bold text-ink-charcoal">
              <span>Liabilities ($)</span>
              <input
                type="number"
                value={liabilitiesRaw}
                onChange={(e) => setLiabilitiesRaw(e.target.value)}
                className="mt-1 block min-h-[40px] w-full rounded-lg border-2 border-ink-charcoal bg-white px-2.5 py-1.5 font-mono text-sm text-ink-charcoal"
              />
            </label>
            <label className="block text-xs font-bold text-ink-charcoal">
              <span>Equity ($)</span>
              <input
                type="number"
                value={equityRaw}
                onChange={(e) => setEquityRaw(e.target.value)}
                className="mt-1 block min-h-[40px] w-full rounded-lg border-2 border-ink-charcoal bg-white px-2.5 py-1.5 font-mono text-sm text-ink-charcoal"
              />
            </label>
          </div>

          <div
            className={`mt-4 rounded-xl border-2 p-3.5 text-sm ${
              isBalanced
                ? 'border-semantic-verified bg-semantic-verified/10 text-ink-charcoal'
                : 'border-brand-rust bg-brand-rust/10 text-brand-rust'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold">
              <span>Assets: {formatMoney(assets)}</span>
              <span>Liab + Equity: {formatMoney(rightSide)}</span>
            </div>
            <p className="mt-2 flex items-center gap-2 font-bold">
              {isBalanced ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-semantic-verified" aria-hidden="true" />
                  <span>Balanced: Assets = Liabilities + Equity</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Imbalance / Discrepancy detected: {formatMoney(Math.abs(balanceDiff))}
                  </span>
                </>
              )}
            </p>
          </div>
        </section>

        {/* Profit Equation */}
        <section
          aria-label="Profit Equation Calculator"
          className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
        >
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-brand-rust" aria-hidden="true" />
            <h3 className="font-display text-lg font-extrabold text-ink-charcoal">
              Profit = Total Revenue - Total Costs / Expenses
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-charcoal/80">
            Verify operating profit and spot hidden costs.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-ink-charcoal">
              <span>Total Revenue ($)</span>
              <input
                type="number"
                value={revenueRaw}
                onChange={(e) => setRevenueRaw(e.target.value)}
                className="mt-1 block min-h-[40px] w-full rounded-lg border-2 border-ink-charcoal bg-white px-2.5 py-1.5 font-mono text-sm text-ink-charcoal"
              />
            </label>
            <label className="block text-xs font-bold text-ink-charcoal">
              <span>Total Costs / Expenses ($)</span>
              <input
                type="number"
                value={costsRaw}
                onChange={(e) => setCostsRaw(e.target.value)}
                className="mt-1 block min-h-[40px] w-full rounded-lg border-2 border-ink-charcoal bg-white px-2.5 py-1.5 font-mono text-sm text-ink-charcoal"
              />
            </label>
          </div>

          <div
            className={`mt-4 rounded-xl border-2 p-3.5 text-sm ${
              netProfit >= 0
                ? 'border-semantic-verified bg-semantic-verified/10 text-ink-charcoal'
                : 'border-brand-rust bg-brand-rust/10 text-brand-rust'
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold">
              <span>Revenue: {formatMoney(revenue)}</span>
              <span>Costs: {formatMoney(costs)}</span>
            </div>
            <p className="mt-2 font-bold">
              {netProfit >= 0
                ? `Net Profit: ${formatMoney(netProfit)}`
                : `Net Loss: ${formatMoney(netProfit)}`}
            </p>
          </div>
        </section>
      </div>

      {/* Extended Forensic & Personal Finance Calculators (8 More Equations) */}
      <section
        aria-label="Extended Financial and Forensic Calculators"
        className="space-y-4 rounded-2xl border-2 border-ink-charcoal bg-[#FAF0DC] p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 border-b border-ink-charcoal/15 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-extrabold text-ink-charcoal sm:text-xl">
              M&amp;A Valuation, Forensic &amp; Finance Calculators ({EXTENDED_EQUATIONS.length} More)
            </h3>
            <p className="text-xs text-ink-charcoal/80">
              Test M&amp;A multiples (including Hamilton Partners&rsquo; 2.4x HealthTech benchmark), invoices, cash skimming, and Ponzi ROI.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playUiClick();
              setShowAllExtended((prev) => !prev);
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border-2 border-ink-charcoal bg-white px-3.5 py-2 text-xs font-extrabold text-ink-charcoal hover:bg-surface-cream"
          >
            {showAllExtended
              ? 'Switch to Single View'
              : `Show All ${EXTENDED_EQUATIONS.length} Calculators`}
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', `All (${EXTENDED_EQUATIONS.length})`],
              ['valuation_ma', 'Valuation & M&A'],
              ['business_billing', 'Business & Billing'],
              ['fraud_forensics', 'Fraud Forensics'],
              ['personal_scams', 'Personal & Scams'],
            ] as const
          ).map(([catKey, label]) => (
            <button
              key={catKey}
              type="button"
              onClick={() => {
                playUiClick();
                setExtCategory(catKey);
              }}
              className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-bold transition-colors ${
                extCategory === catKey
                  ? 'border-ink-charcoal bg-ink-charcoal text-surface-paper'
                  : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {showAllExtended ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredExtended.map((eq) => renderExtendedCard(eq))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {filteredExtended.map((eq) => {
                const selected = eq.id === activeExtendedSpec.id;
                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => {
                      playUiClick();
                      setActiveExtendedId(eq.id);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      selected
                        ? 'border-brand-primary bg-brand-primary text-white'
                        : 'border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-brand-primary'
                    }`}
                  >
                    {eq.title}
                  </button>
                );
              })}
            </div>
            {renderExtendedCard(activeExtendedSpec)}
          </div>
        )}
      </section>
    </div>
  );
}
