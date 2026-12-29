import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/',
}));
import { CaseAccessGuard } from '@/components/onboarding/CaseAccessGuard';
import { MinorSafeGate } from '@/components/onboarding/MinorSafeGate';
import { MinorSafeGateModal } from '@/components/onboarding/MinorSafeGateModal';
import { PlayerProvider, usePlayer } from '@/components/providers/PlayerProvider';
import {
  getPublicEnvStatus,
  getServerEnvCapabilities,
  isPlaceholderValue,
} from '@/config/env';
import {
  claimCertificateAdapter,
  getCertStatusAdapter,
} from '@/lib/adapters/certAdapter';
import { getDetectiveHintAdapter } from '@/lib/adapters/hintAdapter';
import { dispatchMetricEvent } from '@/lib/adapters/metricsAdapter';
import { submitSurveyAdapter } from '@/lib/adapters/surveyAdapter';
import {
  canTransitionToStage,
  caseRunReducer,
  createInitialCaseRunState,
  scoreCaseRun,
} from '@/lib/caseStateMachine';
import {
  DEFAULT_DETECTIVE_ALIAS,
  detectPiiInAlias,
  validateDetectiveOnboarding,
} from '@/lib/privacy';
import { calculateCaseScore } from '@/lib/scoring';
import {
  STORAGE_KEY,
  clearStoreState,
  createInitialStoreState,
  dismissSurveyState,
  loadStoreState,
  recordCaseCompletionState,
  recordCaseStartState,
  recordSurveyState,
  saveStoreState,
  shouldPromptPostCaseSurvey,
} from '@/lib/storage';
import type { CaseDefinition } from '@/types';

function createFixtureCase(): CaseDefinition {
  return {
    id: 'case-fixture-01',
    caseNumber: 1,
    slug: 'fixture-invoice-case',
    title: 'The Phantom Printer Invoice',
    difficulty: 1,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Billing Scheme'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 300,
    basePoints: 250,
    briefing: {
      hook: 'An unfamiliar supplier billed Maplewood Bookshop right before payday.',
      victimOrOrgName: 'Maplewood Bookshop (Fictional)',
      roleContext: 'Junior Forensic Auditor',
      objective: 'Verify whether the invoice matches a real delivery and approved vendor.',
      finnickTip: 'Check the bank routing digits and sender domain.',
    },
    documents: [
      {
        id: 'doc-inv-1',
        caseId: 'case-fixture-01',
        docType: 'invoice',
        title: 'Invoice #INV-902',
        issuedDate: '2026-10-12',
        issuer: 'Northstar Paper Supply',
        summary: 'Invoice requesting rush ACH transfer.',
        isCrucial: true,
        redFlags: [
          {
            id: 'rf-1',
            label: 'Altered routing number',
            explanation: 'Routing number differs from onboarded vendor record.',
            severity: 'high',
            points: 25,
          },
          {
            id: 'rf-2',
            label: 'Unapproved rush fee',
            explanation: 'Rush fee was never authorized on the PO.',
            severity: 'medium',
            points: 25,
          },
        ],
        crossRefIds: ['doc-ven-1'],
        vocabTermIds: ['invoice'],
        payload: {
          invoiceNumber: 'INV-902',
          vendorId: 'V-44',
          vendorName: 'Northstar Paper Supply',
          billTo: 'Maplewood Bookshop',
          issueDate: '2026-10-12',
          dueDate: '2026-10-13',
          paymentTerms: 'Due Immediately',
          bankRoutingNumber: '099999999',
          bankAccountMasked: '****8812',
          lineItems: [
            {
              description: 'Copy Paper Pallets',
              qty: 10,
              unitPrice: 120,
              total: 1200,
              flagId: 'rf-2',
            },
          ],
          subtotal: 1200,
          tax: 0,
          totalAmount: 1200,
        },
      },
      {
        id: 'doc-ven-1',
        caseId: 'case-fixture-01',
        docType: 'vendor_record',
        title: 'Approved Vendor Profile',
        issuedDate: '2026-01-15',
        issuer: 'Maplewood AP Desk',
        summary: 'Official onboarded vendor master file.',
        isCrucial: true,
        redFlags: [],
        crossRefIds: ['doc-inv-1'],
        vocabTermIds: ['vendor'],
        payload: {
          vendorId: 'V-44',
          legalName: 'Northstar Paper Supply LLC',
          contactName: 'Jordan Pine',
          contactEmail: 'billing@northstarpaper.example',
          phoneFictional: '555-0102',
          addressFictional: '100 Cedar Way, Oakville',
          taxIdMasked: '**-***4401',
          bankRoutingNumber: '021000021',
          bankAccountMasked: '****1104',
          onboardedDate: '2026-01-15',
          verifiedBy: 'S. Patel',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'doc-inv-1',
      docBId: 'doc-ven-1',
      prompt: 'Compare the invoice banking instructions against the vendor file.',
      mismatchField: 'bankRoutingNumber',
      explanation: 'The invoice replaced the verified routing number with an unknown account.',
      mismatchOptions: [
        { id: 'routing', label: 'Bank routing number mismatch' },
        { id: 'address', label: 'Warehouse ZIP typo' },
      ],
      correctMismatchOptionId: 'routing',
    },
    timelineEvents: [
      {
        id: 'ev-1',
        timestampIso: '2026-10-12T09:00:00Z',
        displayTime: '09:00 AM',
        label: 'Spoofed email arrives',
        sourceDocId: 'doc-inv-1',
        correctOrderIndex: 0,
      },
      {
        id: 'ev-2',
        timestampIso: '2026-10-12T09:15:00Z',
        displayTime: '09:15 AM',
        label: 'Fraudulent invoice uploaded',
        sourceDocId: 'doc-inv-1',
        correctOrderIndex: 1,
      },
    ],
    ipLoginTrail: [
      {
        id: 'ip-1',
        timestamp: '2026-10-12T08:55:00Z',
        usernameOrAccount: 'ap-clerk@maplewood.local',
        ipAddress: '198.51.100.42',
        claimedLocation: 'Oakville Office',
        deviceSummary: 'Desktop Chrome',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Normal office IP.',
      },
      {
        id: 'ip-2',
        timestamp: '2026-10-12T08:59:00Z',
        usernameOrAccount: 'ap-clerk@maplewood.local',
        ipAddress: '203.0.113.77',
        claimedLocation: 'Unknown Proxy',
        deviceSummary: 'Headless Script',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Impossible travel 4 minutes after office login.',
      },
    ],
    crucialEvidenceIds: ['doc-inv-1', 'doc-ven-1'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'A fake invoice swapped the vendor bank routing details.' },
          { id: 'b', text: 'A snowstorm delayed delivery.' },
        ],
        correctOptionId: 'a',
        explanation: 'Routing details were altered on the rush invoice.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'Vendor bank changes were accepted without out-of-band verification.' },
          { id: 'b', text: 'Paper shredders jammed.' },
        ],
        correctOptionId: 'a',
        explanation: 'Missing vendor verification allowed the swap.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Invoice INV-902 routing mismatch vs Approved Vendor Profile.' },
          { id: 'b', text: 'Holiday schedule.' },
        ],
        correctOptionId: 'a',
        explanation: 'Side-by-side comparison proves the routing discrepancy.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'An external BEC attacker using compromised portal access.' },
          { id: 'b', text: 'Warehouse forklift.' },
        ],
        correctOptionId: 'a',
        explanation: 'Malicious IP login bypassed MFA right before the invoice arrived.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'invoice_verification'],
    postCaseBreakdown: {
      whatOccurred: 'An attacker sent a fake invoice with altered bank routing numbers.',
      howItWorks: 'BEC scammers impersonate trusted suppliers and rush AP clerks.',
      businessPrevention: 'Verify any bank change via a known phone number on file.',
      onlineUserPrevention: 'Check sender domains and never rush wire transfers.',
    },
  };
}

describe('M1 Foundation Unit & Component Tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  describe('scoring.ts — calculateCaseScore', () => {
    it('computes exact perfect score (975 / 975, Master Forensic Fox, 3 stars)', () => {
      const result = calculateCaseScore({
        basePoints: 250,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 6,
        crossRefSolved: true,
        timelineSolved: true,
        ipTrailSolved: true,
        crucialMatches: 2,
        elapsedSec: 0,
        targetTimeSec: 300,
        mistakes: 0,
        totalRedFlags: 6,
        totalCrucialEvidence: 2,
      });

      expect(result.baseScore).toBe(250);
      expect(result.mechanicBonus).toBe(6 * 25 + 75 + 75 + 75);
      expect(result.crucialBonus).toBe(200);
      expect(result.timeBonus).toBe(150);
      expect(result.mistakePenalty).toBe(0);
      expect(result.totalScore).toBe(975);
      expect(result.maxPossibleScore).toBe(975);
      expect(result.rankTitle).toBe('Master Forensic Fox');
      expect(result.stars).toBe(3);
    });

    it('handles timeBonus boundaries (0s -> 150, target -> 25, > target -> 0)', () => {
      const atZero = calculateCaseScore({
        basePoints: 100,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 0,
        crossRefSolved: false,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 0,
        elapsedSec: 0,
        targetTimeSec: 200,
        mistakes: 0,
      });
      const atTarget = calculateCaseScore({
        basePoints: 100,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 0,
        crossRefSolved: false,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 0,
        elapsedSec: 200,
        targetTimeSec: 200,
        mistakes: 0,
      });
      const overTarget = calculateCaseScore({
        basePoints: 100,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 0,
        crossRefSolved: false,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 0,
        elapsedSec: 201,
        targetTimeSec: 200,
        mistakes: 0,
      });

      expect(atZero.timeBonus).toBe(150);
      expect(atTarget.timeBonus).toBe(25);
      expect(overTarget.timeBonus).toBe(0);
    });

    it('clamps negative scores to 0, guards totalQuestions === 0, and assigns Senior Investigator / Junior Sleuth ranks', () => {
      const clampedZero = calculateCaseScore({
        basePoints: 100,
        questionsCorrect: 0,
        totalQuestions: 0,
        redFlagsFound: 0,
        crossRefSolved: false,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 0,
        elapsedSec: 400,
        targetTimeSec: 300,
        mistakes: 10,
      });
      expect(clampedZero.baseScore).toBe(0);
      expect(clampedZero.totalScore).toBe(0);
      expect(Number.isNaN(clampedZero.totalScore)).toBe(false);
      expect(clampedZero.rankTitle).toBe('Junior Sleuth');
      expect(clampedZero.stars).toBe(1);

      const senior = calculateCaseScore({
        basePoints: 300,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 4,
        crossRefSolved: true,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 2,
        elapsedSec: 150,
        targetTimeSec: 300,
        mistakes: 0,
        totalRedFlags: 4,
        hasCrossRef: true,
        hasTimeline: true,
        hasIpTrail: true,
        totalCrucialEvidence: 2,
      });
      expect(senior.totalScore).toBeLessThanOrEqual(senior.maxPossibleScore);
      expect(senior.rankTitle).toBe('Senior Investigator');
      expect(senior.stars).toBe(2);
    });

    it('awards zero timeBonus for NaN, Infinity, or negative elapsedSec and aligns stars/rank with rounded accuracyPercent', () => {
      for (const badElapsed of [
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
        -10,
      ]) {
        const res = calculateCaseScore({
          basePoints: 250,
          questionsCorrect: 4,
          totalQuestions: 4,
          redFlagsFound: 0,
          crossRefSolved: false,
          timelineSolved: false,
          ipTrailSolved: false,
          crucialMatches: 0,
          elapsedSec: badElapsed,
          targetTimeSec: 300,
          mistakes: 0,
        });
        expect(res.timeBonus).toBe(0);
      }

      // 896 / 1000 -> accuracyPercent rounds to 90 -> must match 3 stars & Master Forensic Fox
      const exact896 = calculateCaseScore({
        basePoints: 850,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 0,
        crossRefSolved: false,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 0,
        elapsedSec: 208, // timeBonus = Math.round(150 * (92/300)) = 46 -> 850 + 46 = 896 / 1000
        targetTimeSec: 300,
        mistakes: 0,
        totalRedFlags: 0,
        hasCrossRef: false,
        hasTimeline: false,
        hasIpTrail: false,
        totalCrucialEvidence: 0,
      });
      expect(exact896.totalScore).toBe(896);
      expect(exact896.maxPossibleScore).toBe(1000);
      expect(exact896.accuracyPercent).toBe(90);
      expect(exact896.stars).toBe(3);
      expect(exact896.rankTitle).toBe('Master Forensic Fox');

      // 696 / 1000 -> accuracyPercent rounds to 70 -> must match 2 stars & Senior Investigator
      const boundary696 = calculateCaseScore({
        basePoints: 850,
        questionsCorrect: 4,
        totalQuestions: 4,
        redFlagsFound: 0,
        crossRefSolved: false,
        timelineSolved: false,
        ipTrailSolved: false,
        crucialMatches: 0,
        elapsedSec: 208,
        targetTimeSec: 300,
        mistakes: 10, // 850 + 46 - 200 = 696 / 1000
        totalRedFlags: 0,
        hasCrossRef: false,
        hasTimeline: false,
        hasIpTrail: false,
        totalCrucialEvidence: 0,
      });
      expect(boundary696.totalScore).toBe(696);
      expect(boundary696.maxPossibleScore).toBe(1000);
      expect(boundary696.accuracyPercent).toBe(70);
      expect(boundary696.stars).toBe(2);
      expect(boundary696.rankTitle).toBe('Senior Investigator');
    });
  });

  describe('caseStateMachine.ts — 5-stage transitions & mechanics', () => {
    it('enforces sequential stage gates, idempotent red flags, backward review, and scoring', () => {
      const caseDef = createFixtureCase();
      let state = createInitialCaseRunState(caseDef, 1000);

      // Cannot skip from briefing -> crucial_evidence_id
      expect(canTransitionToStage(state, 'crucial_evidence_id', caseDef).allowed).toBe(
        false,
      );

      // Advance briefing -> evidence_investigation
      state = caseRunReducer(state, { type: 'ADVANCE_STAGE' }, caseDef);
      expect(state.stage).toBe('evidence_investigation');

      // Cannot advance to crucial_evidence_id with 0 inspected documents
      expect(canTransitionToStage(state, 'crucial_evidence_id', caseDef).allowed).toBe(
        false,
      );

      // Inspect documents & spot red flag idempotently
      state = caseRunReducer(state, { type: 'INSPECT_DOCUMENT', docId: 'doc-inv-1' }, caseDef);
      state = caseRunReducer(state, { type: 'SPOT_RED_FLAG', flagId: 'rf-1' }, caseDef);
      state = caseRunReducer(state, { type: 'SPOT_RED_FLAG', flagId: 'rf-1' }, caseDef);
      expect(state.foundRedFlagIds).toEqual(['rf-1']);
      expect(state.mistakes).toBe(0);

      // Wrong click increments mistakes
      state = caseRunReducer(state, { type: 'RECORD_WRONG_CLICK' }, caseDef);
      expect(state.mistakes).toBe(1);

      // Verify timeline wrong then right
      state = caseRunReducer(
        state,
        { type: 'VERIFY_TIMELINE', orderedEventIds: ['ev-2', 'ev-1'] },
        caseDef,
      );
      expect(state.timelineSolved).toBe(false);
      expect(state.mistakes).toBe(2);

      state = caseRunReducer(
        state,
        { type: 'VERIFY_TIMELINE', orderedEventIds: ['ev-1', 'ev-2'] },
        caseDef,
      );
      expect(state.timelineSolved).toBe(true);

      // Verify IP trail & cross-ref
      state = caseRunReducer(
        state,
        { type: 'VERIFY_IP_TRAIL', selectedEntryIds: ['ip-2'] },
        caseDef,
      );
      expect(state.ipTrailSolved).toBe(true);

      state = caseRunReducer(
        state,
        {
          type: 'VERIFY_CROSS_REF',
          docAId: 'doc-inv-1',
          docBId: 'doc-ven-1',
          selectedMismatchOptionId: 'routing',
        },
        caseDef,
      );
      expect(state.crossRefSolved).toBe(true);

      // Advance to crucial_evidence_id
      state = caseRunReducer(state, { type: 'ADVANCE_STAGE' }, caseDef);
      expect(state.stage).toBe('crucial_evidence_id');

      // Backward review to briefing is allowed, and returning to crucial_evidence_id is allowed
      expect(canTransitionToStage(state, 'briefing', caseDef).allowed).toBe(true);
      state = caseRunReducer(state, { type: 'GO_TO_STAGE', targetStage: 'briefing' }, caseDef);
      expect(state.stage).toBe('briefing');
      expect(canTransitionToStage(state, 'crucial_evidence_id', caseDef).allowed).toBe(true);
      expect(canTransitionToStage(state, 'conclusion_score', caseDef).allowed).toBe(false);

      state = caseRunReducer(
        state,
        { type: 'GO_TO_STAGE', targetStage: 'crucial_evidence_id' },
        caseDef,
      );

      // Select & submit crucial evidence
      state = caseRunReducer(
        state,
        { type: 'TOGGLE_CRUCIAL_EVIDENCE', docId: 'doc-inv-1' },
        caseDef,
      );
      state = caseRunReducer(
        state,
        { type: 'TOGGLE_CRUCIAL_EVIDENCE', docId: 'doc-ven-1' },
        caseDef,
      );
      state = caseRunReducer(state, { type: 'SUBMIT_CRUCIAL_EVIDENCE' }, caseDef);
      expect(state.stage).toBe('investigator_questions');

      // Blocked from conclusion_score until all 4 questions + >=1 control selected
      expect(canTransitionToStage(state, 'conclusion_score', caseDef).allowed).toBe(false);

      for (const q of caseDef.questions) {
        state = caseRunReducer(
          state,
          { type: 'ANSWER_QUESTION', questionId: q.id, optionId: q.correctOptionId },
          caseDef,
        );
      }
      expect(canTransitionToStage(state, 'conclusion_score', caseDef).allowed).toBe(false);

      state = caseRunReducer(
        state,
        { type: 'TOGGLE_CONTROL', controlId: 'vendor_verification' },
        caseDef,
      );
      // Still blocked from ADVANCE_STAGE / GO_TO_STAGE until SUBMIT_QUESTIONS executes
      expect(canTransitionToStage(state, 'conclusion_score', caseDef).allowed).toBe(false);
      state = caseRunReducer(state, { type: 'ADVANCE_STAGE' }, caseDef);
      expect(state.stage).toBe('investigator_questions');
      expect(state.questionsSubmitted).toBe(false);

      state = caseRunReducer(state, { type: 'SUBMIT_QUESTIONS' }, caseDef);
      expect(state.stage).toBe('conclusion_score');
      expect(state.questionsSubmitted).toBe(true);

      const score = scoreCaseRun(state, caseDef);
      expect(score.totalScore).toBeGreaterThan(0);
      expect(score.totalScore).toBeLessThanOrEqual(score.maxPossibleScore);
    });

    it('blocks ADVANCE_STAGE mistake bypass and freezes score/mechanics during post-conclusion review', () => {
      const caseDef = createFixtureCase();
      let state = createInitialCaseRunState(caseDef, 1000);

      state = caseRunReducer(state, { type: 'ADVANCE_STAGE' }, caseDef);
      state = caseRunReducer(state, { type: 'INSPECT_DOCUMENT', docId: 'doc-inv-1' }, caseDef);
      state = caseRunReducer(state, { type: 'ADVANCE_STAGE' }, caseDef);
      state = caseRunReducer(state, { type: 'TOGGLE_CRUCIAL_EVIDENCE', docId: 'doc-inv-1' }, caseDef);
      state = caseRunReducer(state, { type: 'TOGGLE_CRUCIAL_EVIDENCE', docId: 'doc-ven-1' }, caseDef);
      state = caseRunReducer(state, { type: 'SUBMIT_CRUCIAL_EVIDENCE' }, caseDef);

      // Select one wrong answer and verify ADVANCE_STAGE / GO_TO_STAGE cannot skip SUBMIT_QUESTIONS
      for (const q of caseDef.questions) {
        const optionId = q.id === 'what_happened' ? 'b' : q.correctOptionId;
        state = caseRunReducer(
          state,
          { type: 'ANSWER_QUESTION', questionId: q.id, optionId },
          caseDef,
        );
      }
      state = caseRunReducer(
        state,
        { type: 'TOGGLE_CONTROL', controlId: 'vendor_verification' },
        caseDef,
      );

      state = caseRunReducer(
        state,
        { type: 'GO_TO_STAGE', targetStage: 'conclusion_score' },
        caseDef,
      );
      expect(state.stage).toBe('investigator_questions');

      state = caseRunReducer(state, { type: 'SUBMIT_QUESTIONS' }, caseDef);
      expect(state.stage).toBe('conclusion_score');
      expect(state.questionsSubmitted).toBe(true);
      expect(state.mistakes).toBe(1);

      const concludedScore = scoreCaseRun(state, caseDef);

      // Navigate back for read-only review and attempt score-mutating actions
      state = caseRunReducer(
        state,
        { type: 'GO_TO_STAGE', targetStage: 'evidence_investigation' },
        caseDef,
      );
      expect(state.stage).toBe('evidence_investigation');

      state = caseRunReducer(state, { type: 'SPOT_RED_FLAG', flagId: 'rf-1' }, caseDef);
      state = caseRunReducer(state, { type: 'RECORD_WRONG_CLICK' }, caseDef);
      state = caseRunReducer(
        state,
        {
          type: 'VERIFY_CROSS_REF',
          docAId: 'doc-inv-1',
          docBId: 'doc-ven-1',
          selectedMismatchOptionId: 'routing',
        },
        caseDef,
      );
      state = caseRunReducer(
        state,
        { type: 'VERIFY_TIMELINE', orderedEventIds: ['ev-1', 'ev-2'] },
        caseDef,
      );
      state = caseRunReducer(
        state,
        { type: 'VERIFY_IP_TRAIL', selectedEntryIds: ['ip-2'] },
        caseDef,
      );
      state = caseRunReducer(state, { type: 'MARK_EQUATION_SOLVED' }, caseDef);
      state = caseRunReducer(state, { type: 'TICK_TIMER', deltaSec: 120 }, caseDef);

      expect(state.foundRedFlagIds).toEqual([]);
      expect(state.crossRefSolved).toBe(false);
      expect(state.timelineSolved).toBe(false);
      expect(state.ipTrailSolved).toBe(false);
      expect(state.equationSolved).toBe(false);
      expect(state.mistakes).toBe(1);
      expect(state.elapsedSec).toBe(0);
      expect(scoreCaseRun(state, caseDef)).toEqual(concludedScore);
    });
  });

  describe('privacy.ts — minor-safe & zero-PII enforcement', () => {
    it('rejects unchecked ageConfirmed and defaults empty aliases to Guest Detective', () => {
      const rejected = validateDetectiveOnboarding({
        alias: 'FoxSleuth',
        ageConfirmed: false,
      });
      expect(rejected.valid).toBe(false);
      if (!rejected.valid) {
        expect(rejected.errorField).toBe('ageConfirmed');
      }

      const blankAlias = validateDetectiveOnboarding({
        alias: '   ',
        ageConfirmed: true,
      });
      expect(blankAlias).toEqual({
        valid: true,
        sanitizedAlias: DEFAULT_DETECTIVE_ALIAS,
      });
    });

    it('rejects emails and 7+ digit phone patterns while allowing safe detective aliases', () => {
      expect(detectPiiInAlias('kid@school.edu')).toBe('email');
      expect(detectPiiInAlias('name.com')).toBe('email');
      expect(detectPiiInAlias('555-123-4567')).toBe('phone');
      expect(detectPiiInAlias('+1 (800) 555-0199')).toBe('phone');
      expect(detectPiiInAlias('Detective007')).toBeNull();
      expect(detectPiiInAlias('Finnick_2026')).toBeNull();

      const emailBlocked = validateDetectiveOnboarding({
        alias: 'student@school.edu',
        ageConfirmed: true,
      });
      expect(emailBlocked.valid).toBe(false);

      const longAlias = validateDetectiveOnboarding({
        alias: '   SuperLongDetectiveAliasNameThatExceedsCap   ',
        ageConfirmed: true,
      });
      expect(longAlias.valid).toBe(true);
      expect(longAlias.sanitizedAlias.length).toBeLessThanOrEqual(24);
    });

    it('blocks control-char and zero-width domain bypasses plus expanded TLDs', () => {
      for (const sneakyAlias of [
        'alice\x07.com',
        'alice\u200B.com',
        'alice\uFEFF.org',
        'alice.info',
        'alice.me',
        'alice.xyz',
        'alice.ca',
        'alice.ai',
        'alice.gg',
        'alice.shop',
      ]) {
        expect(detectPiiInAlias(sneakyAlias)).toBe('email');
        const res = validateDetectiveOnboarding({
          alias: sneakyAlias,
          ageConfirmed: true,
        });
        expect(res.valid).toBe(false);
      }

      const validWithControl = validateDetectiveOnboarding({
        alias: 'Fox\x07Sleuth\u200B',
        ageConfirmed: true,
      });
      expect(validWithControl).toEqual({
        valid: true,
        sanitizedAlias: 'FoxSleuth',
      });
    });
  });

  describe('storage.ts — SSR guards, corruption fallback, replays & survey triggers', () => {
    it('handles SSR (window undefined) and corrupted localStorage safely', () => {
      vi.stubGlobal('window', undefined);
      expect(loadStoreState()).toEqual(createInitialStoreState());
      expect(saveStoreState(createInitialStoreState())).toBe(false);
      vi.unstubAllGlobals();

      window.localStorage.setItem(STORAGE_KEY, '{bad-json');
      expect(loadStoreState()).toEqual(createInitialStoreState());

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
      expect(loadStoreState()).toEqual(createInitialStoreState());
      clearStoreState();
    });

    it('preserves bestScore on replay and triggers one-time survey cleanly', () => {
      let state = createInitialStoreState();
      state = recordCaseStartState(state, 'case-01', '2026-11-26T00:00:00Z');
      state = recordCaseCompletionState(
        state,
        { caseId: 'case-01', score: 900, stars: 3, durationSec: 120 },
        '2026-11-26T00:02:00Z',
      );
      expect(shouldPromptPostCaseSurvey(state)).toBe(true);

      // Replay with lower score preserves 900
      state = recordCaseStartState(state, 'case-01', '2026-11-26T00:05:00Z');
      state = recordCaseCompletionState(
        state,
        { caseId: 'case-01', score: 700, stars: 2, durationSec: 180 },
        '2026-11-26T00:08:00Z',
      );
      expect(state.caseProgress['case-01']?.bestScore).toBe(900);
      expect(state.metrics.replayCount).toBe(1);

      // Snooze until 3 completions, then permanent submit
      state = dismissSurveyState(state, false);
      expect(shouldPromptPostCaseSurvey(state)).toBe(false);
      state = recordCaseCompletionState(state, {
        caseId: 'case-02',
        score: 800,
        stars: 2,
        durationSec: 100,
      });
      expect(shouldPromptPostCaseSurvey(state)).toBe(true);

      state = recordSurveyState(state, {
        funRating: 5,
        difficultyRating: 'Just Right',
        learnedSomething: 'Yes',
        wouldRecommend: 'Yes',
        wouldPlayMore: 'Yes',
        submittedAtIso: '2026-11-26T00:10:00Z',
      });
      expect(shouldPromptPostCaseSurvey(state)).toBe(false);
    });
  });

  describe('env.ts & local-fallback adapters', () => {
    it('detects placeholder env values and runs all 4 adapters in local-fallback mode', async () => {
      expect(isPlaceholderValue(undefined)).toBe(true);
      expect(isPlaceholderValue('')).toBe(true);
      expect(isPlaceholderValue('placeholder_api_base_url')).toBe(true);
      expect(isPlaceholderValue('pk_test_placeholder_stripe_publishable_key')).toBe(
        true,
      );
      expect(isPlaceholderValue('sk_live_real_key_12345')).toBe(false);

      expect(getPublicEnvStatus().mode).toBe('local-fallback');
      expect(getServerEnvCapabilities().mode).toBe('local-fallback');

      const metricRes = await dispatchMetricEvent({
        type: 'case_start',
        caseId: 'case-01',
      });
      expect(metricRes.mode).toBe('local-fallback');
      expect(metricRes.metrics.casesStarted).toBe(1);

      const hintRes = await getDetectiveHintAdapter({
        caseId: 'case-01',
        stage: 'evidence_investigation',
        remainingRedFlags: 2,
      });
      expect(hintRes.mode).toBe('local-fallback');
      expect(hintRes.hint).toContain('2 red-flag clues');

      const surveyRes = await submitSurveyAdapter({
        funRating: 5,
        difficultyRating: 'Just Right',
        learnedSomething: 'Yes',
        wouldRecommend: 'Yes',
        wouldPlayMore: 'Yes',
        submittedAtIso: '2026-11-26T00:15:00Z',
      });
      expect(surveyRes.survey.status).toBe('submitted');

      const failCert = await claimCertificateAdapter({
        alias: 'FinnickFan',
        scorePercent: 75,
      });
      expect(failCert.ok).toBe(false);

      const passCert = await claimCertificateAdapter({
        alias: 'FinnickFan',
        scorePercent: 92,
      });
      expect(passCert.ok).toBe(true);
      if (passCert.ok) {
        expect(passCert.status.freeSlotsRemaining).toBe(249);
        expect(passCert.certificate?.paymentMode).toBe('free_founder');
      }

      // Duplicate claim is idempotent and does not double-decrement freeSlotsRemaining
      const duplicateClaim = await claimCertificateAdapter({
        alias: 'FinnickFan',
        scorePercent: 95,
      });
      expect(duplicateClaim.ok).toBe(true);
      if (duplicateClaim.ok && passCert.ok) {
        expect(duplicateClaim.status.freeSlotsRemaining).toBe(249);
        expect(duplicateClaim.status.claimedCount).toBe(1);
        expect(duplicateClaim.certificate?.id).toBe(passCert.certificate?.id);
      }

      // Test 0 free slots clean placeholder Stripe checkout simulation for a fresh claimant
      const store = loadStoreState();
      saveStoreState({
        ...store,
        certification: {
          ...store.certification,
          freeSlotsRemaining: 0,
          passed: false,
          certificate: undefined,
        },
      });
      const post250 = await claimCertificateAdapter({
        alias: 'LateJoiner',
        scorePercent: 88,
      });
      expect(post250.ok).toBe(true);
      if (post250.ok) {
        expect(post250.checkoutSimulation?.mode).toBe('placeholder');
        expect(post250.certificate?.paymentMode).toBe('stripe_placeholder');
      }
      const statusRes = await getCertStatusAdapter();
      expect(statusRes.status.stripeMode).toBe('placeholder');
    });
  });

  describe('MinorSafeGate & CaseAccessGuard components', () => {
    it('blocks protected Case HQ content until 13+ checkbox is confirmed and blocks PII aliases', () => {
      render(
        React.createElement(
          PlayerProvider,
          null,
          React.createElement(
            CaseAccessGuard,
            null,
            React.createElement('div', null, 'UNLOCKED_CASE_HQ_CONTENT'),
          ),
        ),
      );

      expect(screen.queryByText('UNLOCKED_CASE_HQ_CONTENT')).not.toBeInTheDocument();

      // Verify zero email/phone/address input fields exist
      const inputs = document.querySelectorAll('input');
      for (const input of inputs) {
        expect(input.type).not.toBe('email');
        expect(input.type).not.toBe('tel');
      }

      // Attempt submit without checking checkbox
      fireEvent.click(screen.getByRole('button', { name: /enter case hq/i }));
      expect(screen.getByRole('alert')).toHaveTextContent(/i confirm/i);
      expect(screen.queryByText('UNLOCKED_CASE_HQ_CONTENT')).not.toBeInTheDocument();

      // Check 13+ confirmation, enter an email -> blocked
      fireEvent.click(screen.getByLabelText(/i confirm\./i));
      fireEvent.change(screen.getByLabelText(/optional detective alias/i), {
        target: { value: 'kid@school.edu' },
      });
      fireEvent.click(screen.getByRole('button', { name: /enter case hq/i }));
      expect(screen.getByRole('alert')).toHaveTextContent(/do not enter an email/i);
      expect(screen.queryByText('UNLOCKED_CASE_HQ_CONTENT')).not.toBeInTheDocument();

      // Clear alias -> defaults to Guest Detective & unlocks Case HQ
      fireEvent.change(screen.getByLabelText(/optional detective alias/i), {
        target: { value: '' },
      });
      fireEvent.click(screen.getByRole('button', { name: /enter case hq/i }));
      expect(screen.getByText('UNLOCKED_CASE_HQ_CONTENT')).toBeInTheDocument();
      expect(loadStoreState().player?.alias).toBe(DEFAULT_DETECTIVE_ALIAS);
    });

    it('renders MinorSafeGate standalone cleanly', () => {
      const onSuccess = vi.fn();
      render(
        React.createElement(
          PlayerProvider,
          null,
          React.createElement(MinorSafeGate, { onSuccess }),
        ),
      );
      fireEvent.change(screen.getByLabelText(/optional detective alias/i), {
        target: { value: 'FoxSleuth_7' },
      });
      fireEvent.click(screen.getByLabelText(/i confirm\./i));
      fireEvent.click(screen.getByRole('button', { name: /enter case hq/i }));
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    it('closes MinorSafeGateModal when pressing Escape', () => {
      function ModalHarness() {
        const { openGateModal } = usePlayer();
        return React.createElement(
          React.Fragment,
          null,
          React.createElement(
            'button',
            { type: 'button', onClick: () => openGateModal() },
            'Open Modal',
          ),
          React.createElement(MinorSafeGateModal, null),
        );
      }

      render(
        React.createElement(
          PlayerProvider,
          null,
          React.createElement(ModalHarness, null),
        ),
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Open Modal' }));
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('Programmatic Prohibition Scan', () => {
    it('contains zero references to the prohibited external domain anywhere in project files', () => {
      const projectRoot = process.cwd();
      const forbiddenPattern = new RegExp('phar' + '0s', 'i');
      const skipDirs = new Set([
        'node_modules',
        '.next',
        '.git',
        'playwright-report',
        'test-results',
        'coverage',
      ]);
      const binaryExts = new Set([
        '.jpg',
        '.jpeg',
        '.png',
        '.webp',
        '.gif',
        '.ico',
        '.woff',
        '.woff2',
        '.ttf',
      ]);

      const violations: string[] = [];

      function walk(dir: string) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          if (skipDirs.has(entry.name)) continue;
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(fullPath);
            continue;
          }
          const ext = path.extname(entry.name).toLowerCase();
          if (binaryExts.has(ext)) continue;
          if (entry.name === 'package-lock.json') continue;

          const content = fs.readFileSync(fullPath, 'utf8');
          if (forbiddenPattern.test(content)) {
            violations.push(path.relative(projectRoot, fullPath));
          }
        }
      }

      walk(projectRoot);
      expect(violations).toEqual([]);
    });
  });
});
