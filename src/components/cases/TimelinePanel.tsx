'use client';

import { ArrowDown, ArrowUp, CheckCircle2, Clock, GripVertical } from 'lucide-react';
import { useState } from 'react';
import { playUiClick } from '@/lib/gameAudio';
import type { TimelineEvent } from '@/types';

export interface TimelinePanelProps {
  events: TimelineEvent[];
  timelineSolved: boolean;
  onVerifyTimeline: (orderedIds: string[]) => void;
}

function getInitialOrder(events: TimelineEvent[], solved: boolean): TimelineEvent[] {
  const sorted = [...events].sort((a, b) => a.correctOrderIndex - b.correctOrderIndex);
  if (solved || sorted.length <= 1) return sorted;
  // Deterministic non-sorted initial order so players reconstruct chronology
  return [...sorted.slice(1), sorted[0]!];
}

export function TimelinePanel({
  events,
  timelineSolved,
  onVerifyTimeline,
}: TimelinePanelProps) {
  const [ordered, setOrdered] = useState<TimelineEvent[]>(() =>
    getInitialOrder(events, timelineSolved),
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= ordered.length || fromIdx === toIdx) return;
    playUiClick();
    setOrdered((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      if (moved) next.splice(toIdx, 0, moved);
      return next;
    });
  };

  return (
    <div className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-charcoal/20 pb-3">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <h3 className="font-display text-lg font-extrabold text-ink-charcoal">
            Chronological Timeline Reconstruction
          </h3>
        </div>
        {timelineSolved ? (
          <span className="animate-stamp-in inline-flex items-center gap-1.5 rounded-lg border border-semantic-verified bg-semantic-verified/15 px-3 py-1 font-mono text-xs font-extrabold text-semantic-verified">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Chronological Order Verified (+75 XP)</span>
          </span>
        ) : (
          <span className="font-mono text-xs font-bold text-brand-rust">
            +75 XP
          </span>
        )}
      </div>

      <p className="mt-2.5 text-xs text-ink-charcoal/85 sm:text-sm">
        Put these events in chronological order (drag or use Up/Down).
      </p>

      <div className="relative mt-5">
        {/* Vertical Red String Connector */}
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-6 top-4 w-0.5 border-l-2 border-dashed border-brand-rust/70"
        />

        <ol className="relative space-y-3">
          {ordered.map((ev, index) => (
            <li
              key={ev.id}
              draggable={!timelineSolved}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) {
                  moveItem(dragIndex, index);
                  setDragIndex(null);
                }
              }}
              className="flex flex-col gap-3 rounded-xl border-2 border-ink-charcoal bg-[#FAF0DC] p-3.5 text-ink-charcoal sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink-charcoal bg-brand-primary font-mono text-xs font-extrabold text-white">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <GripVertical
                    className="h-5 w-5 shrink-0 text-ink-charcoal/45"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="font-mono text-xs font-extrabold text-brand-rust">
                    {ev.displayTime}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-ink-charcoal">
                    {ev.label}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={`Move Up: ${ev.label}`}
                  disabled={timelineSolved || index === 0}
                  onClick={() => moveItem(index, index - 1)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-ink-charcoal bg-white px-2.5 py-1.5 text-xs font-bold text-ink-charcoal hover:bg-brand-coral/35 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Move Up</span>
                </button>
                <button
                  type="button"
                  aria-label={`Move Down: ${ev.label}`}
                  disabled={timelineSolved || index === ordered.length - 1}
                  onClick={() => moveItem(index, index + 1)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-ink-charcoal bg-white px-2.5 py-1.5 text-xs font-bold text-ink-charcoal hover:bg-brand-coral/35 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Move Down</span>
                </button>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5">
        <button
          type="button"
          disabled={timelineSolved}
          onClick={() => onVerifyTimeline(ordered.map((e) => e.id))}
          className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-rust px-5 py-2.5 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-brand-primary disabled:opacity-60"
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          <span>{timelineSolved ? 'Timeline Verified' : 'Verify Timeline Order'}</span>
        </button>
      </div>
    </div>
  );
}
