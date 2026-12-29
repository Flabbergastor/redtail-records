'use client';

import Link from 'next/link';
import { BookOpen, ChevronDown, List, X } from 'lucide-react';
import { useState } from 'react';
import { VocabHoverPreview } from '@/components/ui/VocabHoverPreview';
import type { CaseVocabItem } from '@/lib/caseVocab';
import { playUiClick } from '@/lib/gameAudio';

export interface CaseVocabCardProps {
  terms: CaseVocabItem[];
  defaultOpen?: boolean;
  defaultViewMode?: 'chips' | 'list';
  compact?: boolean;
  title?: string;
  onClose?: () => void;
}

export function CaseVocabCard({
  terms,
  defaultOpen = true,
  defaultViewMode = 'list',
  compact = false,
  title = 'Key Words to Know Before You Start',
  onClose,
}: CaseVocabCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [viewMode, setViewMode] = useState<'chips' | 'list'>(defaultViewMode);

  if (terms.length === 0) return null;

  return (
    <section
      aria-label="Case Vocabulary Guide"
      className="rounded-xl border border-ink-charcoal/25 bg-surface-paper p-3.5 text-ink-charcoal sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-brand-rust" aria-hidden="true" />
          <h3 className="font-display text-sm font-extrabold text-ink-charcoal sm:text-base">
            {title}
          </h3>
          <span className="rounded bg-surface-cream px-2 py-0.5 font-mono text-[11px] font-bold text-brand-rust">
            {terms.length} terms
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {open ? (
            <button
              type="button"
              onClick={() => {
                playUiClick();
                setViewMode((prev) => (prev === 'chips' ? 'list' : 'chips'));
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-ink-charcoal/25 bg-white px-3 py-1.5 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
            >
              {viewMode === 'chips' ? (
                <>
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full List</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hover Chips</span>
                </>
              )}
            </button>
          ) : null}

          {!onClose ? (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => {
                playUiClick();
                setOpen((prev) => !prev);
              }}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-ink-charcoal/25 bg-white px-3 py-1.5 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
            >
              <span>{open ? 'Hide Vocab' : 'Show Vocab'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playUiClick();
                onClose();
              }}
              aria-label="Close case vocab reference"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ink-charcoal/25 bg-white text-ink-charcoal hover:border-ink-charcoal"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {open ? (
        <div className="mt-3 space-y-3">
          {viewMode === 'chips' ? (
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-ink-charcoal/75">
                Hover or tap any term below for a plain-English definition and what to watch for:
              </p>
              <div className="flex flex-wrap gap-2">
                {terms.map((item) => (
                  <VocabHoverPreview key={item.id} term={item} variant="chip" />
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-2.5 ${
                compact ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'
              }`}
            >
              {terms.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-ink-charcoal/20 bg-[#FAF0DC] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-extrabold text-ink-charcoal">
                      {item.term}
                    </p>
                    <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-rust">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-snug text-ink-charcoal/90">
                    {item.simpleDefinition}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-brand-rust">
                    Watch for: {item.watchFor}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-charcoal/15 pt-2.5 text-[11px] text-ink-charcoal/75">
            <span>New to these terms? Open Vocab anytime mid-case without penalty.</span>
            <Link
              href="/learn"
              onClick={() => playUiClick()}
              className="font-bold text-brand-primary underline hover:text-brand-rust"
            >
              Full Glossary
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}
