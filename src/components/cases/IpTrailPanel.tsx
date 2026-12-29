'use client';

import { AlertCircle, CheckCircle2, Network, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { playUiClick } from '@/lib/gameAudio';
import type { IpLoginEntry } from '@/types';

export interface IpTrailPanelProps {
  entries: IpLoginEntry[];
  selectedEntryIds: string[];
  onToggleEntry: (entryId: string) => void;
  ipTrailSolved: boolean;
  onVerifyIpTrail: (selectedIds: string[]) => void;
}

export function IpTrailPanel({
  entries,
  selectedEntryIds,
  onToggleEntry,
  ipTrailSolved,
  onVerifyIpTrail,
}: IpTrailPanelProps) {
  const [localWarning, setLocalWarning] = useState<string | null>(null);

  const handleAnalyze = () => {
    if (selectedEntryIds.length === 0) {
      setLocalWarning(
        'Select at least one suspicious login entry before running anomaly analysis.',
      );
      return;
    }
    setLocalWarning(null);
    onVerifyIpTrail(selectedEntryIds);
  };

  return (
    <div className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-5 text-surface-cream">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-cream/15 pb-3">
        <div>
          <p className="font-mono text-[11px] font-bold text-brand-coral">
            Authentication Log &middot; Fictional RFC-5737 Test IPs
          </p>
          <div className="mt-1 flex items-center gap-2">
            <Network className="h-5 w-5 text-brand-coral" aria-hidden="true" />
            <h3 className="font-display text-lg font-extrabold text-surface-paper">
              IP &amp; Login Trail
            </h3>
          </div>
        </div>
        {ipTrailSolved ? (
          <span className="animate-stamp-in inline-flex items-center gap-1.5 rounded-lg bg-semantic-verified px-3 py-1 font-mono text-xs font-extrabold text-white">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Malicious Trail Isolated (+75 XP)</span>
          </span>
        ) : (
          <span className="font-mono text-xs font-bold text-brand-coral">
            +75 XP
          </span>
        )}
      </div>

      <p className="mt-2.5 text-xs text-surface-cream/85 sm:text-sm">
        Flag suspicious logins below (impossible travel, off-hours, or unknown IPs), then verify.
      </p>

      <div className="mt-4 overflow-x-auto rounded-xl border border-surface-cream/15 bg-surface-slate p-2">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-surface-cream/20 font-mono text-[11px] text-brand-coral uppercase">
              <th className="py-2.5 pl-2 pr-3">Flag</th>
              <th className="py-2.5 pr-3">Timestamp</th>
              <th className="py-2.5 pr-3">Account</th>
              <th className="py-2.5 pr-3">IP Address</th>
              <th className="py-2.5 pr-3">Location / Device</th>
              <th className="py-2.5 pr-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const checked = selectedEntryIds.includes(entry.id);
              return (
                <tr
                  key={entry.id}
                  className={`border-b border-surface-cream/10 align-top transition-colors ${
                    checked ? 'bg-brand-rust/30' : 'hover:bg-ink-charcoal/50'
                  }`}
                >
                  <td className="py-3 pl-2 pr-3">
                    <input
                      type="checkbox"
                      aria-label={`Select suspicious login ${entry.ipAddress} at ${entry.timestamp}`}
                      checked={checked}
                      disabled={ipTrailSolved}
                      onChange={() => {
                        playUiClick();
                        setLocalWarning(null);
                        onToggleEntry(entry.id);
                      }}
                      className="h-5 w-5 cursor-pointer rounded border-2 border-brand-coral accent-brand-primary"
                    />
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs text-surface-cream/85">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs font-bold break-all text-surface-paper">
                    {entry.usernameOrAccount}
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs font-extrabold text-brand-coral">
                    {entry.ipAddress}
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-surface-paper">
                      {entry.claimedLocation}
                    </p>
                    <p className="text-xs text-surface-cream/75">
                      {entry.deviceSummary}
                    </p>
                  </td>
                  <td className="py-3 pr-2">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${
                        entry.status === 'MFA Bypassed' || entry.status === 'Blocked'
                          ? 'border-brand-rust bg-brand-rust/40 text-brand-coral'
                          : 'border-surface-cream/20 bg-ink-charcoal text-surface-cream'
                      }`}
                    >
                      {entry.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {localWarning ? (
        <p
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-brand-rust bg-brand-rust/25 px-3 py-2 text-xs font-semibold text-brand-coral"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{localWarning}</span>
        </p>
      ) : null}

      <div className="mt-4">
        <button
          type="button"
          disabled={ipTrailSolved}
          onClick={handleAnalyze}
          className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-brand-rust disabled:opacity-60"
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>{ipTrailSolved ? 'Anomaly Confirmed' : 'Analyze IP Trail'}</span>
        </button>
      </div>

      {ipTrailSolved ? (
        <div className="animate-pop-in mt-4 space-y-2 rounded-xl border border-semantic-verified bg-semantic-verified/20 p-3.5 text-xs text-surface-paper sm:text-sm">
          <p className="font-mono font-extrabold text-emerald-300 uppercase">
            Threat Intel Confirmed:
          </p>
          {entries
            .filter((e) => e.isMalicious)
            .map((e) => (
              <p key={e.id}>
                <span className="font-mono font-bold text-brand-coral">
                  {e.ipAddress}
                </span>
                : {e.threatIntelNote}
              </p>
            ))}
        </div>
      ) : null}
    </div>
  );
}
