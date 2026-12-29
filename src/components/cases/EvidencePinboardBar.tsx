'use client';

import {
  Calculator,
  CheckCircle2,
  Clock,
  FileSearch,
  Flag,
  Network,
  Pin,
  Users,
} from 'lucide-react';
import { playUiClick } from '@/lib/gameAudio';
import type { CaseDefinition } from '@/types';

export type GadgetKey = 'compare' | 'timeline' | 'ip' | 'equation' | 'suspects';

export interface EvidencePinboardBarProps {
  caseDef: CaseDefinition;
  foundRedFlagIds: string[];
  crossRefSolved: boolean;
  timelineSolved: boolean;
  ipTrailSolved: boolean;
  equationSolved: boolean;
  suspectSolved?: boolean;
  hasSuspects?: boolean;
  onSelectTool: (tool: GadgetKey) => void;
}

export function EvidencePinboardBar({
  caseDef,
  foundRedFlagIds,
  crossRefSolved,
  timelineSolved,
  ipTrailSolved,
  equationSolved,
  suspectSolved = false,
  hasSuspects = false,
  onSelectTool,
}: EvidencePinboardBarProps) {
  const allFlags = caseDef.documents.flatMap((d) => d.redFlags);
  const discoveredFlags = allFlags.filter((f) => foundRedFlagIds.includes(f.id));

  const objectives: Array<{
    key: GadgetKey;
    label: string;
    enabled: boolean;
    solved: boolean;
    icon: typeof FileSearch;
  }> = [
    {
      key: 'suspects',
      label: 'Suspects',
      enabled: hasSuspects,
      solved: suspectSolved,
      icon: Users,
    },
    {
      key: 'compare',
      label: 'Diff Scan',
      enabled: Boolean(caseDef.crossReferencePair),
      solved: crossRefSolved,
      icon: FileSearch,
    },
    {
      key: 'timeline',
      label: 'Timeline',
      enabled: caseDef.timelineEvents.length > 0,
      solved: timelineSolved,
      icon: Clock,
    },
    {
      key: 'ip',
      label: 'IP Trace',
      enabled: caseDef.ipLoginTrail.length > 0,
      solved: ipTrailSolved,
      icon: Network,
    },
    {
      key: 'equation',
      label: 'Math Audit',
      enabled: Boolean(caseDef.equationCheck),
      solved: equationSolved,
      icon: Calculator,
    },
  ];

  const activeObjectives = objectives.filter((o) => o.enabled);
  const totalTasks = allFlags.length + activeObjectives.length;
  const completedTasks =
    discoveredFlags.length + activeObjectives.filter((o) => o.solved).length;
  const readinessPct =
    totalTasks > 0 ? Math.min(100, Math.round((completedTasks / totalTasks) * 100)) : 100;

  return (
    <div className="rounded-xl border border-surface-cream/20 bg-surface-slate p-3.5 text-surface-cream">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-surface-paper">
            <Pin className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
            <span>
              Clues Pinned: {discoveredFlags.length}/{allFlags.length}
            </span>
          </span>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-brand-coral">
              Readiness {readinessPct}%
            </span>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-ink-charcoal">
              <div
                className={`h-full transition-all ${
                  readinessPct === 100 ? 'bg-semantic-verified' : 'bg-brand-primary'
                }`}
                style={{ width: `${readinessPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeObjectives.map((obj) => {
            const Icon = obj.icon;
            return (
              <button
                key={obj.key}
                type="button"
                onClick={() => {
                  playUiClick();
                  onSelectTool(obj.key);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                  obj.solved
                    ? 'border-semantic-verified bg-semantic-verified text-white'
                    : 'border-surface-cream/20 bg-ink-charcoal text-surface-cream hover:border-brand-coral'
                }`}
              >
                {obj.solved ? (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Icon className="h-3 w-3 text-brand-coral" aria-hidden="true" />
                )}
                <span>{obj.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {discoveredFlags.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-surface-cream/15 pt-2.5">
          {discoveredFlags.map((flag) => (
            <span
              key={flag.id}
              className="animate-pop-in inline-flex items-center gap-1 rounded-md border border-semantic-verified bg-semantic-verified/20 px-2 py-0.5 text-[11px] font-semibold text-surface-paper"
            >
              <Flag className="h-3 w-3 shrink-0 text-emerald-300" aria-hidden="true" />
              <span className="line-clamp-1">{flag.label}</span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
