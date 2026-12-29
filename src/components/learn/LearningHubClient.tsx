'use client';

import Link from 'next/link';
import {
  BookOpen,
  Calculator,
  FileText,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { EquationLabPanel } from '@/components/cases/EquationLabPanel';
import { VocabHoverPreview } from '@/components/ui/VocabHoverPreview';
import { ALL_CASES } from '@/data/cases';
import { getAllGlossaryItems } from '@/lib/caseVocab';
import {
  CYBER_ATTACK_VECTORS,
  CYBER_DEFENSE_HABITS,
  EVIDENCE_DOC_GUIDE,
  RESEARCH_SOURCES,
} from '@/data/curriculum/cyberGuide';
import { ACCOUNTING_EQUATIONS, EXTENDED_EQUATIONS } from '@/data/curriculum/equations';
import { INTERNAL_CONTROLS } from '@/data/curriculum/internalControls';
import { VOCAB_TERMS } from '@/data/curriculum/vocabTerms';

type LearnTab = 'vocab' | 'equations' | 'controls' | 'cyber';

function subscribeLearnUrl(): () => void {
  return () => {};
}

function getServerLearnTab(): LearnTab {
  return 'vocab';
}

function getClientLearnTab(): LearnTab {
  if (typeof window === 'undefined') return 'vocab';
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'vocab' || tab === 'equations' || tab === 'controls' || tab === 'cyber') {
    return tab;
  }
  return 'vocab';
}

export function LearningHubClient() {
  const urlTab = useSyncExternalStore(
    subscribeLearnUrl,
    getClientLearnTab,
    getServerLearnTab,
  );
  const [tabOverride, setTabOverride] = useState<LearnTab | null>(null);
  const activeTab = tabOverride ?? urlTab;
  const setActiveTab = setTabOverride;
  const [query, setQuery] = useState('');

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VOCAB_TERMS;
    return VOCAB_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.gameApplication.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <section className="rounded-2xl border border-ink-charcoal/20 bg-surface-paper p-6 sm:p-8">
        <h1 className="font-display text-3xl font-extrabold text-ink-charcoal sm:text-4xl">
          Redtail Records Learning Hub
        </h1>
        <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-ink-charcoal sm:text-base">
          Master every financial literacy term, accounting equation, internal
          control, evidence document type, and cybersecurity defense strategy
          featured across all {ALL_CASES.length} cases and certification exam.
        </p>

        <div
          role="tablist"
          aria-label="Learning Hub Sections"
          className="mt-6 flex flex-wrap gap-2"
        >
          {(
            [
              ['vocab', 'Vocabulary & Glossary', BookOpen],
              ['equations', `Equations Lab (${ACCOUNTING_EQUATIONS.length + EXTENDED_EQUATIONS.length})`, Calculator],
              ['controls', 'Internal Controls (10)', ShieldCheck],
              ['cyber', 'Cyber Defense Guide', Shield],
            ] as const
          ).map(([id, label, Icon]) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-bold sm:text-sm ${
                  selected
                    ? 'border-brand-rust bg-brand-rust text-white shadow-[3px_3px_0_#282D2C]'
                    : 'border-ink-charcoal bg-white text-ink-charcoal hover:bg-surface-cream'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === 'vocab' ? (
        <div className="space-y-8">
          <section className="space-y-3 rounded-2xl border border-ink-charcoal/20 bg-surface-paper p-5">
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
                Quick Hover Index ({getAllGlossaryItems().length} Key Case Terms)
              </h2>
              <p className="mt-0.5 text-xs text-ink-charcoal/75">
                Hover or tap any chip to preview its plain-English meaning and red flag cue.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {getAllGlossaryItems().map((item) => (
                <VocabHoverPreview key={item.id} term={item} variant="chip" />
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-charcoal/70"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search vocabulary terms"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search financial & cyber terms (e.g. Ponzi, Phishing, Audit Trail)..."
                  className="min-h-[44px] w-full rounded-xl border-2 border-ink-charcoal bg-white pl-10 pr-4 text-sm text-ink-charcoal placeholder:text-ink-charcoal/60"
                />
              </div>
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-2 text-xs font-bold text-ink-charcoal"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Clear Search</span>
                </button>
              ) : null}
            </div>

            {filteredTerms.length === 0 ? (
              <div className="rounded-xl border-2 border-ink-charcoal/30 bg-surface-cream p-6 text-center">
                <p className="font-display text-lg font-bold text-ink-charcoal">
                  No matching terms found (0 results)
                </p>
                <p className="mt-1 text-xs text-ink-charcoal/80">
                  Clear your search query to restore all {VOCAB_TERMS.length}{' '}
                  glossary terms.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredTerms.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border-2 border-ink-charcoal bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
                        {item.term}
                      </h2>
                      <span className="rounded-full bg-surface-cream px-2.5 py-0.5 text-[11px] font-bold text-brand-rust">
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-charcoal sm:text-sm">
                      {item.definition}
                    </p>
                    <p className="mt-2 rounded-lg bg-surface-cream p-2.5 text-xs text-ink-charcoal">
                      <strong>In the Game:</strong> {item.gameApplication}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-brand-rust">
                      Tip: {item.exampleFormulaOrTip}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 12 Connectable Evidence Document Types */}
          <section className="space-y-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C] sm:p-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand-rust" aria-hidden="true" />
              <h2 className="font-display text-2xl font-extrabold text-ink-charcoal">
                12 Connectable Evidence Document Types
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {EVIDENCE_DOC_GUIDE.map((doc) => (
                <article
                  key={doc.docType}
                  className="rounded-xl border-2 border-ink-charcoal bg-white p-4"
                >
                  <h3 className="font-display text-base font-extrabold text-brand-rust">
                    {doc.label}
                  </h3>
                  <p className="mt-1 text-xs text-ink-charcoal">
                    <strong>Contains:</strong> {doc.contains}
                  </p>
                  <p className="mt-1.5 text-xs text-ink-charcoal/85">
                    <strong>How to Investigate:</strong> {doc.howStudentsUseIt}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {activeTab === 'equations' ? (
        <div className="space-y-6">
          <EquationLabPanel showAllExtendedByDefault={true} />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {ACCOUNTING_EQUATIONS.map((eq) => (
              <article
                key={eq.id}
                className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C]"
              >
                <h2 className="font-display text-xl font-extrabold text-ink-charcoal">
                  {eq.title}: <span className="text-brand-rust">{eq.formula}</span>
                </h2>
                <p className="mt-2 text-sm text-ink-charcoal">{eq.explanation}</p>
                <p className="mt-2 rounded-lg bg-surface-cream p-3 text-xs font-medium text-ink-charcoal">
                  <strong>Forensic Use:</strong> {eq.forensicUse}
                </p>
                <div className="mt-3 space-y-2">
                  {eq.scenarios.map((sc) => (
                    <div
                      key={sc.id}
                      className="rounded-xl border border-ink-charcoal/25 bg-white p-3 text-xs"
                    >
                      <p className="font-bold text-ink-charcoal">{sc.title}</p>
                      <p className="mt-0.5 text-ink-charcoal/80">{sc.description}</p>
                      <p className="mt-1 font-semibold text-brand-rust">
                        {sc.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'controls' ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {INTERNAL_CONTROLS.map((ctrl, idx) => (
            <article
              key={ctrl.id}
              className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C]"
            >
              <span className="rounded-full bg-brand-coral px-2.5 py-0.5 text-xs font-bold text-ink-charcoal">
                Control #{idx + 1}
              </span>
              <h2 className="mt-2 font-display text-xl font-extrabold text-ink-charcoal">
                {ctrl.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-charcoal">
                {ctrl.summary}
              </p>
              <p className="mt-2 text-xs text-ink-charcoal">
                <strong>How It Prevents Fraud:</strong> {ctrl.howItPreventsFraud}
              </p>
              <p className="mt-2 rounded-lg bg-surface-cream p-2.5 text-xs text-ink-charcoal">
                <strong>Example:</strong> {ctrl.realWorldExample}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ctrl.relatedCaseIds.map((cid) => (
                  <Link
                    key={cid}
                    href={`/cases/${cid}`}
                    className="rounded-lg border border-ink-charcoal bg-white px-2.5 py-1 text-xs font-bold text-brand-rust hover:bg-brand-coral/30"
                  >
                    Practice in {cid.toUpperCase()}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {activeTab === 'cyber' ? (
        <div className="space-y-6">
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {CYBER_ATTACK_VECTORS.map((vec) => (
              <article
                key={vec.id}
                className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 shadow-[4px_4px_0_#282D2C]"
              >
                <h2 className="font-display text-xl font-extrabold text-ink-charcoal">
                  {vec.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-charcoal">
                  {vec.description}
                </p>
                <p className="mt-2 text-xs text-ink-charcoal/85">
                  <strong>Common Student Hooks:</strong> {vec.studentHooks}
                </p>
                <p className="mt-2 rounded-lg bg-surface-cream p-2.5 text-xs font-semibold text-brand-rust">
                  <strong>Defense:</strong> {vec.defenseTip}
                </p>
              </article>
            ))}
          </section>

          <section className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream">
            <h2 className="font-display text-2xl font-extrabold text-brand-coral">
              Core Personal &amp; Business Cyber Habits
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CYBER_DEFENSE_HABITS.map((habit) => (
                <div
                  key={habit.title}
                  className="rounded-xl border border-brand-coral/40 bg-surface-slate p-4"
                >
                  <h3 className="font-display text-base font-bold text-surface-cream">
                    {habit.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-surface-cream/85">
                    {habit.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5">
            <h2 className="font-display text-lg font-extrabold text-ink-charcoal">
              Educational Curriculum Sources
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink-charcoal sm:text-sm">
              {RESEARCH_SOURCES.map((src) => (
                <li key={src}>{src}</li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </div>
  );
}
