'use client';

import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Flag,
  Landmark,
  Mail,
  MessageSquare,
  PhoneCall,
  Receipt as ReceiptIcon,
  Search,
  ShieldAlert,
  Smartphone,
  Truck,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { DOC_TYPE_LABELS } from '@/data/cases';
import type { AnyEvidenceDocument, RedFlag } from '@/types';

export interface EvidenceDocumentRendererProps {
  doc: AnyEvidenceDocument;
  foundRedFlagIds: string[];
  onSpotRedFlag: (flagId: string) => void;
  onRecordWrongClick: (reason: string) => void;
  compact?: boolean;
}

function currency(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function EvidenceDocumentRenderer({
  doc,
  foundRedFlagIds,
  onSpotRedFlag,
  onRecordWrongClick,
  compact = false,
}: EvidenceDocumentRendererProps) {
  const [checkedCleanKeys, setCheckedCleanKeys] = useState<string[]>([]);
  const flagMap = new Map<string, RedFlag>(doc.redFlags.map((f) => [f.id, f]));

  const handleInspectTarget = (
    itemKey: string,
    flagId: string | undefined,
    label: string,
  ) => {
    if (flagId) {
      onSpotRedFlag(flagId);
      return;
    }
    if (!checkedCleanKeys.includes(itemKey)) {
      setCheckedCleanKeys((prev) => [...prev, itemKey]);
    }
    onRecordWrongClick(
      `Entry "${label}" checks out cleanly. Keep hunting for inconsistencies.`,
    );
  };

  const renderClueBadge = (itemKey: string, flagId: string | undefined) => {
    if (flagId) {
      const flag = flagMap.get(flagId);
      const spotted = foundRedFlagIds.includes(flagId);
      if (!spotted) return null;
      return (
        <div className="animate-pop-in mt-1.5 rounded-lg border-2 border-semantic-verified bg-semantic-verified/15 px-3 py-2 text-xs text-ink-charcoal shadow-[2px_2px_0_#2E6F40]">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1 font-mono font-extrabold text-semantic-verified uppercase">
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CLUE PINNED (+{flag?.points ?? 25} XP)</span>
            </p>
            <span className="rotate-[-2deg] rounded border border-semantic-verified bg-semantic-verified px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white uppercase">
              LOGGED
            </span>
          </div>
          {flag ? (
            <p className="mt-1 leading-snug">
              <strong>{flag.label}:</strong> {flag.explanation}
            </p>
          ) : null}
        </div>
      );
    }

    if (checkedCleanKeys.includes(itemKey)) {
      return (
        <span className="animate-pop-in mt-1 inline-flex items-center gap-1 rounded-md border border-ink-charcoal/25 bg-surface-cream px-2 py-0.5 font-mono text-[10px] font-bold text-ink-charcoal/75 uppercase">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          <span>Verified Normal</span>
        </span>
      );
    }
    return null;
  };

  const renderInspectTrigger = (
    itemKey: string,
    flagId: string | undefined,
    label: string,
    children: React.ReactNode,
    extraClassName = '',
  ) => {
    const isFlagSpotted = Boolean(flagId && foundRedFlagIds.includes(flagId));
    const isCleanChecked = !flagId && checkedCleanKeys.includes(itemKey);

    if (compact && !flagId) {
      return <div className={extraClassName}>{children}</div>;
    }

    return (
      <div className={extraClassName}>
        <button
          type="button"
          disabled={isFlagSpotted}
          aria-label={
            flagId
              ? `Inspect clue: ${label}`
              : `Verify clean entry: ${label}`
          }
          onClick={() => handleInspectTarget(itemKey, flagId, label)}
          className={`group flex w-full items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-all ${
            isFlagSpotted
              ? 'bg-semantic-verified/12 ring-2 ring-semantic-verified'
              : isCleanChecked
                ? 'bg-surface-cream/70 opacity-85'
                : 'cursor-pointer hover:bg-brand-coral/20 hover:ring-2 hover:ring-brand-primary/70'
          }`}
        >
          <div className="min-w-0 flex-1">{children}</div>
          <span
            className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase transition-colors ${
              isFlagSpotted
                ? 'bg-semantic-verified text-white'
                : 'border border-ink-charcoal/30 bg-white text-ink-charcoal/75 group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white'
            }`}
          >
            <Search className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isFlagSpotted ? 'Pinned' : 'Scan'}
            </span>
          </span>
        </button>
        {renderClueBadge(itemKey, flagId)}
      </div>
    );
  };

  const renderDocBody = () => {
    switch (doc.docType) {
      case 'bank_statement': {
        const p = doc.payload;
        return (
          <div className="overflow-hidden rounded-xl border-2 border-ink-charcoal bg-[#FFFEFA]">
            {/* Bank Crest Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink-charcoal bg-ink-charcoal px-4 py-3 text-surface-cream">
              <div className="flex items-center gap-2">
                <Landmark className="h-5 w-5 text-brand-coral" aria-hidden="true" />
                <div>
                  <p className="font-display text-sm font-extrabold tracking-wide uppercase">
                    {p.bankName}
                  </p>
                  <p className="text-[11px] text-surface-cream/75">
                    Official Monthly Statement &bull; {p.periodStart} to {p.periodEnd}
                  </p>
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <p>ACCT: {p.accountNumberMasked}</p>
                <p className="text-brand-coral">RTN: {p.routingNumber}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-b border-ink-charcoal/20 bg-surface-cream/70 px-4 py-2.5 text-xs sm:grid-cols-3">
              <p>
                <strong>Account Holder:</strong> {p.accountHolder}
              </p>
              <p>
                <strong>Opening Balance:</strong>{' '}
                <span className="font-mono font-bold">
                  {currency(p.openingBalance)}
                </span>
              </p>
              <p>
                <strong>Closing Balance:</strong>{' '}
                <span className="font-mono font-bold">
                  {currency(p.closingBalance)}
                </span>
              </p>
            </div>

            <div className="overflow-x-auto p-3">
              <table className="w-full min-w-[500px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-ink-charcoal text-[11px] font-bold tracking-wider text-brand-rust uppercase">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Ledger Description (Click to Inspect)</th>
                    <th className="py-2 pr-3 text-right">Amount</th>
                    <th className="py-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {p.entries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-ink-charcoal/15 align-top"
                    >
                      <td className="py-2.5 pr-3 font-mono text-xs whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="py-1.5 pr-3">
                        {renderInspectTrigger(
                          entry.id,
                          entry.flagId,
                          entry.description,
                          <span className="font-medium text-ink-charcoal">
                            {entry.description}
                          </span>,
                        )}
                      </td>
                      <td
                        className={`py-2.5 pr-3 text-right font-mono font-bold whitespace-nowrap ${
                          entry.type === 'debit'
                            ? 'text-brand-rust'
                            : 'text-semantic-verified'
                        }`}
                      >
                        {entry.type === 'debit' ? '-' : '+'}
                        {currency(entry.amount)}
                      </td>
                      <td className="py-2.5 text-right font-mono whitespace-nowrap">
                        {currency(entry.balanceAfter)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'transaction_history': {
        const p = doc.payload;
        return (
          <div className="overflow-hidden rounded-xl border-2 border-ink-charcoal bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal bg-surface-slate px-4 py-2.5 text-xs text-surface-cream">
              <span>
                <strong>Ledger:</strong> {p.ledgerName}
              </span>
              <span className="font-mono text-brand-coral">
                ID: {p.accountId} ({p.currency})
              </span>
            </div>
            <div className="overflow-x-auto p-3">
              <table className="w-full min-w-[500px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-ink-charcoal text-[11px] font-bold text-brand-rust uppercase">
                    <th className="py-2 pr-3">Timestamp</th>
                    <th className="py-2 pr-3">Merchant / Party</th>
                    <th className="py-2 pr-3">Channel</th>
                    <th className="py-2 pr-3 text-right">Amount</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {p.rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-ink-charcoal/15 align-top"
                    >
                      <td className="py-2.5 pr-3 font-mono text-xs whitespace-nowrap">
                        {row.timestamp}
                      </td>
                      <td className="py-1.5 pr-3">
                        {renderInspectTrigger(
                          row.id,
                          row.flagId,
                          row.merchantOrParty,
                          <span className="break-words font-semibold">
                            {row.merchantOrParty}{' '}
                            <span className="font-mono text-[11px] text-ink-charcoal/60">
                              ({row.referenceCode})
                            </span>
                          </span>,
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="rounded bg-surface-cream px-2 py-0.5 font-mono text-[11px] font-bold">
                          {row.channel}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono font-bold">
                        {currency(row.amount)}
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            row.status === 'Flagged'
                              ? 'bg-brand-rust/15 text-brand-rust'
                              : 'bg-surface-cream text-ink-charcoal'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'invoice': {
        const p = doc.payload;
        const routingFlag = doc.redFlags.find(
          (f) => f.fieldRef === 'bankRoutingNumber' || f.fieldRef === 'bankAccountMasked',
        );
        return (
          <div className="rounded-xl border-2 border-ink-charcoal bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink-charcoal pb-3">
              <div>
                <p className="font-display text-2xl font-extrabold tracking-tight text-ink-charcoal">
                  INVOICE
                </p>
                <p className="text-xs font-bold text-brand-rust">
                  {p.vendorName} ({p.vendorId})
                </p>
              </div>
              <div className="rounded-lg border border-ink-charcoal bg-surface-cream px-3 py-1.5 text-right font-mono text-xs">
                <p className="font-bold">#{p.invoiceNumber}</p>
                <p>Issued: {p.issueDate}</p>
                <p className="text-brand-rust">Due: {p.dueDate}</p>
              </div>
            </div>

            <div className="my-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-surface-cream/60 p-3 text-xs">
                <p className="font-bold text-brand-rust uppercase">Bill To</p>
                <p className="mt-1 font-semibold">{p.billTo}</p>
                <p className="mt-0.5 text-ink-charcoal/80">Terms: {p.paymentTerms}</p>
              </div>

              {renderInspectTrigger(
                `${doc.id}-routing`,
                routingFlag?.id,
                `Wire Routing ${p.bankRoutingNumber}`,
                <div className="text-xs">
                  <p className="font-bold text-brand-rust uppercase">
                    Remit Wire / ACH To
                  </p>
                  <p className="mt-1 font-mono font-bold">
                    Routing: {p.bankRoutingNumber}
                  </p>
                  <p className="font-mono">Account: {p.bankAccountMasked}</p>
                </div>,
                'rounded-lg border-2 border-dashed border-ink-charcoal/40 bg-surface-cream/40 p-1.5',
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-ink-charcoal text-[11px] font-bold text-brand-rust uppercase">
                    <th className="py-2 pr-3">Line Item</th>
                    <th className="py-2 pr-3 text-right">Qty</th>
                    <th className="py-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {p.lineItems.map((item, idx) => (
                    <tr
                      key={`${item.description}-${idx}`}
                      className="border-b border-ink-charcoal/15 align-top"
                    >
                      <td className="py-1.5 pr-3">
                        {renderInspectTrigger(
                          `${doc.id}-li-${idx}`,
                          item.flagId,
                          item.description,
                          <span className="font-medium">{item.description}</span>,
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono">
                        {item.qty}
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold">
                        {currency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex justify-end border-t-2 border-ink-charcoal pt-2.5 font-mono text-base font-extrabold text-ink-charcoal">
              TOTAL DUE: {currency(p.totalAmount)}
            </div>
          </div>
        );
      }

      case 'purchase_order': {
        const p = doc.payload;
        const poFlag = doc.redFlags[0];
        return (
          <div className="rounded-xl border-2 border-ink-charcoal bg-[#FFFBF2] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal pb-3">
              <div>
                <p className="font-display text-lg font-extrabold uppercase">
                  Purchase Order #{p.poNumber}
                </p>
                <p className="text-xs text-ink-charcoal/80">
                  Dept: {p.department} &bull; Vendor: {p.vendorName}
                </p>
              </div>
              <span className="rotate-[-3deg] rounded border-2 border-semantic-verified px-2.5 py-0.5 font-mono text-xs font-extrabold text-semantic-verified uppercase">
                Authorized PO
              </span>
            </div>

            <div className="my-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <p><strong>Requested By:</strong> {p.requestedBy}</p>
              <p><strong>Approved By:</strong> {p.approvedBy}</p>
            </div>

            <div className="space-y-1.5">
              {p.items.map((item) => (
                <div
                  key={item.sku}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink-charcoal/20 bg-white px-3 py-2 text-xs"
                >
                  <span>
                    <strong className="font-mono">{item.sku}</strong>: {item.description} (x
                    {item.qty} @ {currency(item.unitPrice)})
                  </span>
                  <span className="font-mono font-bold">{currency(item.total)}</span>
                </div>
              ))}
            </div>

            <div className="mt-3">
              {renderInspectTrigger(
                `${doc.id}-auth`,
                poFlag?.id,
                `PO Total ${currency(p.totalAuthorized)} (${p.approvedBy})`,
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Total Authorized Amount ({p.approvedBy})</span>
                  <span className="font-mono text-sm">{currency(p.totalAuthorized)}</span>
                </div>,
              )}
            </div>
          </div>
        );
      }

      case 'receipt': {
        const p = doc.payload;
        return (
          <div className="mx-auto max-w-md rounded-xl border-2 border-dashed border-ink-charcoal bg-[#FFFDF8] p-4 font-mono text-xs shadow-sm">
            <div className="border-b border-dashed border-ink-charcoal/50 pb-3 text-center">
              <ReceiptIcon className="mx-auto h-5 w-5 text-brand-rust" aria-hidden="true" />
              <p className="mt-1 text-sm font-extrabold uppercase">{p.merchantName}</p>
              <p className="break-all text-[11px] text-ink-charcoal/75">
                {p.merchantDomainOrAddress}
              </p>
              <p className="mt-1 text-[11px]">
                #{p.receiptNumber} &bull; {p.timestamp}
              </p>
            </div>

            <div className="my-3 space-y-2">
              {p.items.map((item, idx) => (
                <div key={`${item.name}-${idx}`}>
                  {renderInspectTrigger(
                    `${doc.id}-rcpt-${idx}`,
                    item.flagId,
                    item.name,
                    <div className="flex items-center justify-between gap-2">
                      <span>{item.name}</span>
                      <span className="font-bold">{currency(item.price)}</span>
                    </div>,
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-dashed border-ink-charcoal/50 pt-2.5 text-sm font-extrabold">
              <span>TOTAL ({p.paymentMethod} *{p.last4})</span>
              <span>{currency(p.totalPaid)}</span>
            </div>
            <p className="mt-1 text-center text-[10px] text-ink-charcoal/70">
              AUTH CODE: {p.authorizationCode}
            </p>
          </div>
        );
      }

      case 'expense_report': {
        const p = doc.payload;
        return (
          <div className="overflow-hidden rounded-xl border-2 border-ink-charcoal bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal bg-surface-cream px-4 py-2.5 text-xs">
              <span>
                <strong>Report #{p.reportId}</strong> &bull; {p.employeeName} ({p.employeeId})
              </span>
              <span className="font-mono font-bold text-brand-rust">
                Claimed: {currency(p.totalClaimed)}
              </span>
            </div>
            <div className="overflow-x-auto p-3">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-ink-charcoal text-[11px] font-bold text-brand-rust uppercase">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Claimed Item</th>
                    <th className="py-2 pr-3">Receipt</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {p.lineItems.map((item, idx) => (
                    <tr key={`${item.description}-${idx}`} className="border-b border-ink-charcoal/15 align-top">
                      <td className="py-2.5 pr-3 font-mono text-xs">{item.date}</td>
                      <td className="py-1.5 pr-3">
                        {renderInspectTrigger(
                          `${doc.id}-exp-${idx}`,
                          item.flagId,
                          item.description,
                          <div>
                            <p className="font-semibold">{item.description}</p>
                            <p className="text-[11px] text-ink-charcoal/70">
                              {item.category} &bull; {item.businessPurpose}
                            </p>
                          </div>,
                        )}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs">
                        {item.receiptId ?? 'Missing'}
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold">
                        {currency(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'payroll_record': {
        const p = doc.payload;
        return (
          <div className="overflow-hidden rounded-xl border-2 border-ink-charcoal bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal bg-ink-charcoal px-4 py-2.5 text-xs text-surface-cream">
              <span>
                <strong>Payroll Batch {p.batchId}</strong> ({p.payPeriodStart} – {p.payPeriodEnd})
              </span>
              <span className="text-brand-coral">Approved: {p.approvedBy}</span>
            </div>
            <div className="overflow-x-auto p-3">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-ink-charcoal text-[11px] font-bold text-brand-rust uppercase">
                    <th className="py-2 pr-3">Employee</th>
                    <th className="py-2 pr-3 text-right">Hours</th>
                    <th className="py-2 pr-3 text-right">Gross Pay</th>
                    <th className="py-2 text-right">Direct Deposit</th>
                  </tr>
                </thead>
                <tbody>
                  {p.entries.map((entry) => (
                    <tr key={entry.employeeId} className="border-b border-ink-charcoal/15 align-top">
                      <td className="py-1.5 pr-3">
                        {renderInspectTrigger(
                          entry.employeeId,
                          entry.flagId,
                          entry.employeeName,
                          <div>
                            <p className="font-semibold">
                              {entry.employeeName} ({entry.employeeId})
                            </p>
                            <p className="text-[11px] text-ink-charcoal/70">
                              {entry.role} &bull; {entry.status}
                            </p>
                          </div>,
                        )}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono">{entry.hoursLogged}</td>
                      <td className="py-2.5 pr-3 text-right font-mono font-bold">
                        {currency(entry.grossPay)}
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold">
                        {entry.directDepositMasked}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      case 'employee_record': {
        const p = doc.payload;
        const empFlag = doc.redFlags[0];
        return (
          <div className="rounded-xl border-2 border-ink-charcoal bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-surface-cream pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-charcoal text-brand-coral">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold">{p.fullName}</p>
                  <p className="text-xs text-ink-charcoal/80">
                    {p.employeeId} &bull; {p.title} ({p.department})
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  p.employmentStatus === 'Terminated'
                    ? 'bg-brand-rust text-white'
                    : 'bg-semantic-verified/15 text-semantic-verified'
                }`}
              >
                {p.employmentStatus}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <p><strong>Work Email:</strong> <span className="break-all font-mono">{p.workEmail}</span></p>
              <p><strong>Direct Deposit Last 4:</strong> <span className="font-mono font-bold">****-{p.bankAccountLast4}</span></p>
              <p><strong>Manager:</strong> {p.managerName}</p>
              <p><strong>Clearance:</strong> {p.clearanceLevel}</p>
            </div>
            {empFlag ? (
              <div className="mt-3">
                {renderInspectTrigger(
                  `${doc.id}-status`,
                  empFlag.id,
                  `Employment Status: ${p.employmentStatus}`,
                  <span className="text-xs font-bold text-brand-rust">
                    HR Employment Record Status: {p.employmentStatus} (Hired {p.hireDate})
                  </span>,
                )}
              </div>
            ) : null}
          </div>
        );
      }

      case 'vendor_record': {
        const p = doc.payload;
        const vendorFlag = doc.redFlags[0];
        return (
          <div className="rounded-xl border-2 border-ink-charcoal bg-[#FFFDF8] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal pb-2.5">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-brand-rust" aria-hidden="true" />
                <div>
                  <p className="font-display text-lg font-extrabold">{p.legalName}</p>
                  <p className="font-mono text-xs text-ink-charcoal/75">
                    Vendor Master ID: {p.vendorId} &bull; Tax ID: {p.taxIdMasked}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-cream px-2.5 py-1 text-xs font-bold">
                <BadgeCheck className="h-3.5 w-3.5 text-brand-rust" aria-hidden="true" />
                <span>Verified: {p.verifiedBy}</span>
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <p><strong>Contact:</strong> {p.contactName} (<span className="break-all">{p.contactEmail}</span>)</p>
              <p><strong>Phone:</strong> {p.phoneFictional}</p>
              <p><strong>Address:</strong> {p.addressFictional}</p>
              <p><strong>Onboarded:</strong> {p.onboardedDate}</p>
            </div>

            <div className="mt-3">
              {renderInspectTrigger(
                `${doc.id}-master-bank`,
                vendorFlag?.id,
                `Vendor Master Banking ${p.bankRoutingNumber} / ${p.bankAccountMasked}`,
                <div className="rounded-lg bg-surface-cream p-2.5 text-xs">
                  <p className="font-bold text-brand-rust">
                    Master Bank Routing: <span className="font-mono">{p.bankRoutingNumber}</span> &bull; Account:{' '}
                    <span className="font-mono">{p.bankAccountMasked}</span>
                  </p>
                  {p.riskNotes ? <p className="mt-1">Note: {p.riskNotes}</p> : null}
                </div>,
              )}
            </div>
          </div>
        );
      }

      case 'delivery_record': {
        const p = doc.payload;
        return (
          <div className="rounded-xl border-2 border-ink-charcoal bg-[#FAF7EE] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal pb-2.5">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-brand-rust" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-extrabold uppercase">
                    Receiving Slip #{p.deliveryId} (PO: {p.poNumber})
                  </p>
                  <p className="text-xs text-ink-charcoal/80">
                    Carrier: {p.carrier} &bull; {p.warehouseLocation}
                  </p>
                </div>
              </div>
              <span className="rotate-[-2deg] rounded border-2 border-ink-charcoal px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase">
                Signed: {p.receivedBy}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {p.itemsDelivered.map((item, idx) => (
                <div
                  key={`${item.description}-${idx}`}
                  className="rounded-lg border border-ink-charcoal/25 bg-white p-3 text-xs sm:text-sm"
                >
                  <p className="font-bold">{item.description}</p>
                  <p className="mt-1 font-mono text-xs">
                    Ordered: <strong>{item.qtyOrdered}</strong> | Physically Received:{' '}
                    <strong className="text-brand-rust">{item.qtyReceived}</strong> ({' '}
                    <span className="font-sans">{item.conditionNote}</span>)
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'financial_statement': {
        const p = doc.payload;
        return (
          <div className="overflow-hidden rounded-xl border-2 border-ink-charcoal bg-[#F7FBF7]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-charcoal bg-ink-charcoal px-4 py-2.5 text-xs text-surface-cream">
              <span className="inline-flex items-center gap-2 font-display text-sm font-extrabold">
                <FileSpreadsheet className="h-4 w-4 text-brand-coral" aria-hidden="true" />
                <span>{p.statementType}: {p.entityName}</span>
              </span>
              <span className="font-mono text-brand-coral">{p.periodLabel}</span>
            </div>
            <div className="space-y-2 p-3 sm:p-4">
              {p.lineItems.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="rounded-lg border border-ink-charcoal/20 bg-white p-1.5"
                >
                  {renderInspectTrigger(
                    `${doc.id}-fs-${idx}`,
                    item.flagId,
                    item.label,
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <div>
                        <span className="mr-2 rounded bg-surface-cream px-2 py-0.5 text-[10px] font-bold text-brand-rust uppercase">
                          {item.category}
                        </span>
                        <strong>{item.label}</strong>
                        {item.note ? (
                          <p className="mt-0.5 text-[11px] text-ink-charcoal/70">{item.note}</p>
                        ) : null}
                      </div>
                      <span className="font-mono font-extrabold">{currency(item.amount)}</span>
                    </div>,
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'communication': {
        const p = doc.payload;
        const senderFlag = doc.redFlags.find((f) => f.fieldRef === 'fromAddressOrNumber');

        if (p.channel === 'SMS') {
          return (
            <div className="mx-auto max-w-md overflow-hidden rounded-3xl border-4 border-ink-charcoal bg-ink-charcoal p-3 text-surface-cream shadow-[5px_5px_0_#282D2C]">
              <div className="flex items-center justify-between px-2 pb-2 text-[11px] text-surface-cream/80">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Smartphone className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
                  <span>Messages</span>
                </span>
                <span className="font-mono">5G &bull; 94%</span>
              </div>
              <div className="rounded-2xl bg-surface-paper p-3.5 text-ink-charcoal">
                <div className="border-b border-ink-charcoal/15 pb-2 text-center">
                  <p className="font-display text-sm font-extrabold">{p.fromDisplay}</p>
                  <p className="font-mono text-[11px] text-ink-charcoal/70">
                    {p.fromAddressOrNumber} &bull; {p.timestamp}
                  </p>
                </div>
                <div className="mt-3 space-y-2">
                  {p.bodySegments.map((seg, idx) =>
                    renderInspectTrigger(
                      `${doc.id}-sms-${idx}`,
                      seg.redFlagId,
                      seg.text.slice(0, 32),
                      <div className="rounded-2xl rounded-tl-sm bg-surface-cream px-3 py-2 text-xs leading-relaxed sm:text-sm">
                        {seg.text}
                      </div>,
                    ),
                  )}
                  {p.links?.map((lnk, idx) =>
                    renderInspectTrigger(
                      `${doc.id}-smslnk-${idx}`,
                      lnk.redFlagId,
                      lnk.actualHref,
                      <div className="rounded-xl border border-ink-charcoal/25 bg-white p-2 text-xs">
                        <p className="font-bold text-brand-rust underline">{lnk.displayText}</p>
                        <p className="break-all font-mono text-[11px] text-ink-charcoal/80">
                          {lnk.actualHref}
                        </p>
                      </div>,
                    ),
                  )}
                </div>
              </div>
            </div>
          );
        }

        if (p.channel === 'Voice Transcript') {
          return (
            <div className="overflow-hidden rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal text-surface-cream">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-slate px-4 py-3">
                <div className="flex items-center gap-2">
                  <PhoneCall className="h-4 w-4 text-brand-coral" aria-hidden="true" />
                  <span className="font-display text-sm font-extrabold">
                    Audio Forensics Transcript &bull; {p.fromDisplay}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-rust px-2.5 py-0.5 font-mono text-[11px] font-bold">
                  <Volume2 className="h-3 w-3" aria-hidden="true" />
                  <span>{p.timestamp}</span>
                </span>
              </div>
              <div className="flex items-center gap-1 bg-surface-slate/70 px-4 py-2">
                {Array.from({ length: 24 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-brand-coral"
                    style={{ height: `${8 + ((i * 7) % 18)}px` }}
                    aria-hidden="true"
                  />
                ))}
                <span className="ml-auto font-mono text-[11px] text-surface-cream/80">
                  Caller: {p.fromAddressOrNumber}
                </span>
              </div>
              <div className="space-y-2 bg-surface-paper p-4 text-ink-charcoal">
                {p.bodySegments.map((seg, idx) =>
                  renderInspectTrigger(
                    `${doc.id}-voice-${idx}`,
                    seg.redFlagId,
                    seg.text.slice(0, 32),
                    <p className="text-sm leading-relaxed">&ldquo;{seg.text}&rdquo;</p>,
                  ),
                )}
              </div>
            </div>
          );
        }

        if (p.channel === 'Chat') {
          return (
            <div className="overflow-hidden rounded-2xl border-2 border-ink-charcoal bg-[#23272A] text-surface-cream">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-brand-coral">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>{p.toAddressOrNumber}</span>
                </span>
                <span className="text-surface-cream/70">{p.timestamp}</span>
              </div>
              <div className="space-y-2 bg-surface-paper p-4 text-ink-charcoal">
                <p className="text-xs font-bold text-brand-rust">
                  {p.fromDisplay} (<span className="font-mono">{p.fromAddressOrNumber}</span>)
                </p>
                {p.bodySegments.map((seg, idx) =>
                  renderInspectTrigger(
                    `${doc.id}-chat-${idx}`,
                    seg.redFlagId,
                    seg.text.slice(0, 32),
                    <p className="rounded-xl border border-ink-charcoal/20 bg-white px-3 py-2 text-sm">
                      {seg.text}
                    </p>,
                  ),
                )}
              </div>
            </div>
          );
        }

        // Default realistic Email / Portal Alert client frame
        return (
          <div className="overflow-hidden rounded-xl border-2 border-ink-charcoal bg-white">
            <div className="flex items-center justify-between border-b-2 border-ink-charcoal bg-ink-charcoal px-4 py-2 text-xs text-surface-cream">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-rust" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-coral" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-semantic-verified" aria-hidden="true" />
                <Mail className="ml-2 h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
                <span className="font-bold">{p.channel} Viewer</span>
              </div>
              <span className="font-mono text-[11px] text-surface-cream/80">{p.timestamp}</span>
            </div>

            <div className="space-y-1.5 border-b border-ink-charcoal/20 bg-surface-cream/60 p-3 text-xs sm:text-sm">
              {renderInspectTrigger(
                `${doc.id}-sender`,
                senderFlag?.id,
                `Sender ${p.fromAddressOrNumber}`,
                <p className="break-words">
                  <strong>From:</strong> {p.fromDisplay} &lt;
                  <span className="font-mono font-bold">{p.fromAddressOrNumber}</span>&gt;
                </p>,
              )}
              <p className="px-2 break-words">
                <strong>To:</strong> {p.toAddressOrNumber}
              </p>
              {p.subject ? (
                <p className="px-2">
                  <strong>Subject:</strong> <span className="font-bold">{p.subject}</span>
                </p>
              ) : null}
            </div>

            <div className="space-y-2 p-4 text-sm leading-relaxed">
              {p.bodySegments.map((seg, idx) =>
                renderInspectTrigger(
                  `${doc.id}-body-${idx}`,
                  seg.redFlagId,
                  seg.text.slice(0, 32),
                  <p>{seg.text}</p>,
                ),
              )}

              {p.links && p.links.length > 0 ? (
                <div className="mt-3 space-y-2 border-t border-ink-charcoal/15 pt-3">
                  {p.links.map((lnk, idx) =>
                    renderInspectTrigger(
                      `${doc.id}-lnk-${idx}`,
                      lnk.redFlagId,
                      lnk.actualHref,
                      <div className="rounded-lg border border-ink-charcoal/25 bg-surface-cream p-2.5 text-xs">
                        <p>
                          <strong>Link Text:</strong>{' '}
                          <span className="underline">{lnk.displayText}</span>
                        </p>
                        <p className="mt-0.5 break-all font-mono text-brand-rust">
                          <strong>Actual URL:</strong> {lnk.actualHref}
                        </p>
                      </div>,
                    ),
                  )}
                </div>
              ) : null}
            </div>
          </div>
        );
      }
    }
  };

  return (
    <article className="preserve-paper rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4 text-ink-charcoal shadow-[4px_4px_0_#282D2C] sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b-2 border-surface-cream pb-3">
        <div>
          <span className="inline-flex rounded-full border border-ink-charcoal bg-brand-coral px-3 py-0.5 text-xs font-bold text-ink-charcoal">
            {DOC_TYPE_LABELS[doc.docType]}
          </span>
          <h3 className="mt-1.5 font-display text-lg font-extrabold text-ink-charcoal sm:text-xl">
            {doc.title}
          </h3>
          <p className="text-xs text-ink-charcoal/80">
            Issued by {doc.issuer} &bull; {doc.issuedDate}
          </p>
        </div>

        {doc.redFlags.length > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-brand-rust/40 bg-surface-cream px-3 py-1 text-xs font-bold text-brand-rust">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {doc.redFlags.filter((f) => foundRedFlagIds.includes(f.id)).length} /{' '}
              {doc.redFlags.length} Clues Pinned
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-ink-charcoal/30 bg-surface-cream px-3 py-1 text-xs font-semibold text-ink-charcoal">
            Reference Artifact
          </span>
        )}
      </div>

      <p className="mb-3 text-xs leading-relaxed text-ink-charcoal/90 sm:text-sm">
        {doc.summary}
      </p>

      {renderDocBody()}
    </article>
  );
}
