import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GET as getCert, POST as postCert } from '@/app/api/certification/route';
import { POST as postCheckout } from '@/app/api/checkout/route';
import { GET as getHealth } from '@/app/api/health/route';
import { POST as postHint } from '@/app/api/hint/route';
import { GET as getMetrics, POST as postMetrics } from '@/app/api/metrics/route';
import { POST as postSurvey } from '@/app/api/survey/route';
import { ALL_CASES, getCaseById, getCaseBySlug } from '@/data/cases';
import { CASE_MODE_MAP, SUSPECT_INTERROGATIONS } from '@/data/cases/caseModes';
import {
  CERT_EXAM_QUESTIONS,
  CERT_HONOR_PLEDGE,
} from '@/data/certification/examQuestions';
import {
  CYBER_ATTACK_VECTORS,
  EVIDENCE_DOC_GUIDE,
} from '@/data/curriculum/cyberGuide';
import { ACCOUNTING_EQUATIONS } from '@/data/curriculum/equations';
import { INTERNAL_CONTROLS } from '@/data/curriculum/internalControls';
import { VOCAB_TERMS } from '@/data/curriculum/vocabTerms';
import {
  clearCaseDraft,
  computeCaseProgressPercent,
  loadCaseDraft,
  saveCaseDraft,
} from '@/lib/caseDraftStorage';
import { createInitialCaseRunState } from '@/lib/caseStateMachine';
import { getDetectiveRankSummary, isCaseClearedPassing } from '@/lib/ranks';
import { calculateCaseScore } from '@/lib/scoring';
import {
  EVIDENCE_DOC_TYPES,
  INTERNAL_CONTROL_IDS,
  type CyberVector,
  type DifficultyTier,
  type EvidenceDocType,
  type FraudPillar,
} from '@/types';

const FICTIONAL_IP_REGEX =
  /^(192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)/;

describe('Curriculum, 50 Cases, Zero-Overlap, Ranks, Drafts, API Routes & Prohibition Audit', () => {
  it('delivers all 50 unique zero-overlap cases spanning all 3 tiers, 3 pillars, 5 cyber vectors, and 12 document types', () => {
    expect(ALL_CASES).toHaveLength(50);

    const ids = new Set<string>();
    const slugs = new Set<string>();
    const titles = new Set<string>();
    const victims = new Set<string>();
    const docIds = new Set<string>();
    const flagIds = new Set<string>();
    const tiers = new Set<DifficultyTier>();
    const pillars = new Set<FraudPillar>();
    const vectors = new Set<CyberVector>();
    const docTypes = new Set<EvidenceDocType>();

    for (let i = 0; i < ALL_CASES.length; i += 1) {
      const c = ALL_CASES[i]!;
      expect(c.caseNumber).toBe(i + 1);
      expect(c.id).toBe(`case-${String(i + 1).padStart(2, '0')}`);
      expect(c.slug).toBe(c.id);
      expect(getCaseBySlug(c.slug)?.id).toBe(c.id);
      expect(getCaseById(c.id)?.slug).toBe(c.slug);

      ids.add(c.id);
      slugs.add(c.slug);
      titles.add(c.title.trim().toLowerCase());
      victims.add(c.briefing.victimOrOrgName.trim().toLowerCase());
      tiers.add(c.difficulty);
      pillars.add(c.fraudPillar);
      c.cyberVectors.forEach((v) => vectors.add(v));

      expect(c.documents.length).toBeGreaterThanOrEqual(3);
      let totalRedFlags = 0;
      for (const doc of c.documents) {
        expect(docIds.has(doc.id), `Duplicate doc id ${doc.id}`).toBe(false);
        docIds.add(doc.id);
        docTypes.add(doc.docType);
        totalRedFlags += doc.redFlags.length;
        for (const flag of doc.redFlags) {
          expect(flagIds.has(flag.id), `Duplicate flag id ${flag.id}`).toBe(false);
          flagIds.add(flag.id);
        }
      }
      expect(totalRedFlags).toBeGreaterThanOrEqual(2);

      expect(c.crucialEvidenceIds.length).toBeGreaterThanOrEqual(1);
      for (const cid of c.crucialEvidenceIds) {
        expect(c.documents.some((d) => d.id === cid)).toBe(true);
      }

      expect(c.crossReferencePair).toBeDefined();
      expect(c.crossReferencePair?.docAId).not.toBe(c.crossReferencePair?.docBId);
      expect(c.documents.some((d) => d.id === c.crossReferencePair?.docAId)).toBe(true);
      expect(c.documents.some((d) => d.id === c.crossReferencePair?.docBId)).toBe(true);

      expect(c.timelineEvents.length).toBeGreaterThanOrEqual(3);
      expect(c.ipLoginTrail.length).toBeGreaterThanOrEqual(2);
      expect(c.ipLoginTrail.some((e) => e.isMalicious)).toBe(true);
      for (const entry of c.ipLoginTrail) {
        expect(FICTIONAL_IP_REGEX.test(entry.ipAddress)).toBe(true);
      }

      expect(c.questions.map((q) => q.prompt)).toEqual([
        'What happened?',
        'How did it happen?',
        'What evidence supports your conclusion?',
        'Who or what did it?',
      ]);

      expect(c.recommendedControlIds.length).toBeGreaterThanOrEqual(1);
      for (const ctrlId of c.recommendedControlIds) {
        expect(INTERNAL_CONTROL_IDS).toContain(ctrlId);
      }
      expect(c.postCaseBreakdown.whatOccurred.length).toBeGreaterThan(10);
      expect(c.postCaseBreakdown.howItWorks.length).toBeGreaterThan(10);
      expect(c.postCaseBreakdown.businessPrevention.length).toBeGreaterThan(10);
      expect(c.postCaseBreakdown.onlineUserPrevention.length).toBeGreaterThan(10);
    }

    expect(ids.size).toBe(50);
    expect(slugs.size).toBe(50);
    expect(titles.size).toBe(50);
    expect(victims.size).toBe(50);
    expect(tiers.size).toBe(3);
    expect(pillars.size).toBe(3);
    expect(vectors.size).toBe(5);
    expect(docTypes.size).toBe(EVIDENCE_DOC_TYPES.length);

    // Every case configured for suspect_interrogation mode has a valid 3+ suspect script with 1 liar
    for (const c of ALL_CASES) {
      if (CASE_MODE_MAP[c.id] === 'suspect_interrogation') {
        const spec = SUSPECT_INTERROGATIONS[c.id];
        expect(spec, `Missing SUSPECT_INTERROGATIONS for ${c.id}`).toBeDefined();
        expect(spec!.suspects.length).toBeGreaterThanOrEqual(3);
        expect(spec!.suspects.filter((s) => s.isLying)).toHaveLength(1);
      }
    }
  });

  it('awards +100 XP when Math Audit (equationCheck) is solved and computes ranks & mid-case drafts', () => {
    const withMath = calculateCaseScore({
      basePoints: 400,
      questionsCorrect: 4,
      totalQuestions: 4,
      redFlagsFound: 2,
      crossRefSolved: true,
      timelineSolved: true,
      ipTrailSolved: true,
      equationSolved: true,
      crucialMatches: 2,
      elapsedSec: 0,
      targetTimeSec: 300,
      mistakes: 0,
      totalRedFlags: 2,
      hasCrossRef: true,
      hasTimeline: true,
      hasIpTrail: true,
      hasEquationCheck: true,
      totalCrucialEvidence: 2,
    });
    expect(withMath.mechanicBonus).toBe(2 * 25 + 75 + 75 + 75 + 100);
    expect(withMath.maxPossibleScore).toBe(400 + 375 + 200 + 150);

    const case01 = getCaseBySlug('case-01')!;
    const init = createInitialCaseRunState(case01, 1000);
    expect(computeCaseProgressPercent(case01, null)).toBe(0);

    saveCaseDraft('case-01', {
      state: { ...init, stage: 'crucial_evidence_id' },
      activeDocIndex: 1,
      selectedIpIds: ['c01-ip-2'],
      updatedAtIso: '2026-12-01T00:00:00Z',
    });
    const loaded = loadCaseDraft('case-01');
    expect(loaded?.activeDocIndex).toBe(1);
    expect(computeCaseProgressPercent(case01, loaded)).toBe(75);
    clearCaseDraft('case-01');
    expect(loadCaseDraft('case-01')).toBeNull();

    const rank = getDetectiveRankSummary({
      'case-01': {
        caseId: 'case-01',
        status: 'completed',
        currentStage: 'conclusion_score',
        bestScore: 1600,
        lastScore: 1600,
        bestStars: 3,
        bestAccuracyPercent: 92,
        passed: true,
        attempts: 1,
        completions: 1,
        replays: 0,
        lastDurationSec: 100,
        bestDurationSec: 100,
        lastPlayedAtIso: '2026-12-01T00:00:00Z',
      },
      'case-02': {
        caseId: 'case-02',
        status: 'completed',
        currentStage: 'conclusion_score',
        bestScore: 300,
        lastScore: 300,
        bestStars: 1,
        bestAccuracyPercent: 55,
        passed: false,
        attempts: 1,
        completions: 1,
        replays: 0,
        lastDurationSec: 200,
        bestDurationSec: 200,
        lastPlayedAtIso: '2026-12-01T00:05:00Z',
      },
    });
    expect(rank.rankName).toBe('Street Sleuth');
    expect(rank.clearedCasesCount).toBe(1);
    expect(isCaseClearedPassing({
      caseId: 'case-02',
      status: 'completed',
      currentStage: 'conclusion_score',
      bestScore: 300,
      lastScore: 300,
      bestStars: 1,
      bestAccuracyPercent: 55,
      passed: false,
      attempts: 1,
      completions: 1,
      replays: 0,
      lastDurationSec: 200,
      bestDurationSec: 200,
      lastPlayedAtIso: '2026-12-01T00:05:00Z',
    })).toBe(false);
  });

  it('covers all 20+ financial/forensic terms, 12 evidence types, 2 equations, 10 controls, 5 cyber vectors, and 40 cert questions (5 expert) plus Q41 pledge', () => {
    expect(VOCAB_TERMS.length).toBeGreaterThanOrEqual(20);
    expect(EVIDENCE_DOC_GUIDE).toHaveLength(12);
    expect(ACCOUNTING_EQUATIONS).toHaveLength(2);
    expect(INTERNAL_CONTROLS).toHaveLength(10);
    expect(CYBER_ATTACK_VECTORS).toHaveLength(5);
    expect(CERT_EXAM_QUESTIONS).toHaveLength(40);
    expect(CERT_EXAM_QUESTIONS.filter((q) => q.difficulty === 'standard')).toHaveLength(35);
    expect(CERT_EXAM_QUESTIONS.filter((q) => q.difficulty === 'expert')).toHaveLength(5);

    const uniqueIds = new Set(CERT_EXAM_QUESTIONS.map((q) => q.id));
    expect(uniqueIds.size).toBe(40);
    for (const q of CERT_EXAM_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      const optIds = new Set(q.options.map((o) => o.id));
      expect(optIds.size).toBe(4);
      expect(optIds.has(q.correctOptionId)).toBe(true);
      expect(q.explanation.trim().length).toBeGreaterThan(10);
    }

    expect(CERT_HONOR_PLEDGE.number).toBe(41);
    expect(CERT_HONOR_PLEDGE.statement.length).toBeGreaterThan(40);
  });

  it('executes all 6 API route handlers cleanly in local-fallback mode with HTTP 200', async () => {
    const healthRes = await getHealth();
    expect(healthRes.status).toBe(200);

    const metricsGet = await getMetrics();
    expect(metricsGet.status).toBe(200);

    const metricsPost = await postMetrics(
      new Request('http://localhost/api/metrics', {
        method: 'POST',
        body: JSON.stringify({ event: 'case_start', email: 'drop@me.example' }),
      }),
    );
    expect(metricsPost.status).toBe(200);

    const surveyPost = await postSurvey(
      new Request('http://localhost/api/survey', {
        method: 'POST',
        body: JSON.stringify({ funRating: 5 }),
      }),
    );
    expect(surveyPost.status).toBe(200);

    const certGet = await getCert();
    expect(certGet.status).toBe(200);

    const certPost = await postCert(
      new Request('http://localhost/api/certification', {
        method: 'POST',
        body: JSON.stringify({ alias: 'TestFox', scorePercent: 93 }),
      }),
    );
    expect(certPost.status).toBe(200);

    const checkoutPost = await postCheckout(
      new Request('http://localhost/api/checkout', {
        method: 'POST',
        body: JSON.stringify({ alias: 'TestFox' }),
      }),
    );
    expect(checkoutPost.status).toBe(200);

    const hintPost = await postHint(
      new Request('http://localhost/api/hint', {
        method: 'POST',
        body: JSON.stringify({ caseId: 'case-01', stage: 'evidence_investigation' }),
      }),
    );
    expect(hintPost.status).toBe(200);
    const hintJson = (await hintPost.json()) as { ok: boolean; hint: string };
    expect(hintJson.ok).toBe(true);
    expect(hintJson.hint.length).toBeGreaterThan(10);
  });

  it('contains zero prohibited external domain references across src/ and README.md', () => {
    const banned = ['p', 'h', 'a', 'r', '0', 's'].join('');
    const root = process.cwd();

    const scan = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scan(full);
        } else if (/\.(ts|tsx|css|md|mjs)$/.test(entry.name)) {
          const text = fs.readFileSync(full, 'utf8').toLowerCase();
          expect(text, `Found prohibited token in ${full}`).not.toContain(banned);
        }
      }
    };

    scan(path.join(root, 'src'));
    const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8').toLowerCase();
    expect(readme).not.toContain(banned);
  });
});
