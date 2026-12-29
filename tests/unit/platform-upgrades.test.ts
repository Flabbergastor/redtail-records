import React from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CaseRoomClient } from '@/components/cases/CaseRoomClient';
import { LearningProgressReport } from '@/components/dashboard/LearningProgressReport';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { PlayerProvider } from '@/components/providers/PlayerProvider';
import { ALL_CASES, getCaseBySlug } from '@/data/cases';
import { QUICK_SPLICES } from '@/data/cases/quickSplices';
import { getAllGlossaryIds } from '@/lib/caseVocab';
import { buildLearningProgressReport } from '@/lib/learningReport';
import { getDetectiveRankSummary } from '@/lib/ranks';
import { isPublicRoute } from '@/lib/routeGuard';
import {
  createInitialStoreState,
  parseStoreState,
  recordLearningDiagnosticsState,
  recordQuickCaseResultState,
  saveStoreState,
} from '@/lib/storage';

vi.mock('next/navigation', () => ({
  usePathname: () => '/cases/case-01',
}));

describe('Platform Upgrades: Quick Splices, Pre-Case Vocab & Learning Reports', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('locks /quick-cases behind authentication', () => {
    expect(isPublicRoute('/quick-cases')).toBe(false);
  });

  it('ships 12 unique, valid 1-minute quick splices with zero em dashes', () => {
    expect(QUICK_SPLICES).toHaveLength(12);
    const ids = new Set<string>();
    const validSlugs = new Set(ALL_CASES.map((c) => c.slug));
    const validVocabIds = new Set(getAllGlossaryIds());

    for (const s of QUICK_SPLICES) {
      expect(ids.has(s.id), `Duplicate splice id ${s.id}`).toBe(false);
      ids.add(s.id);
      expect(validSlugs.has(s.linkedCaseSlug), `Invalid linked slug ${s.linkedCaseSlug}`).toBe(true);
      expect(s.preVocabIds.length).toBeGreaterThanOrEqual(2);
      for (const vid of s.preVocabIds) {
        expect(validVocabIds.has(vid), `Missing vocab id ${vid} in ${s.id}`).toBe(true);
      }
      expect(s.options).toHaveLength(4);
      const optIds = new Set(s.options.map((o) => o.id));
      expect(optIds.size).toBe(4);
      expect(optIds.has(s.correctOptionId)).toBe(true);
      expect(s.exhibitRows.length).toBeGreaterThanOrEqual(3);

      const serialized = JSON.stringify(s);
      expect(serialized, `Em dash found in splice ${s.id}`).not.toContain('—');
    }
  });

  it('persists quickCaseResults and learningDiagnostics backward-compatibly and sums splice XP into ranks', () => {
    // Legacy stored JSON without new fields still parses cleanly
    const legacy = JSON.stringify({
      version: 1,
      player: null,
      caseProgress: {},
      metrics: {},
      survey: { status: 'pending' },
      certification: {},
    });
    const parsedLegacy = parseStoreState(legacy);
    expect(parsedLegacy.quickCaseResults).toEqual({});
    expect(parsedLegacy.learningDiagnostics).toEqual([]);

    let state = createInitialStoreState();
    state = recordQuickCaseResultState(
      state,
      { spliceId: 'qs-10', correct: false, xpEarned: 35, durationSec: 45 },
      '2026-12-26T00:00:00Z',
    );
    state = recordLearningDiagnosticsState(state, [
      {
        id: 'splice:qs-10',
        source: 'quick_splice',
        sourceId: 'qs-10',
        sourceTitle: '1-Min Splice: HealthTech 2.4x Valuation Check',
        sourceHref: '/quick-cases?splice=qs-10',
        pillar: 'investment',
        prompt: 'What is the implied fair valuation?',
        selectedAnswer: '$38,000,000',
        correctAnswer: '$12,000,000',
        explanation: '5M x 2.4 = 12M.',
        improvementTip: 'Use the HealthTech 2.4x lab.',
        vocabTermIds: ['valuation_multiple'],
        recordedAtIso: '2026-12-26T00:00:00Z',
      },
    ]);

    const rankAfterMiss = getDetectiveRankSummary(
      state.caseProgress,
      state.quickCaseResults,
    );
    expect(rankAfterMiss.totalXp).toBe(35);

    const reportWithMistake = buildLearningProgressReport(state);
    expect(reportWithMistake.openMistakesCount).toBe(1);
    expect(reportWithMistake.improvementPlan.focusPillar).toBe('investment');
    expect(reportWithMistake.improvementPlan.priorityVocab[0]?.id).toBe(
      'valuation_multiple',
    );
    expect(reportWithMistake.improvementPlan.recommendedLab.title).toContain(
      'Hamilton Partners 2.4x',
    );

    // Solving correctly preserves best XP, clears mistake, and keeps best duration
    state = recordQuickCaseResultState(
      state,
      { spliceId: 'qs-10', correct: true, xpEarned: 145, durationSec: 22 },
      '2026-12-26T00:05:00Z',
    );
    state = recordLearningDiagnosticsState(state, [], ['splice:qs-10']);

    expect(state.quickCaseResults?.['qs-10']?.xpEarned).toBe(145);
    expect(state.quickCaseResults?.['qs-10']?.bestTimeSec).toBe(22);
    expect(state.quickCaseResults?.['qs-10']?.attempts).toBe(2);
    expect(buildLearningProgressReport(state).openMistakesCount).toBe(0);
    expect(
      getDetectiveRankSummary(state.caseProgress, state.quickCaseResults).totalXp,
    ).toBe(145);
  });

  it('renders Pre-Case Vocabulary BEFORE the case briefing hook with visible definitions', () => {
    const case01 = getCaseBySlug('case-01')!;
    render(
      React.createElement(
        PlayerProvider,
        null,
        React.createElement(
          AuthProvider,
          null,
          React.createElement(CaseRoomClient, { caseDef: case01 }),
        ),
      ),
    );

    const vocabHeading = screen.getByText(/key terms to know before you start/i);
    const briefingHook = screen.getByText(/jordan mercer checked their debit account/i);

    // Vocab heading must precede the case story hook in DOM order
    const relation = vocabHeading.compareDocumentPosition(briefingHook);
    expect(relation & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Plain-English definitions should be visible by default without hover
    expect(screen.getAllByText(/watch for:/i).length).toBeGreaterThanOrEqual(4);
  });

  it('renders LearningProgressReport empty state and populated mistake review cards', () => {
    const { unmount } = render(
      React.createElement(
        PlayerProvider,
        null,
        React.createElement(LearningProgressReport, null),
      ),
    );
    expect(screen.getByText(/no report entries yet/i)).toBeInTheDocument();
    unmount();

    let state = createInitialStoreState();
    state = recordQuickCaseResultState(
      state,
      { spliceId: 'qs-10', correct: false, xpEarned: 35, durationSec: 30 },
      '2026-12-26T00:00:00Z',
    );
    state = recordLearningDiagnosticsState(state, [
      {
        id: 'splice:qs-10',
        source: 'quick_splice',
        sourceId: 'qs-10',
        sourceTitle: '1-Min Splice: HealthTech 2.4x Valuation Check',
        sourceHref: '/quick-cases?splice=qs-10',
        pillar: 'investment',
        prompt: 'What is the implied fair valuation?',
        selectedAnswer: '$38,000,000',
        correctAnswer: '$12,000,000',
        explanation: '5M multiplied by 2.4 equals $12M.',
        improvementTip: 'Check the HealthTech 2.4x calculator first.',
        vocabTermIds: ['valuation_multiple'],
        recordedAtIso: '2026-12-26T00:00:00Z',
      },
    ]);
    saveStoreState(state);

    render(
      React.createElement(
        PlayerProvider,
        null,
        React.createElement(LearningProgressReport, null),
      ),
    );
    expect(screen.getByText(/what you got wrong \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText('$38,000,000')).toBeInTheDocument();
    expect(screen.getByText('$12,000,000')).toBeInTheDocument();
    expect(screen.getByText(/focus next: investment fraud/i)).toBeInTheDocument();
  });
});
