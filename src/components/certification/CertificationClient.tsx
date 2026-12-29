'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Printer,
  RotateCcw,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { BRAND_NAME, BRAND_TAGLINE, LOGO_ALT, LOGO_PATH } from '@/config/brand';
import { ALL_CASES } from '@/data/cases';
import {
  CERT_EXAM_QUESTIONS,
  CERT_HONOR_PLEDGE,
} from '@/data/certification/examQuestions';
import {
  CERT_PASSING_PERCENT,
  claimCertificateAdapter,
} from '@/lib/adapters/certAdapter';
import { mapCertTopicToDiagnosticPillar } from '@/lib/learningReport';
import {
  CASE_PASS_ACCURACY_PERCENT,
  getDetectiveRankSummary,
} from '@/lib/ranks';
import { recordLearningDiagnosticsState } from '@/lib/storage';
import type { IssuedCertificate, LearningDiagnosticEntry } from '@/types';

interface RemoteCertBanner {
  freeSlotsTotal: number;
  freeSlotsRemaining: number;
  stripeMode: 'live' | 'placeholder';
}

export function CertificationClient() {
  const { store, isHydrated, updateStore } = usePlayer();
  const { user: authUser } = useAuth();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [honorAgreed, setHonorAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedResult, setFailedResult] = useState<{
    scorePercent: number;
    missedTopics: string[];
  } | null>(null);
  const [issuedCert, setIssuedCert] = useState<IssuedCertificate | null>(null);
  const [remoteBanner, setRemoteBanner] = useState<RemoteCertBanner | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/certification')
      .then((res) => res.json())
      .then((data: Record<string, unknown>) => {
        if (
          data &&
          typeof data.freeSlotsRemaining === 'number' &&
          typeof data.freeSlotsTotal === 'number'
        ) {
          setRemoteBanner({
            freeSlotsTotal: data.freeSlotsTotal,
            freeSlotsRemaining: data.freeSlotsRemaining,
            stripeMode: data.stripeMode === 'live' ? 'live' : 'placeholder',
          });
        }
      })
      .catch(() => undefined);
  }, []);

  const rankSummary = useMemo(
    () =>
      isHydrated
        ? getDetectiveRankSummary(store.caseProgress)
        : getDetectiveRankSummary({}),
    [isHydrated, store.caseProgress],
  );

  const effectiveCert =
    issuedCert ?? (isHydrated ? store.certification.certificate ?? null : null);

  const freeSlotsRemaining =
    remoteBanner?.freeSlotsRemaining === 0
      ? 0
      : isHydrated
        ? store.certification.freeSlotsRemaining
        : 250;

  const freeSlotsTotal =
    remoteBanner?.freeSlotsTotal ??
    (isHydrated ? store.certification.freeSlotsTotal : 250);

  const alias =
    authUser?.fullName?.trim() ||
    authUser?.username ||
    (isHydrated && store.player?.alias
      ? store.player.alias
      : 'Guest Detective');

  const answeredCount = CERT_EXAM_QUESTIONS.filter((q) =>
    Boolean(answers[q.id]),
  ).length;
  const expertCount = CERT_EXAM_QUESTIONS.filter(
    (q) => q.difficulty === 'expert',
  ).length;
  const passingCount = Math.ceil(
    (CERT_EXAM_QUESTIONS.length * CERT_PASSING_PERCENT) / 100,
  );

  const handleSubmitExam = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const unanswered = CERT_EXAM_QUESTIONS.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      setErrorMsg(
        `Please answer all ${CERT_EXAM_QUESTIONS.length} graded questions before submitting (${unanswered.length} remaining).`,
      );
      return;
    }

    if (!honorAgreed) {
      setErrorMsg(
        'Please complete Bonus Question 41 (Academic Integrity & No-Cheating Agreement) before submitting your exam.',
      );
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    let correct = 0;
    const missedSet = new Set<string>();
    const newMistakes: LearningDiagnosticEntry[] = [];
    const resolvedIds: string[] = [];
    const nowIso = new Date().toISOString();

    for (const q of CERT_EXAM_QUESTIONS) {
      const diagId = `cert:${q.id}`;
      const chosenId = answers[q.id];
      if (chosenId === q.correctOptionId) {
        correct += 1;
        resolvedIds.push(diagId);
      } else {
        missedSet.add(q.topic.replace('_', ' '));
        const chosenOpt = q.options.find((o) => o.id === chosenId);
        const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
        newMistakes.push({
          id: diagId,
          source: 'certification',
          sourceId: q.id,
          sourceTitle: `Certification Exam (${q.difficulty === 'expert' ? 'Expert' : 'Standard'})`,
          sourceHref: '/certification',
          pillar: mapCertTopicToDiagnosticPillar(q.topic),
          prompt: q.prompt,
          selectedAnswer: chosenOpt?.text ?? 'No selection',
          correctAnswer: correctOpt?.text ?? 'Correct option',
          explanation: q.explanation,
          improvementTip:
            'Review this topic in the Learning Hub glossary and Equations Lab before retaking the exam.',
          vocabTermIds: [],
          recordedAtIso: nowIso,
        });
      }
    }

    const scorePercent = Math.round(
      (correct / CERT_EXAM_QUESTIONS.length) * 100,
    );

    if (scorePercent < CERT_PASSING_PERCENT) {
      await claimCertificateAdapter({ alias, scorePercent });
      updateStore((prev) =>
        recordLearningDiagnosticsState(prev, newMistakes, resolvedIds),
      );
      setFailedResult({
        scorePercent,
        missedTopics: Array.from(missedSet),
      });
      setSubmitting(false);
      return;
    }

    if (freeSlotsRemaining <= 0) {
      await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alias }),
      }).catch(() => undefined);
    }

    const res = await claimCertificateAdapter({ alias, scorePercent });
    if (res.ok && res.certificate) {
      setIssuedCert(res.certificate);
      setFailedResult(null);
      updateStore((prev) =>
        recordLearningDiagnosticsState(
          {
            ...prev,
            certification: res.status,
          },
          newMistakes,
          resolvedIds,
        ),
      );
    }
    setSubmitting(false);
  };

  const handleRetake = () => {
    setAnswers({});
    setHonorAgreed(false);
    setFailedResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Founder Banner */}
      <section className="no-print rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 shadow-[5px_5px_0_#282D2C] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-coral px-3 py-1 text-xs font-bold text-ink-charcoal">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Founder Track &bull; Free for First {freeSlotsTotal} Investigators</span>
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-ink-charcoal sm:text-4xl">
              Redtail Records Certification Exam
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-charcoal sm:text-base">
              Certificates are not handed out just for finishing a case. You must
              score <strong>{CERT_PASSING_PERCENT}%+</strong> ({passingCount} of{' '}
              {CERT_EXAM_QUESTIONS.length}) on this proctored forensic exam
              (including <strong>{expertCount} Expert Challenge</strong>{' '}
              questions) and complete Bonus Question {CERT_HONOR_PLEDGE.number}{' '}
              (no-cheating agreement).
            </p>
          </div>

          <div className="rounded-xl border-2 border-ink-charcoal bg-surface-cream px-5 py-3 text-center">
            <p className="text-xs font-bold text-brand-rust uppercase">
              Free Founder Slots Left
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-ink-charcoal">
              {freeSlotsRemaining}
            </p>
            <p className="text-[11px] font-semibold text-ink-charcoal/75">
              of {freeSlotsTotal} total
            </p>
          </div>
        </div>

        {/* Passing Scale & Case Readiness */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border-2 border-ink-charcoal bg-surface-cream p-4 text-xs sm:text-sm">
            <p className="flex items-center gap-1.5 font-display text-sm font-extrabold text-brand-rust uppercase">
              <Target className="h-4 w-4" aria-hidden="true" />
              <span>Certificate Passing Range</span>
            </p>
            <ul className="mt-2 space-y-1 text-xs text-ink-charcoal">
              <li>
                <strong>95%-100%:</strong> Distinguished Forensic Fox
              </li>
              <li>
                <strong>90%-94%:</strong> Master Financial Detective
              </li>
              <li>
                <strong>80%-89%:</strong> Certified Junior Investigator (Passing)
              </li>
              <li>
                <strong>Below 80%:</strong> Does not qualify (Retake required)
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-xl border-2 border-ink-charcoal bg-white p-4 text-xs sm:text-sm">
            <div>
              <p className="font-display text-sm font-extrabold text-ink-charcoal uppercase">
                Your Case Readiness ({CASE_PASS_ACCURACY_PERCENT}%+ Pass Standard)
              </p>
              <p className="mt-1 text-xs text-ink-charcoal/85">
                Cleared Cases: <strong>{rankSummary.clearedCasesCount}</strong> /{' '}
                {ALL_CASES.length} &bull; Rank:{' '}
                <strong className="text-brand-rust">{rankSummary.rankName}</strong>
              </p>
              <p className="mt-1 text-xs text-ink-charcoal/85">
                Certificate Name: <strong>{alias}</strong>
              </p>
            </div>
            <Link
              href="/cases"
              className="mt-3 inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-lg border border-ink-charcoal bg-surface-cream px-3 py-2 text-xs font-bold text-ink-charcoal hover:bg-brand-coral/40"
            >
              <span>Practice More Cases in Case HQ</span>
            </Link>
          </div>
        </div>

        {freeSlotsRemaining === 0 ? (
          <div className="mt-4 rounded-xl border-2 border-brand-rust bg-brand-rust/10 p-4 text-xs sm:text-sm">
            <p className="font-bold text-brand-rust">
              0 Free Founder Slots Remaining (Placeholder Stripe Checkout Active)
            </p>
            <p className="mt-1 text-ink-charcoal">
              All {freeSlotsTotal} free founder slots are filled. Submitting a
              passing exam uses the simulated local placeholder checkout ($19
              tier) until live Stripe keys are configured.
            </p>
          </div>
        ) : null}
      </section>

      {/* Issued Printable Certificate */}
      {effectiveCert ? (
        <section
          aria-label="Official Printable Certificate"
          className="preserve-paper certificate-print-area rounded-2xl border-4 border-ink-charcoal bg-white p-6 text-center shadow-[6px_6px_0_#CF5F32] sm:p-10"
        >
          <div className="mx-auto max-w-2xl space-y-4">
            <Image
              src={LOGO_PATH}
              alt={LOGO_ALT}
              width={96}
              height={96}
              className="mx-auto h-24 w-24 rounded-2xl border-2 border-ink-charcoal object-contain p-1"
            />
            <p className="text-xs font-bold tracking-widest text-brand-rust uppercase">
              Official Certificate of Financial &amp; Cyber Investigation
            </p>
            <h2 className="font-display text-3xl font-extrabold text-ink-charcoal sm:text-4xl">
              {BRAND_NAME}
            </h2>
            <p className="text-sm text-ink-charcoal/80">
              Presented with distinction to Detective
            </p>
            <p className="font-display text-3xl font-extrabold text-brand-primary">
              {effectiveCert.recipientAlias}
            </p>
            <p className="text-sm leading-relaxed text-ink-charcoal">
              For passing the {CERT_EXAM_QUESTIONS.length}-Question Financial
              Literacy &amp; Cybersecurity Forensic Exam (including{' '}
              {expertCount} Expert Challenges and the Academic Integrity Pledge)
              with a score of{' '}
              <strong className="font-mono">{effectiveCert.scorePercent}%</strong>{' '}
              and earning the rank of{' '}
              <strong>{effectiveCert.tierLabel}</strong>.
            </p>

            <div className="grid grid-cols-1 gap-3 border-t-2 border-surface-cream pt-4 text-xs text-ink-charcoal sm:grid-cols-3">
              <div>
                <span className="font-bold text-brand-rust">Certificate ID:</span>{' '}
                <span className="font-mono">{effectiveCert.id}</span>
              </div>
              <div>
                <span className="font-bold text-brand-rust">Issued:</span>{' '}
                {effectiveCert.issuedAtIso.slice(0, 10)}
              </div>
              <div>
                <span className="font-bold text-brand-rust">Track:</span>{' '}
                {effectiveCert.paymentMode === 'free_founder'
                  ? 'Free Founder Slot'
                  : 'Placeholder Checkout'}
              </div>
            </div>

            <p className="text-xs italic text-ink-charcoal/70">{BRAND_TAGLINE}</p>

            <div className="no-print flex flex-wrap justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-rust px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8B2F22]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Certificate</span>
              </button>
              <Link
                href="/cases"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-5 py-2.5 text-sm font-bold text-ink-charcoal"
              >
                <span>Back to Case HQ</span>
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Failure & Retake Banner */}
      {failedResult ? (
        <section
          role="alert"
          className="no-print rounded-2xl border-2 border-brand-rust bg-surface-paper p-6 shadow-[4px_4px_0_#A23A2A]"
        >
          <h2 className="font-display text-2xl font-extrabold text-brand-rust">
            Score: {failedResult.scorePercent}% (Below {CERT_PASSING_PERCENT}% Passing Score)
          </h2>
          <p className="mt-2 text-sm text-ink-charcoal">
            Review these topic areas in the{' '}
            <Link href="/learn" className="font-bold text-brand-rust underline">
              Learning Hub
            </Link>{' '}
            and try again: {failedResult.missedTopics.join(', ')}.
          </p>
          <button
            type="button"
            onClick={handleRetake}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-rust px-5 py-2.5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retake Exam</span>
          </button>
        </section>
      ) : null}

      {/* 40-Question Exam Form + Bonus Q41 Integrity Pledge */}
      {!effectiveCert ? (
        <form onSubmit={handleSubmitExam} noValidate className="no-print space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink-charcoal bg-surface-cream px-4 py-3 font-mono text-xs font-bold text-ink-charcoal sm:px-5 sm:text-sm">
            <span>
              Answered: {answeredCount} / {CERT_EXAM_QUESTIONS.length}
            </span>
            <span className="text-brand-rust">
              Expert Challenges: {expertCount}
            </span>
            <span>
              Question {CERT_HONOR_PLEDGE.number} Pledge:{' '}
              <strong
                className={
                  honorAgreed ? 'text-semantic-verified' : 'text-brand-rust'
                }
              >
                {honorAgreed ? 'Signed' : 'Pending'}
              </strong>
            </span>
          </div>

          {CERT_EXAM_QUESTIONS.map((q, idx) => {
            const isExpert = q.difficulty === 'expert';
            return (
              <fieldset
                key={q.id}
                role="radiogroup"
                aria-labelledby={`cert-q-${q.id}`}
                className={`rounded-2xl border-2 bg-surface-paper p-5 ${
                  isExpert
                    ? 'border-brand-rust shadow-[4px_4px_0_#A23A2A]'
                    : 'border-ink-charcoal shadow-[3px_3px_0_#282D2C]'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-ink-charcoal/80">
                    Question {idx + 1} of {CERT_EXAM_QUESTIONS.length}
                  </span>
                  {isExpert ? (
                    <span
                      data-testid="expert-challenge-badge"
                      className="inline-flex items-center rounded border border-brand-rust bg-brand-rust/10 px-2 py-0.5 font-stamp text-xs font-bold text-brand-rust"
                    >
                      Expert Challenge
                    </span>
                  ) : null}
                </div>
                <legend
                  id={`cert-q-${q.id}`}
                  className="font-display text-base font-extrabold text-ink-charcoal sm:text-lg"
                >
                  {idx + 1}. {q.prompt}
                </legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-ink-charcoal/25 bg-white px-3.5 py-2.5 text-sm hover:bg-surface-cream"
                    >
                      <input
                        type="radio"
                        name={`cert-${q.id}`}
                        value={opt.id}
                        checked={answers[q.id] === opt.id}
                        onChange={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="h-4 w-4 shrink-0 accent-brand-rust"
                      />
                      <span>{opt.text}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}

          <fieldset
            id="cert-q41-integrity"
            className={`rounded-2xl border-2 p-5 sm:p-6 ${
              honorAgreed
                ? 'border-semantic-verified bg-surface-paper shadow-[4px_4px_0_#2E6F40]'
                : 'border-brand-rust bg-surface-cream shadow-[4px_4px_0_#A23A2A]'
            }`}
          >
            <legend className="px-1 font-display text-base font-extrabold text-brand-rust sm:text-lg">
              {CERT_HONOR_PLEDGE.title}
            </legend>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-ink-charcoal">
              {CERT_HONOR_PLEDGE.statement}
            </p>
            <label
              htmlFor="cert-honor-pledge"
              className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border-2 border-ink-charcoal bg-white px-4 py-3 text-sm font-bold text-ink-charcoal hover:bg-surface-cream"
            >
              <input
                id="cert-honor-pledge"
                name="honorAgreed"
                type="checkbox"
                checked={honorAgreed}
                onChange={(event) => {
                  setHonorAgreed(event.target.checked);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="h-5 w-5 shrink-0 accent-brand-rust"
              />
              <span>{CERT_HONOR_PLEDGE.checkboxLabel}</span>
            </label>
          </fieldset>

          {errorMsg ? (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-xl border-2 border-brand-rust bg-brand-rust/10 px-4 py-3 text-sm font-bold text-brand-rust"
            >
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-charcoal sm:text-sm">
              <ShieldCheck className="h-5 w-5 text-brand-rust" aria-hidden="true" />
              <span>
                Candidate Alias: <strong>{alias}</strong>
              </span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-rust px-6 py-3 text-base font-bold text-white shadow-[3px_3px_0_#282D2C] hover:bg-[#8B2F22]"
            >
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>{submitting ? 'Grading Exam...' : 'Submit Exam & Claim Certificate'}</span>
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
