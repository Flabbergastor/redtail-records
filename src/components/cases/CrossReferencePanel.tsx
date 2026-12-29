'use client';

import { AlertCircle, CheckCircle2, FileSearch } from 'lucide-react';
import { useState } from 'react';
import { DOC_TYPE_LABELS } from '@/data/cases';
import { playUiClick } from '@/lib/gameAudio';
import type { AnyEvidenceDocument, CrossReferencePair } from '@/types';
import { EvidenceDocumentRenderer } from './EvidenceDocumentRenderer';

export interface CrossReferencePanelProps {
  documents: AnyEvidenceDocument[];
  crossReferencePair?: CrossReferencePair;
  crossRefSolved: boolean;
  foundRedFlagIds: string[];
  onSpotRedFlag: (flagId: string) => void;
  onRecordWrongClick: (reason: string) => void;
  onVerifyCrossRef: (
    docAId: string,
    docBId: string,
    selectedMismatchOptionId?: string,
  ) => void;
}

export function CrossReferencePanel({
  documents,
  crossReferencePair,
  crossRefSolved,
  foundRedFlagIds,
  onSpotRedFlag,
  onRecordWrongClick,
  onVerifyCrossRef,
}: CrossReferencePanelProps) {
  const defaultA = crossReferencePair?.docAId ?? documents[0]?.id ?? '';
  const defaultB =
    crossReferencePair?.docBId ?? documents[1]?.id ?? documents[0]?.id ?? '';

  const [docAId, setDocAId] = useState(defaultA);
  const [docBId, setDocBId] = useState(defaultB);
  const [selectedMismatchId, setSelectedMismatchId] = useState(
    crossReferencePair?.correctMismatchOptionId ??
      crossReferencePair?.mismatchOptions?.[0]?.id ??
      '',
  );
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const docA = documents.find((d) => d.id === docAId) ?? documents[0];
  const docB = documents.find((d) => d.id === docBId) ?? documents[1] ?? documents[0];

  const handleVerify = () => {
    if (docAId === docBId) {
      setLocalNotice(
        'Please select two different documents (Pane A and Pane B) to compare side-by-side.',
      );
      return;
    }
    setLocalNotice(null);
    onVerifyCrossRef(docAId, docBId, selectedMismatchId || undefined);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-4 text-surface-cream sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-cream/15 pb-3">
          <div className="flex items-center gap-2">
            <FileSearch className="h-5 w-5 text-brand-coral" aria-hidden="true" />
            <h3 className="font-display text-lg font-extrabold text-surface-paper">
              Compare Documents
            </h3>
          </div>
          {crossRefSolved ? (
            <span className="animate-stamp-in inline-flex items-center gap-1.5 rounded-lg bg-semantic-verified px-3 py-1 font-mono text-xs font-extrabold text-white">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Discrepancy Verified (+75 XP)</span>
            </span>
          ) : (
            <span className="font-mono text-xs font-bold text-brand-coral">
              +75 XP
            </span>
          )}
        </div>

        {crossReferencePair ? (
          <p className="mt-3 text-sm text-surface-cream/90">
            {crossReferencePair.prompt}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block text-xs font-bold text-brand-coral">
            <span>Document A (Pane A)</span>
            <select
              aria-label="Document A (Pane A)"
              value={docAId}
              onChange={(e) => {
                playUiClick();
                setDocAId(e.target.value);
                setLocalNotice(null);
              }}
              className="mt-1 block min-h-[42px] w-full rounded-xl border border-surface-cream/25 bg-surface-slate px-3 py-2 text-sm font-medium text-white"
            >
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {DOC_TYPE_LABELS[doc.docType]}: {doc.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-brand-coral">
            <span>Document B (Pane B)</span>
            <select
              aria-label="Document B (Pane B)"
              value={docBId}
              onChange={(e) => {
                playUiClick();
                setDocBId(e.target.value);
                setLocalNotice(null);
              }}
              className="mt-1 block min-h-[42px] w-full rounded-xl border border-surface-cream/25 bg-surface-slate px-3 py-2 text-sm font-medium text-white"
            >
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {DOC_TYPE_LABELS[doc.docType]}: {doc.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        {crossReferencePair?.mismatchOptions &&
        crossReferencePair.mismatchOptions.length > 0 ? (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold text-brand-coral">
              Select the discrepancy between these two documents:
            </p>
            <div className="flex flex-col gap-2">
              {crossReferencePair.mismatchOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors sm:text-sm ${
                    selectedMismatchId === opt.id
                      ? 'border-brand-coral bg-brand-primary/25 font-bold text-white'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="cross-ref-mismatch"
                    value={opt.id}
                    checked={selectedMismatchId === opt.id}
                    onChange={() => {
                      playUiClick();
                      setSelectedMismatchId(opt.id);
                    }}
                    className="h-4 w-4 accent-brand-primary"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        ) : null}

        {localNotice ? (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-brand-rust bg-brand-rust/25 px-3 py-2 text-xs font-semibold text-brand-coral"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{localNotice}</span>
          </p>
        ) : null}

        <div className="mt-4">
          <button
            type="button"
            onClick={handleVerify}
            disabled={crossRefSolved}
            className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-extrabold tracking-wide text-white uppercase hover:bg-brand-rust disabled:opacity-60"
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>
              {crossRefSolved ? 'Discrepancy Confirmed' : 'Check Discrepancy / Verify Match'}
            </span>
          </button>
        </div>

        {crossRefSolved && crossReferencePair ? (
          <p className="animate-pop-in mt-3 rounded-xl border border-semantic-verified bg-semantic-verified/20 p-3 text-xs font-medium text-surface-paper sm:text-sm">
            <strong className="text-emerald-300">Discrepancy Found:</strong>{' '}
            {crossReferencePair.explanation}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {docA ? (
          <div>
            <p className="mb-2 font-mono text-xs font-extrabold tracking-wide text-brand-coral uppercase">
              Pane A: {DOC_TYPE_LABELS[docA.docType]}
            </p>
            <EvidenceDocumentRenderer
              doc={docA}
              foundRedFlagIds={foundRedFlagIds}
              onSpotRedFlag={onSpotRedFlag}
              onRecordWrongClick={onRecordWrongClick}
              compact
            />
          </div>
        ) : null}
        {docB ? (
          <div>
            <p className="mb-2 font-mono text-xs font-extrabold tracking-wide text-brand-coral uppercase">
              Pane B: {DOC_TYPE_LABELS[docB.docType]}
            </p>
            <EvidenceDocumentRenderer
              doc={docB}
              foundRedFlagIds={foundRedFlagIds}
              onSpotRedFlag={onSpotRedFlag}
              onRecordWrongClick={onRecordWrongClick}
              compact
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
