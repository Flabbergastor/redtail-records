'use client';

import { BookOpen, X } from 'lucide-react';
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { getAllGlossaryItems, type CaseVocabItem } from '@/lib/caseVocab';
import { playUiClick } from '@/lib/gameAudio';

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

interface FloatingCoords {
  left: number;
  top: number;
  width: number;
  placement: 'above' | 'below';
}

function measureCardPosition(anchor: HTMLElement): FloatingCoords {
  const rect = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardWidth = Math.min(320, vw - 24);
  const approxCardHeight = 165;

  const centeredLeft = rect.left + rect.width / 2 - cardWidth / 2;
  const clampedLeft = Math.max(12, Math.min(vw - cardWidth - 12, centeredLeft));

  const spaceAbove = rect.top;
  const spaceBelow = vh - rect.bottom;
  const placeAbove = spaceAbove >= approxCardHeight + 16 && spaceAbove >= spaceBelow;

  const top = placeAbove
    ? Math.max(approxCardHeight + 12, rect.top - 10)
    : Math.min(vh - approxCardHeight - 12, rect.bottom + 10);

  return {
    left: Math.round(clampedLeft),
    top: Math.round(top),
    width: Math.round(cardWidth),
    placement: placeAbove ? 'above' : 'below',
  };
}

export interface VocabHoverPreviewProps {
  term: CaseVocabItem;
  children?: ReactNode;
  variant?: 'inline' | 'chip';
  className?: string;
}

export function VocabHoverPreview({
  term,
  children,
  variant = 'inline',
  className = '',
}: VocabHoverPreviewProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted,
  );
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<FloatingCoords | null>(null);

  const cardId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openFloating = useCallback(
    (pinCard = false) => {
      cancelCloseTimer();
      if (triggerRef.current) {
        setCoords(measureCardPosition(triggerRef.current));
      }
      setOpen(true);
      if (pinCard) {
        setPinned(true);
      }
    },
    [cancelCloseTimer],
  );

  const scheduleClose = useCallback(() => {
    if (pinned) return;
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 120);
  }, [cancelCloseTimer, pinned]);

  const closeImmediately = useCallback(() => {
    cancelCloseTimer();
    setPinned(false);
    setOpen(false);
  }, [cancelCloseTimer]);

  useEffect(() => {
    if (!open) return;

    const handleReposition = () => {
      if (triggerRef.current) {
        setCoords(measureCardPosition(triggerRef.current));
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeImmediately();
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (cardRef.current?.contains(target)) return;
      closeImmediately();
    };

    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open, closeImmediately]);

  useEffect(() => cancelCloseTimer, [cancelCloseTimer]);

  const triggerClasses =
    variant === 'chip'
      ? `arcade-press inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
          open
            ? 'border-brand-primary bg-[#FAF0DC] text-brand-rust'
            : 'border-ink-charcoal/25 bg-[#FAF0DC]/80 text-ink-charcoal hover:border-brand-primary hover:bg-[#FAF0DC]'
        }`
      : `inline rounded border-b-2 border-dotted border-brand-primary px-0.5 font-semibold text-brand-rust transition-colors hover:bg-[#FAF0DC] focus-visible:bg-[#FAF0DC]`;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-vocab-trigger={variant}
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        onMouseEnter={() => openFloating(false)}
        onMouseLeave={scheduleClose}
        onFocus={() => openFloating(false)}
        onBlur={scheduleClose}
        onClick={() => {
          playUiClick();
          if (open && pinned) {
            closeImmediately();
          } else {
            openFloating(true);
          }
        }}
        className={`${triggerClasses} ${className}`.trim()}
      >
        {variant === 'chip' ? (
          <>
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-brand-rust" aria-hidden="true" />
            <span>{children ?? term.term}</span>
          </>
        ) : (
          <span>{children ?? term.term}</span>
        )}
      </button>

      {mounted && open && coords
        ? createPortal(
            <div
              ref={cardRef}
              id={cardId}
              role="dialog"
              aria-label={`${term.term} definition`}
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={scheduleClose}
              style={{
                position: 'fixed',
                left: `${coords.left}px`,
                top: `${coords.top}px`,
                width: `${coords.width}px`,
                transform:
                  coords.placement === 'above'
                    ? 'translateY(-100%)'
                    : 'translateY(0)',
                zIndex: 70,
              }}
            >
              <div className="animate-pop-in preserve-paper rounded-xl border-2 border-ink-charcoal bg-surface-paper p-3.5 text-ink-charcoal shadow-xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-surface-cream px-2 py-0.5 font-mono text-[10px] font-bold text-brand-rust uppercase">
                      {term.category}
                    </span>
                    <p className="mt-1 font-display text-base font-extrabold text-ink-charcoal">
                      {term.term}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeImmediately}
                    aria-label={`Close ${term.term} preview`}
                    className="inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-lg border border-ink-charcoal/20 bg-white text-ink-charcoal hover:border-ink-charcoal"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-ink-charcoal/90">
                  {term.simpleDefinition}
                </p>

                <p className="mt-2 rounded-lg border border-ink-charcoal/15 bg-[#FAF0DC] px-2.5 py-1.5 text-[11px] font-semibold text-brand-rust">
                  Watch for: {term.watchFor}
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

interface TermCandidate {
  needle: string;
  item: CaseVocabItem;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildCandidates(sourceTerms: CaseVocabItem[]): TermCandidate[] {
  const candidates: TermCandidate[] = [];
  for (const item of sourceTerms) {
    const cleanBase = item.term.replace(/\s*\([^)]*\)/g, '').trim();
    const parenMatch = item.term.match(/\(([^)]+)\)/);
    const shortCode = parenMatch?.[1]?.trim();

    if (cleanBase.length >= 3) {
      candidates.push({ needle: cleanBase, item });
    }
    if (shortCode && shortCode.length >= 3) {
      candidates.push({ needle: shortCode, item });
    }
  }
  candidates.sort((a, b) => b.needle.length - a.needle.length);
  return candidates;
}

export interface AnnotatedVocabTextProps {
  text: string;
  terms?: CaseVocabItem[];
}

export function AnnotatedVocabText({ text, terms }: AnnotatedVocabTextProps) {
  const segments = useMemo(() => {
    const sourceTerms = terms && terms.length > 0 ? terms : getAllGlossaryItems();
    const candidates = buildCandidates(sourceTerms);
    if (candidates.length === 0 || !text) {
      return [{ type: 'text' as const, value: text }];
    }

    const pattern = candidates.map((c) => escapeRegExp(c.needle)).join('|');
    const regex = new RegExp(`\\b(${pattern})\\b`, 'gi');

    const candidateByLower = new Map<string, CaseVocabItem>();
    for (const c of candidates) {
      const lower = c.needle.toLowerCase();
      if (!candidateByLower.has(lower)) {
        candidateByLower.set(lower, c.item);
      }
    }

    const out: Array<
      | { type: 'text'; value: string }
      | { type: 'term'; value: string; item: CaseVocabItem }
    > = [];
    const seenTermIds = new Set<string>();

    let cursor = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const matchedText = match[0];
      const item = candidateByLower.get(matchedText.toLowerCase());
      if (!item || seenTermIds.has(item.id)) {
        continue;
      }

      if (match.index > cursor) {
        out.push({ type: 'text', value: text.slice(cursor, match.index) });
      }
      out.push({ type: 'term', value: matchedText, item });
      seenTermIds.add(item.id);
      cursor = match.index + matchedText.length;
    }

    if (cursor < text.length) {
      out.push({ type: 'text', value: text.slice(cursor) });
    }

    return out.length > 0 ? out : [{ type: 'text' as const, value: text }];
  }, [text, terms]);

  return (
    <>
      {segments.map((seg, idx) =>
        seg.type === 'text' ? (
          <Fragment key={idx}>{seg.value}</Fragment>
        ) : (
          <VocabHoverPreview key={`${seg.item.id}-${idx}`} term={seg.item}>
            {seg.value}
          </VocabHoverPreview>
        ),
      )}
    </>
  );
}
