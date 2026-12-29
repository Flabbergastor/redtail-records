'use client';

import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Clock,
  FileSearch,
  Flag,
  Flame,
  Gavel,
  HelpCircle,
  Lightbulb,
  Network,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Star,
  Target,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { PostCaseSurveyModal } from '@/components/survey/PostCaseSurveyModal';
import {
  ALL_CASES,
  DOC_TYPE_LABELS,
} from '@/data/cases';
import {
  INVESTIGATION_MODE_META,
  getCaseInvestigationMode,
  getCaseSuspectInterrogation,
} from '@/data/cases/caseModes';
import { INTERNAL_CONTROLS } from '@/data/curriculum/internalControls';
import { dispatchMetricEvent } from '@/lib/adapters/metricsAdapter';
import { recordHardcoreClear } from '@/lib/cosmetics';
import {
  clearCaseDraft,
  loadCaseDraft,
  saveCaseDraft,
} from '@/lib/caseDraftStorage';
import {
  INVESTIGATION_STAGES,
  caseRunReducer,
  createInitialCaseRunState,
  scoreCaseRun,
  type CaseRunState,
} from '@/lib/caseStateMachine';
import {
  isSfxMuted,
  playCaseClosed,
  playClueFound,
  playComboFanfare,
  playMechanicSolved,
  playStageAdvance,
  playStampSlam,
  playUiClick,
  playWrongGuess,
  setSfxMuted,
} from '@/lib/gameAudio';
import {
  getDetectiveRankSummary,
  CASE_PASS_ACCURACY_PERCENT,
  getArcadeGrade,
} from '@/lib/ranks';
import { AnnotatedVocabText } from '@/components/ui/VocabHoverPreview';
import { getCaseVocabTerms } from '@/lib/caseVocab';
import {
  recordLearningDiagnosticsState,
  shouldPromptPostCaseSurvey,
} from '@/lib/storage';
import type {
  CaseDefinition,
  InvestigationStage,
  LearningDiagnosticEntry,
} from '@/types';
import { CaseVocabCard } from './CaseVocabCard';
import { CrossReferencePanel } from './CrossReferencePanel';
import { EquationLabPanel } from './EquationLabPanel';
import { EvidenceDocumentRenderer } from './EvidenceDocumentRenderer';
import { FinnickCommsBox, type FinnickMood } from './FinnickCommsBox';
import {
  FloatingScorePopups,
  type ScorePopupItem,
} from './FloatingScorePopups';
import { IpTrailPanel } from './IpTrailPanel';
import { SuspectStatementsPanel } from './SuspectStatementsPanel';
import { TimelinePanel } from './TimelinePanel';

type ToolMode = 'single' | 'compare' | 'timeline' | 'ip' | 'equation' | 'suspects';

const STAGE_LABELS: Record<InvestigationStage, string> = {
  briefing: '1. Briefing',
  evidence_investigation: '2. Evidence',
  crucial_evidence_id: '3. Crucial ID',
  investigator_questions: '4. Questions',
  conclusion_score: '5. Conclusion',
};

const MAX_SHIELDS = 5;
const HARDCORE_SHIELDS = 2;
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

function getUrlHardcoreSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('mode') === 'hardcore';
}

function subscribeNoop(): () => void {
  return () => {};
}

function getServerFalse(): boolean {
  return false;
}

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function CaseRoomClient({ caseDef }: { caseDef: CaseDefinition }) {
  const { store, isHydrated, updateStore } = usePlayer();
  const [runState, setRunState] = useState<CaseRunState>(() => {
    const saved = loadCaseDraft(caseDef.id);
    if (saved && saved.state.stage !== 'conclusion_score') {
      return {
        ...saved.state,
        suspectSolved: saved.state.suspectSolved ?? false,
      };
    }
    return createInitialCaseRunState(caseDef);
  });
  const [activeDocIndex, setActiveDocIndex] = useState(() => {
    const saved = loadCaseDraft(caseDef.id);
    return saved && saved.state.stage !== 'conclusion_score'
      ? saved.activeDocIndex
      : 0;
  });
  const [selectedIpIds, setSelectedIpIds] = useState<string[]>(() => {
    const saved = loadCaseDraft(caseDef.id);
    return saved && saved.state.stage !== 'conclusion_score'
      ? saved.selectedIpIds
      : [];
  });
  const [resumedBanner, setResumedBanner] = useState(() => {
    const saved = loadCaseDraft(caseDef.id);
    return Boolean(saved && saved.state.stage !== 'conclusion_score');
  });

  const [toolMode, setToolMode] = useState<ToolMode>('single');
  const [hintText, setHintText] = useState<string | null>(null);
  const [vocabOpen, setVocabOpen] = useState(false);
  const caseVocab = useMemo(() => getCaseVocabTerms(caseDef), [caseDef]);
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [surveyBanner, setSurveyBanner] = useState<string | null>(null);
  const [runNonce, setRunNonce] = useState(0);
  const [streak, setStreak] = useState(0);
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [popups, setPopups] = useState<ScorePopupItem[]>([]);
  const [isShaking, setIsShaking] = useState(false);

  const urlHardcore = useSyncExternalStore(
    subscribeNoop,
    getUrlHardcoreSnapshot,
    getServerFalse,
  );
  const [hardcoreOverride, setHardcoreOverride] = useState<boolean | null>(null);
  const hardcoreMode = hardcoreOverride ?? urlHardcore;

  const startedMetricKeyRef = useRef<string | null>(null);
  const completedMetricKeyRef = useRef<string | null>(null);
  const popupCounterRef = useRef(0);

  const pushPopup = (text: string, tone: ScorePopupItem['tone']) => {
    popupCounterRef.current += 1;
    const id = `pop-${popupCounterRef.current}`;
    setPopups((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((item) => item.id !== id));
    }, 1100);
  };

  const triggerShake = () => {
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 360);
  };

  useEffect(() => {
    const key = `${caseDef.id}:${runNonce}`;
    if (startedMetricKeyRef.current === key) return;
    startedMetricKeyRef.current = key;
    if (!resumedBanner) {
      void dispatchMetricEvent({ type: 'case_start', caseId: caseDef.id });
    }
  }, [caseDef.id, runNonce, resumedBanner]);

  useEffect(() => {
    if (runState.stage === 'conclusion_score' || runState.questionsSubmitted) {
      clearCaseDraft(caseDef.id);
      return;
    }
    saveCaseDraft(caseDef.id, {
      state: runState,
      activeDocIndex,
      selectedIpIds,
      updatedAtIso: new Date().toISOString(),
    });
  }, [caseDef.id, runState, activeDocIndex, selectedIpIds]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRunState((prev) =>
        caseRunReducer(prev, { type: 'TICK_TIMER', deltaSec: 1 }, caseDef),
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [caseDef]);

  const totalRedFlags = useMemo(
    () => caseDef.documents.reduce((sum, d) => sum + d.redFlags.length, 0),
    [caseDef],
  );

  const scoreBreakdown = useMemo(
    () => scoreCaseRun(runState, caseDef),
    [runState, caseDef],
  );

  const rankSummary = useMemo(
    () =>
      isHydrated
        ? getDetectiveRankSummary(store.caseProgress)
        : getDetectiveRankSummary({}),
    [isHydrated, store.caseProgress],
  );

  const nextCase = useMemo(() => {
    const idx = ALL_CASES.findIndex((c) => c.id === caseDef.id);
    return idx >= 0 && idx + 1 < ALL_CASES.length ? ALL_CASES[idx + 1] : null;
  }, [caseDef.id]);

  const investigationMode = useMemo(
    () => getCaseInvestigationMode(caseDef.id),
    [caseDef.id],
  );
  const modeMeta = INVESTIGATION_MODE_META[investigationMode];
  const suspectSpec = useMemo(
    () => getCaseSuspectInterrogation(caseDef.id),
    [caseDef.id],
  );

  const gadgetCount = useMemo(() => {
    let count = 0;
    if (caseDef.crossReferencePair) count += 1;
    if (caseDef.timelineEvents.length > 0) count += 1;
    if (caseDef.ipLoginTrail.length > 0) count += 1;
    if (caseDef.equationCheck) count += 1;
    if (suspectSpec) count += 1;
    return count;
  }, [caseDef, suspectSpec]);

  const dispatch = (action: Parameters<typeof caseRunReducer>[1]) => {
    setRunState((prev) => {
      const next = caseRunReducer(prev, action, caseDef);

      if (next.foundRedFlagIds.length > prev.foundRedFlagIds.length) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        if (nextStreak >= 3) {
          playComboFanfare(nextStreak);
          pushPopup(`${nextStreak}x COMBO! +25 XP`, 'combo');
        } else {
          playClueFound(nextStreak);
          pushPopup('+25 XP CLUE!', 'xp');
        }
      } else if (next.equationSolved && !prev.equationSolved) {
        setStreak((s) => s + 1);
        playMechanicSolved();
        pushPopup('+100 XP MATH AUDIT!', 'combo');
      } else if (next.suspectSolved && !prev.suspectSolved) {
        setStreak((s) => s + 1);
        playStampSlam();
        playMechanicSolved();
        pushPopup('+75 XP ALIBI BROKEN!', 'combo');
      } else if (
        (next.crossRefSolved && !prev.crossRefSolved) ||
        (next.timelineSolved && !prev.timelineSolved) ||
        (next.ipTrailSolved && !prev.ipTrailSolved)
      ) {
        setStreak((s) => s + 1);
        playMechanicSolved();
        pushPopup('+75 XP GADGET!', 'xp');
      } else if (next.mistakes > prev.mistakes) {
        setStreak(0);
        playWrongGuess();
        pushPopup('-20 XP SHIELD HIT', 'penalty');
        triggerShake();
      } else if (next.stage !== prev.stage) {
        playStageAdvance();
      }

      return next;
    });
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    setSfxMuted(nextMuted);
    if (!nextMuted) playUiClick();
  };

  const handleStartInvestigation = () => {
    playStageAdvance();
    setResumedBanner(false);
    setToolMode(modeMeta.defaultTool);
    setRunState((prev) => {
      let next = caseRunReducer(prev, { type: 'ADVANCE_STAGE' }, caseDef);
      const firstDoc = caseDef.documents[0];
      if (firstDoc) {
        next = caseRunReducer(
          next,
          { type: 'INSPECT_DOCUMENT', docId: firstDoc.id },
          caseDef,
        );
      }
      return next;
    });
  };

  const handleSubmitQuestions = () => {
    const nextState = caseRunReducer(
      runState,
      { type: 'SUBMIT_QUESTIONS' },
      caseDef,
    );
    setRunState(nextState);

    if (nextState.questionsSubmitted && nextState.stage === 'conclusion_score') {
      clearCaseDraft(caseDef.id);
      const computed = scoreCaseRun(nextState, caseDef);
      const passed = computed.accuracyPercent >= CASE_PASS_ACCURACY_PERCENT;
      const finalAwardedScore =
        hardcoreMode && passed
          ? Math.round(
              Math.max(0, computed.totalScore - nextState.mistakes * 30) * 1.5,
            )
          : hardcoreMode
            ? Math.max(0, computed.totalScore - nextState.mistakes * 30)
            : computed.totalScore;
      if (hardcoreMode && passed) {
        recordHardcoreClear(caseDef.id);
      }
      playStampSlam();
      playCaseClosed(passed);

      const key = `${caseDef.id}:${runNonce}`;
      if (completedMetricKeyRef.current !== key) {
        completedMetricKeyRef.current = key;
        const nowIso = new Date().toISOString();
        const newMistakes: LearningDiagnosticEntry[] = [];
        const resolvedIds: string[] = [];
        for (const q of caseDef.questions) {
          const diagId = `case:${caseDef.id}:${q.id}`;
          const chosenId = nextState.questionAnswers[q.id];
          if (chosenId === q.correctOptionId) {
            resolvedIds.push(diagId);
          } else {
            const chosenOpt = q.options.find((o) => o.id === chosenId);
            const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
            newMistakes.push({
              id: diagId,
              source: 'case',
              sourceId: caseDef.id,
              sourceTitle: caseDef.title,
              sourceHref: `/cases/${caseDef.slug}`,
              pillar: caseDef.fraudPillar,
              prompt: q.prompt,
              selectedAnswer: chosenOpt?.text ?? 'No answer selected',
              correctAnswer: correctOpt?.text ?? 'Correct option',
              explanation: q.explanation,
              improvementTip: caseDef.postCaseBreakdown.howItWorks,
              vocabTermIds: caseVocab.slice(0, 4).map((v) => v.id),
              recordedAtIso: nowIso,
            });
          }
        }
        void dispatchMetricEvent({
          type: 'case_complete',
          caseId: caseDef.id,
          score: finalAwardedScore,
          stars: computed.stars,
          durationSec: nextState.elapsedSec,
          accuracyPercent: computed.accuracyPercent,
        }).then((res) => {
          updateStore((prev) =>
            recordLearningDiagnosticsState(prev, newMistakes, resolvedIds),
          );
          const updatedStore = {
            ...store,
            metrics: res.metrics,
          };
          if (shouldPromptPostCaseSurvey(updatedStore)) {
            setSurveyOpen(true);
          }
        });
      }
    } else if (nextState.lastFeedback) {
      playWrongGuess();
      triggerShake();
    }
  };

  const handleReplay = () => {
    playUiClick();
    clearCaseDraft(caseDef.id);
    setResumedBanner(false);
    setRunState(createInitialCaseRunState(caseDef));
    setActiveDocIndex(0);
    setToolMode('single');
    setSelectedIpIds([]);
    setHintText(null);
    setStreak(0);
    setRunNonce((n) => n + 1);
  };

  const handleRequestHint = async () => {
    playUiClick();
    const unsolvedMechanics: string[] = [];
    if (caseDef.crossReferencePair && !runState.crossRefSolved) {
      unsolvedMechanics.push('Compare Side-by-Side');
    }
    if (caseDef.timelineEvents.length > 0 && !runState.timelineSolved) {
      unsolvedMechanics.push('Timeline Reconstruction');
    }
    if (caseDef.ipLoginTrail.length > 0 && !runState.ipTrailSolved) {
      unsolvedMechanics.push('IP / Login Trail');
    }
    if (caseDef.equationCheck && !runState.equationSolved) {
      unsolvedMechanics.push('Math Audit');
    }
    if (suspectSpec && !runState.suspectSolved) {
      unsolvedMechanics.push('Suspect Statements');
    }

    try {
      const res = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: caseDef.id,
          stage: runState.stage,
          remainingRedFlags: Math.max(
            0,
            totalRedFlags - runState.foundRedFlagIds.length,
          ),
          unsolvedMechanics,
        }),
      });
      const json = (await res.json()) as { hint?: string };
      setHintText(json.hint ?? caseDef.briefing.finnickTip);
    } catch {
      setHintText(caseDef.briefing.finnickTip);
    }
  };

  const effectiveTargetTimeSec = hardcoreMode
    ? Math.max(90, Math.round(caseDef.targetTimeSec * 0.5))
    : caseDef.targetTimeSec;
  const maxShields = hardcoreMode ? HARDCORE_SHIELDS : MAX_SHIELDS;
  const displayedTotalScore =
    hardcoreMode && scoreBreakdown.accuracyPercent >= CASE_PASS_ACCURACY_PERCENT
      ? Math.round(
          Math.max(0, scoreBreakdown.totalScore - runState.mistakes * 30) * 1.5,
        )
      : hardcoreMode
        ? Math.max(0, scoreBreakdown.totalScore - runState.mistakes * 30)
        : scoreBreakdown.totalScore;

  const activeDoc = caseDef.documents[activeDocIndex] ?? caseDef.documents[0];
  const casePassed = scoreBreakdown.accuracyPercent >= CASE_PASS_ACCURACY_PERCENT;
  const arcadeGrade = getArcadeGrade(scoreBreakdown.accuracyPercent);
  const shieldsLeft = Math.max(0, maxShields - runState.mistakes);
  const answeredCount = caseDef.questions.filter(
    (q) => Boolean(runState.questionAnswers[q.id]),
  ).length;

  let commsMood: FinnickMood = 'dispatch';
  let commsMessage = caseDef.briefing.finnickTip;
  if (hintText) {
    commsMood = 'hint';
    commsMessage = hintText;
  } else if (runState.lastFeedback) {
    const fb = runState.lastFeedback.toLowerCase();
    if (
      fb.includes('checks out') ||
      fb.includes('not quite') ||
      fb.includes('need') ||
      fb.includes('answer all') ||
      fb.includes('select') ||
      fb.includes('wrong')
    ) {
      commsMood = 'alert';
    } else if (streak >= 3) {
      commsMood = 'combo';
    } else if (
      fb.includes('math') ||
      fb.includes('timeline') ||
      fb.includes('discrepancy') ||
      fb.includes('ip')
    ) {
      commsMood = 'gadget';
    } else {
      commsMood = 'clue';
    }
    commsMessage = runState.lastFeedback;
  } else if (runState.stage === 'evidence_investigation') {
    commsMessage = `Spot clues in all ${caseDef.documents.length} exhibits, then tap Crucial Evidence.`;
  } else if (runState.stage === 'crucial_evidence_id') {
    commsMessage = 'Check the smoking-gun exhibits (+100 XP each).';
  } else if (runState.stage === 'investigator_questions') {
    commsMessage = 'Answer all 4 questions and pick prevention controls.';
  } else if (runState.stage === 'conclusion_score') {
    commsMood = 'verdict';
    commsMessage = casePassed
      ? `Grade ${arcadeGrade.letter}: Case cleared! See your breakdown below.`
      : 'Under 70%: check the breakdown below and replay anytime.';
  }

  return (
    <div
      className={`mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 ${
        isShaking ? 'animate-screen-shake' : ''
      }`}
    >
      <FloatingScorePopups items={popups} />

      {/* Clean Charcoal Game HUD */}
      <div className="rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-4 text-surface-cream sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link
              href="/cases"
              onClick={() => playUiClick()}
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brand-coral hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save &amp; Exit to Case HQ</span>
            </Link>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-surface-paper sm:text-3xl">
              {caseDef.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 font-mono text-xs font-extrabold text-white">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>{displayedTotalScore} XP</span>
            </span>

            {hardcoreMode ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-brand-rust px-2.5 py-1.5 font-mono text-xs font-extrabold text-white uppercase">
                <span>Hardcore 1.5x</span>
              </span>
            ) : null}

            {streak >= 2 ? (
              <span className="animate-pop-in inline-flex items-center gap-1 rounded-lg bg-brand-coral px-2.5 py-1.5 font-mono text-xs font-extrabold text-ink-charcoal">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{streak}x STREAK</span>
              </span>
            ) : null}

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-surface-cream/15 bg-surface-slate px-3 py-1.5 font-mono text-xs font-bold">
              <Clock className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
              <span>{formatClock(runState.elapsedSec)}</span>
              <span className="text-surface-cream/60">
                / {formatClock(effectiveTargetTimeSec)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-surface-cream/15 bg-surface-slate px-3 py-1.5 font-mono text-xs font-bold">
              <Flag className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
              <span>
                {runState.foundRedFlagIds.length} / {totalRedFlags} Red Flags Found
              </span>
            </span>

            <div className="inline-flex items-center gap-2 rounded-lg border border-surface-cream/15 bg-surface-slate px-3 py-1.5 font-mono text-xs font-bold">
              <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: maxShields }).map((_, i) => (
                  <Shield
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < shieldsLeft
                        ? 'fill-emerald-400 text-emerald-300'
                        : 'text-surface-cream/25'
                    }`}
                  />
                ))}
              </span>
              <span>Mistakes: {runState.mistakes}</span>
            </div>

            <button
              type="button"
              disabled={hardcoreMode}
              onClick={handleRequestHint}
              title={hardcoreMode ? 'Hints locked in Hardcore Mode' : 'Request hint from Finnick'}
              className="arcade-press inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-brand-rust px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-primary disabled:opacity-45"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hardcoreMode ? 'No Hints (Hardcore)' : 'Get Hint'}</span>
            </button>

            {runState.stage !== 'briefing' && runState.stage !== 'conclusion_score' ? (
              <button
                type="button"
                aria-expanded={vocabOpen}
                onClick={() => {
                  playUiClick();
                  setVocabOpen((prev) => !prev);
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  vocabOpen
                    ? 'border-brand-coral bg-brand-primary text-white'
                    : 'border-surface-cream/25 bg-surface-slate text-brand-coral hover:border-brand-coral'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vocab ({caseVocab.length})</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute game sound effects' : 'Mute game sound effects'}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-brand-coral" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* 5-Stage Progress Tabs */}
        <div
          aria-label="Investigation stages"
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5"
        >
          {INVESTIGATION_STAGES.map((stg) => {
            const current = runState.stage === stg;
            const currentIdx = INVESTIGATION_STAGES.indexOf(runState.stage);
            const highestIdx = INVESTIGATION_STAGES.indexOf(
              runState.highestStageReached,
            );
            const idx = INVESTIGATION_STAGES.indexOf(stg);
            const unlocked = idx <= highestIdx;
            return (
              <button
                key={stg}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  playUiClick();
                  dispatch({ type: 'GO_TO_STAGE', targetStage: stg });
                }}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-left font-mono text-xs font-bold transition-colors ${
                  current
                    ? 'border-brand-coral bg-brand-primary text-white'
                    : unlocked
                      ? 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                      : 'border-transparent bg-surface-slate/40 text-surface-cream/40'
                } ${idx < currentIdx && !current ? 'border-semantic-verified text-emerald-300' : ''}`}
              >
                {STAGE_LABELS[stg]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resumed Draft Notice */}
      {resumedBanner && runState.stage !== 'conclusion_score' ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-charcoal bg-surface-paper px-4 py-2.5 text-xs font-bold text-ink-charcoal sm:text-sm"
        >
          <span>
            Resumed your saved investigation progress automatically.
          </span>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1 rounded-lg border border-ink-charcoal/30 bg-surface-cream px-3 py-1 text-xs font-bold text-brand-rust"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restart Fresh</span>
          </button>
        </div>
      ) : null}

      {/* Finnick Live Comms Strip */}
      <FinnickCommsBox
        mood={commsMood}
        message={commsMessage}
        onRequestHint={
          runState.stage !== 'conclusion_score' && !hardcoreMode
            ? handleRequestHint
            : undefined
        }
        onDismiss={hintText ? () => setHintText(null) : undefined}
      />

      {vocabOpen && runState.stage !== 'briefing' && runState.stage !== 'conclusion_score' ? (
        <CaseVocabCard
          terms={caseVocab}
          defaultOpen={true}
          defaultViewMode="list"
          compact={true}
          title="Case Vocab Reference"
          onClose={() => setVocabOpen(false)}
        />
      ) : null}

      {surveyBanner ? (
        <div
          role="status"
          className="rounded-xl border-2 border-semantic-verified bg-semantic-verified/15 px-4 py-3 text-sm font-bold text-ink-charcoal"
        >
          {surveyBanner}
        </div>
      ) : null}

      {/* STAGE 1: PRE-CASE VOCAB FIRST, THEN ARCHIVAL CASE BRIEFING */}
      {runState.stage === 'briefing' ? (
        <section
          aria-label="Case Briefing"
          className="space-y-5 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal sm:p-7"
        >
          <div className="space-y-3 border-b border-ink-charcoal/15 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-extrabold text-brand-rust uppercase">
                Step 1 of 2 &middot; Pre-Case Vocabulary (Read Before Starting)
              </span>
              <span className="rounded-md border border-ink-charcoal/25 bg-surface-cream px-2 py-0.5 font-mono text-[11px] font-bold text-ink-charcoal">
                {modeMeta.label}
              </span>
            </div>

            <CaseVocabCard
              terms={caseVocab}
              defaultOpen={true}
              defaultViewMode="list"
              title="Key Terms to Know Before You Start"
            />
          </div>

          <div>
            <span className="font-mono text-xs font-extrabold text-brand-rust uppercase">
              Step 2 of 2 &middot; Case Briefing &amp; Launch
            </span>

            <h2 className="mt-2 font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl">
              {caseDef.briefing.victimOrOrgName}
            </h2>

            <p className="mt-2 font-mono text-xs font-bold text-ink-charcoal/80">
              {caseDef.basePoints} XP &middot; Par {formatClock(effectiveTargetTimeSec)} &middot;{' '}
              {totalRedFlags} Red Flags &middot; {gadgetCount} Tools
            </p>

            <div className="mt-4 rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] p-4">
              <p className="text-sm leading-relaxed text-ink-charcoal sm:text-base">
                <AnnotatedVocabText text={caseDef.briefing.hook} />
              </p>
            </div>

            <details className="mt-3 rounded-xl border border-ink-charcoal/20 bg-surface-cream/50 px-4 py-2.5 text-xs text-ink-charcoal">
              <summary className="cursor-pointer font-bold text-brand-rust">
                More case details (Role &amp; Objective)
              </summary>
              <div className="mt-2 space-y-1.5 leading-relaxed text-ink-charcoal/85">
                <p>
                  <strong>Role:</strong> {caseDef.briefing.roleContext}
                </p>
                <p>
                  <strong>Goal:</strong>{' '}
                  <AnnotatedVocabText text={caseDef.briefing.objective} />
                </p>
              </div>
            </details>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartInvestigation}
                className="arcade-press inline-flex min-h-[52px] items-center gap-2.5 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-6 py-3 font-display text-base font-extrabold text-white shadow-[0_4px_0_#282D2C] hover:bg-brand-rust active:translate-y-0.5 active:shadow-[0_1px_0_#282D2C]"
              >
                <Target className="h-5 w-5" aria-hidden="true" />
                <span>Start Investigation</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-pressed={hardcoreMode}
                onClick={() => {
                  playUiClick();
                  setHardcoreOverride(!hardcoreMode);
                }}
                className={`inline-flex min-h-[52px] items-center gap-2 rounded-xl border-2 px-4 py-3 text-xs font-extrabold uppercase transition-colors ${
                  hardcoreMode
                    ? 'border-brand-rust bg-brand-rust text-white'
                    : 'border-ink-charcoal bg-surface-cream text-ink-charcoal hover:border-brand-rust'
                }`}
              >
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>
                  {hardcoreMode
                    ? 'Hardcore 1.5x Active'
                    : 'Hardcore Spike (1.5x XP)'}
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* STAGE 2: PHYSICAL EVIDENCE DESK */}
      {runState.stage === 'evidence_investigation' ? (
        <section
          aria-label="Evidence Investigation Workspace"
          className="detective-desk-mat space-y-4 rounded-2xl border-2 border-ink-charcoal p-4 sm:p-5"
        >
          {/* Single Clean Tool Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-surface-cream/15 pb-3.5">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setToolMode('single');
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  toolMode === 'single'
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                }`}
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Documents</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setToolMode('compare');
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  toolMode === 'compare'
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : runState.crossRefSolved
                      ? 'border-semantic-verified bg-semantic-verified text-white'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                }`}
              >
                <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Compare {runState.crossRefSolved ? '✓' : ''}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setToolMode('timeline');
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  toolMode === 'timeline'
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : runState.timelineSolved
                      ? 'border-semantic-verified bg-semantic-verified text-white'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                }`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Timeline {runState.timelineSolved ? '✓' : ''}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setToolMode('ip');
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  toolMode === 'ip'
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : runState.ipTrailSolved
                      ? 'border-semantic-verified bg-semantic-verified text-white'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                }`}
              >
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                <span>IP Trail {runState.ipTrailSolved ? '✓' : ''}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setToolMode('equation');
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  toolMode === 'equation'
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : runState.equationSolved
                      ? 'border-semantic-verified bg-semantic-verified text-white'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Equation Lab {runState.equationSolved ? '✓' : ''}</span>
              </button>

              {suspectSpec ? (
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setToolMode('suspects');
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                    toolMode === 'suspects'
                      ? 'border-brand-primary bg-brand-primary text-white'
                      : runState.suspectSolved
                        ? 'border-semantic-verified bg-semantic-verified text-white'
                        : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Suspects {runState.suspectSolved ? '✓' : ''}</span>
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: 'ADVANCE_STAGE' })}
              className="arcade-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-coral px-4 py-1.5 text-xs font-extrabold text-ink-charcoal uppercase hover:bg-surface-paper"
            >
              <span>Crucial Evidence</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Always-accessible Exhibit Folder Tabs */}
          <div
            role="tablist"
            aria-label="Evidence documents"
            className="flex flex-wrap gap-2"
          >
            {caseDef.documents.map((doc, idx) => {
              const selected = toolMode === 'single' && idx === activeDocIndex;
              const inspected = runState.inspectedDocIds.includes(doc.id);
              const foundInDoc = doc.redFlags.filter((f) =>
                runState.foundRedFlagIds.includes(f.id),
              ).length;
              return (
                <button
                  key={doc.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    playUiClick();
                    setToolMode('single');
                    setActiveDocIndex(idx);
                    dispatch({ type: 'INSPECT_DOCUMENT', docId: doc.id });
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-extrabold transition-colors ${
                    selected
                      ? 'border-brand-coral bg-[#FAF0DC] text-ink-charcoal'
                      : 'border-surface-cream/20 bg-surface-slate text-surface-cream hover:border-brand-coral'
                  }`}
                >
                  <span>
                    {DOC_TYPE_LABELS[doc.docType]}: {doc.title}
                  </span>
                  {!hardcoreMode && doc.redFlags.length > 0 ? (
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        foundInDoc === doc.redFlags.length
                          ? 'bg-semantic-verified text-white'
                          : 'bg-ink-charcoal text-brand-coral'
                      }`}
                    >
                      {foundInDoc}/{doc.redFlags.length}
                    </span>
                  ) : null}
                  {inspected ? (
                    <span className="text-semantic-verified" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {toolMode === 'single' && activeDoc ? (
            <EvidenceDocumentRenderer
              doc={activeDoc}
              foundRedFlagIds={runState.foundRedFlagIds}
              onSpotRedFlag={(flagId) =>
                dispatch({ type: 'SPOT_RED_FLAG', flagId })
              }
              onRecordWrongClick={(reason) =>
                dispatch({ type: 'RECORD_WRONG_CLICK', reason })
              }
            />
          ) : null}

          {toolMode === 'compare' ? (
            <CrossReferencePanel
              documents={caseDef.documents}
              crossReferencePair={caseDef.crossReferencePair}
              crossRefSolved={runState.crossRefSolved}
              foundRedFlagIds={runState.foundRedFlagIds}
              onSpotRedFlag={(flagId) =>
                dispatch({ type: 'SPOT_RED_FLAG', flagId })
              }
              onRecordWrongClick={(reason) =>
                dispatch({ type: 'RECORD_WRONG_CLICK', reason })
              }
              onVerifyCrossRef={(docAId, docBId, selectedMismatchOptionId) =>
                dispatch({
                  type: 'VERIFY_CROSS_REF',
                  docAId,
                  docBId,
                  selectedMismatchOptionId,
                })
              }
            />
          ) : null}

          {toolMode === 'timeline' ? (
            <TimelinePanel
              events={caseDef.timelineEvents}
              timelineSolved={runState.timelineSolved}
              onVerifyTimeline={(orderedEventIds) =>
                dispatch({ type: 'VERIFY_TIMELINE', orderedEventIds })
              }
            />
          ) : null}

          {toolMode === 'ip' ? (
            <IpTrailPanel
              entries={caseDef.ipLoginTrail}
              selectedEntryIds={selectedIpIds}
              onToggleEntry={(entryId) =>
                setSelectedIpIds((prev) =>
                  prev.includes(entryId)
                    ? prev.filter((id) => id !== entryId)
                    : [...prev, entryId],
                )
              }
              ipTrailSolved={runState.ipTrailSolved}
              onVerifyIpTrail={(selectedEntryIds) =>
                dispatch({ type: 'VERIFY_IP_TRAIL', selectedEntryIds })
              }
            />
          ) : null}

          {toolMode === 'equation' ? (
            <EquationLabPanel
              equationCheck={caseDef.equationCheck}
              equationSolved={runState.equationSolved}
              onLogSolved={() => dispatch({ type: 'MARK_EQUATION_SOLVED' })}
              onWrongMath={(reason) =>
                dispatch({ type: 'RECORD_WRONG_CLICK', reason })
              }
            />
          ) : null}

          {toolMode === 'suspects' ? (
            <SuspectStatementsPanel
              spec={suspectSpec}
              suspectSolved={runState.suspectSolved}
              onVerifySuspect={(suspectId) =>
                dispatch({ type: 'VERIFY_SUSPECT', suspectId })
              }
            />
          ) : null}
        </section>
      ) : null}

      {/* STAGE 3: CRUCIAL EVIDENCE SELECTION SHEET */}
      {runState.stage === 'crucial_evidence_id' ? (
        <section
          aria-label="Crucial Evidence Identification"
          className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal sm:p-6"
        >
          <span className="font-mono text-xs font-extrabold text-brand-rust uppercase">
            Stage 3 &middot; Crucial Evidence (+100 XP Each)
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-ink-charcoal">
            Pick the Crucial Evidence
          </h2>
          <p className="mt-1 text-xs text-ink-charcoal/80 sm:text-sm">
            Check the exhibits that directly prove how the fraud happened.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {caseDef.documents.map((doc) => {
              const checked = runState.selectedCrucialIds.includes(doc.id);
              return (
                <label
                  key={doc.id}
                  className={`relative flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors ${
                    checked
                      ? 'border-brand-rust bg-[#FAF0DC]'
                      : 'border-ink-charcoal/25 bg-white hover:border-ink-charcoal'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={runState.crucialSubmitted}
                    onChange={() => {
                      playStampSlam();
                      dispatch({ type: 'TOGGLE_CRUCIAL_EVIDENCE', docId: doc.id });
                    }}
                    className="mt-1 h-5 w-5 rounded border-2 border-ink-charcoal accent-brand-rust"
                  />
                  <div className="min-w-0 flex-1 pr-20">
                    <p className="font-display text-base font-extrabold text-ink-charcoal">
                      {DOC_TYPE_LABELS[doc.docType]}: {doc.title}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-charcoal/80">
                      {doc.summary}
                    </p>
                  </div>
                  {checked ? (
                    <span className="animate-stamp-in absolute right-3 top-3 rotate-[-3deg] rounded border-2 border-brand-rust bg-brand-rust/10 px-2 py-0.5 font-mono text-[10px] font-extrabold text-brand-rust uppercase">
                      Exhibit Locked
                    </span>
                  ) : null}
                </label>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                playUiClick();
                dispatch({
                  type: 'GO_TO_STAGE',
                  targetStage: 'evidence_investigation',
                });
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-2 text-sm font-bold text-ink-charcoal hover:bg-brand-coral/25"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Review Evidence</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playStampSlam();
                dispatch({ type: 'SUBMIT_CRUCIAL_EVIDENCE' });
              }}
              className="arcade-press inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#282D2C] hover:bg-brand-rust"
            >
              <span>Submit Crucial Evidence &amp; Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* STAGE 4: VERDICT INTERROGATION & SECURITY CONTROLS */}
      {runState.stage === 'investigator_questions' ? (
        <section
          aria-label="Investigator Questions and Internal Controls"
          className="space-y-6 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-6 text-ink-charcoal sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-charcoal/20 pb-4">
            <div>
              <span className="font-mono text-xs font-extrabold text-brand-rust uppercase">
                Stage 4 &middot; Forensic Conclusion
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-charcoal sm:text-3xl">
                File Your Forensic Conclusion
              </h2>
              <p className="mt-1 text-sm text-ink-charcoal/80">
                Answer all {caseDef.questions.length} investigator questions and
                select at least 1 internal control.
              </p>
            </div>

            <span className="rounded-lg border border-ink-charcoal/25 bg-surface-cream px-3.5 py-2 font-mono text-xs font-extrabold text-brand-rust">
              Progress: {answeredCount}/{caseDef.questions.length}
            </span>
          </div>

          <div className="space-y-5">
            {caseDef.questions.map((q, idx) => (
              <fieldset
                key={q.id}
                role="radiogroup"
                aria-labelledby={`q-title-${q.id}`}
                className="rounded-xl border border-ink-charcoal/25 bg-white p-4"
              >
                <legend
                  id={`q-title-${q.id}`}
                  className="flex items-center gap-2 font-display text-base font-extrabold text-ink-charcoal"
                >
                  <HelpCircle className="h-4 w-4 text-brand-rust" aria-hidden="true" />
                  <span>
                    {idx + 1}. {q.prompt}
                  </span>
                </legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const checked = runState.questionAnswers[q.id] === opt.id;
                    const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);
                    return (
                      <label
                        key={opt.id}
                        className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                          checked
                            ? 'border-brand-rust bg-[#FAF0DC] font-bold'
                            : 'border-ink-charcoal/20 bg-surface-cream/40 hover:border-ink-charcoal'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${q.id}`}
                          value={opt.id}
                          checked={checked}
                          disabled={runState.questionsSubmitted}
                          onChange={() => {
                            playUiClick();
                            dispatch({
                              type: 'ANSWER_QUESTION',
                              questionId: q.id,
                              optionId: opt.id,
                            });
                          }}
                          className="h-4 w-4 accent-brand-rust"
                        />
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-ink-charcoal/30 bg-white font-mono text-xs font-extrabold text-ink-charcoal">
                          {letter}
                        </span>
                        <span>{opt.text}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="rounded-xl border-2 border-ink-charcoal bg-[#FAF0DC] p-4">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-ink-charcoal">
              <ShieldCheck className="h-4 w-4 text-brand-rust" aria-hidden="true" />
              <span>Pick Prevention Controls (Internal Controls)</span>
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {INTERNAL_CONTROLS.map((ctrl) => {
                const checked = runState.selectedControlIds.includes(ctrl.id);
                return (
                  <label
                    key={ctrl.id}
                    className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                      checked
                        ? 'border-semantic-verified bg-white font-bold text-ink-charcoal'
                        : 'border-ink-charcoal/20 bg-white/80 text-ink-charcoal hover:border-ink-charcoal'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={runState.questionsSubmitted}
                      onChange={() => {
                        playUiClick();
                        dispatch({ type: 'TOGGLE_CONTROL', controlId: ctrl.id });
                      }}
                      className="h-4 w-4 rounded accent-semantic-verified"
                    />
                    <ShieldAlert
                      className={`h-3.5 w-3.5 shrink-0 ${
                        checked ? 'text-semantic-verified' : 'text-brand-rust/70'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{ctrl.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSubmitQuestions}
              className="arcade-press inline-flex min-h-[52px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-7 py-3 text-base font-extrabold text-white shadow-[0_4px_0_#282D2C] hover:bg-brand-rust"
            >
              <Gavel className="h-5 w-5" aria-hidden="true" />
              <span>Submit Conclusion &amp; View Score</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* STAGE 5: VERDICT & ARCADE GRADE SHEET */}
      {runState.stage === 'conclusion_score' ? (
        <section
          aria-label="Case Conclusion and Prevention Breakdown"
          className="space-y-6"
        >
          <div className="relative overflow-hidden rounded-2xl border-2 border-ink-charcoal bg-ink-charcoal p-6 text-surface-cream sm:p-8">
            {casePassed ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex justify-around opacity-75"
              >
                <span className="animate-confetti-fall inline-block h-2.5 w-2.5 rounded-sm bg-brand-coral" />
                <span className="animate-confetti-fall inline-block h-3 w-1.5 rounded-sm bg-emerald-400 [animation-delay:0.4s]" />
                <span className="animate-confetti-fall inline-block h-2.5 w-2.5 rounded-sm bg-brand-primary [animation-delay:0.8s]" />
                <span className="animate-confetti-fall inline-block h-2 w-2 rounded-sm bg-surface-cream [animation-delay:1.2s]" />
              </div>
            ) : null}

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div
                  className={`animate-stamp-in flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl border-2 ${arcadeGrade.colorClass}`}
                >
                  <span className="font-mono text-[10px] font-extrabold uppercase opacity-85">
                    Grade
                  </span>
                  <span className="font-display text-4xl font-extrabold leading-none">
                    {arcadeGrade.letter}
                  </span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`animate-stamp-in inline-flex rounded-md border px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase ${
                        casePassed
                          ? 'border-semantic-verified bg-semantic-verified text-white'
                          : 'border-brand-rust bg-brand-rust text-white'
                      }`}
                    >
                      {casePassed
                        ? `CASE CLEARED • PASSED (${scoreBreakdown.accuracyPercent}%)`
                        : `NEEDS ${CASE_PASS_ACCURACY_PERCENT}%+ TO CLEAR (${scoreBreakdown.accuracyPercent}%)`}
                    </span>
                    <span className="font-mono text-xs font-bold text-brand-coral">
                      {scoreBreakdown.rankTitle}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl font-extrabold text-surface-paper">
                    Total Score: {displayedTotalScore} /{' '}
                    {hardcoreMode
                      ? Math.round(scoreBreakdown.maxPossibleScore * 1.5)
                      : scoreBreakdown.maxPossibleScore}{' '}
                    Points
                  </h2>
                  <p className="mt-1 font-mono text-xs font-bold text-brand-coral sm:text-sm">
                    {arcadeGrade.label} &middot; Accuracy:{' '}
                    {scoreBreakdown.accuracyPercent}% &middot; Time:{' '}
                    {formatClock(runState.elapsedSec)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-brand-coral">
                {[1, 2, 3].map((idx) => (
                  <Star
                    key={idx}
                    className={`h-7 w-7 ${
                      idx <= scoreBreakdown.stars ? 'fill-current' : 'opacity-25'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <div className="relative mt-6 grid grid-cols-2 gap-3 border-y border-surface-cream/15 py-4 sm:grid-cols-5">
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                  Base Score
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-surface-paper">
                  {scoreBreakdown.baseScore}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                  Mechanic Bonus
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-emerald-300">
                  +{scoreBreakdown.mechanicBonus}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                  Crucial Bonus
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-emerald-300">
                  +{scoreBreakdown.crucialBonus}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                  Time Bonus
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-brand-coral">
                  +{scoreBreakdown.timeBonus}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                  Mistake Penalty
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-brand-rust">
                  {scoreBreakdown.mistakePenalty > 0
                    ? `-${scoreBreakdown.mistakePenalty}`
                    : '0'}
                </p>
              </div>
            </div>

            <div className="relative mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-brand-coral">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Lv.{rankSummary.level} &middot; {rankSummary.rankName}
                  </span>
                </span>
                <span className="text-surface-paper">
                  {rankSummary.totalXp.toLocaleString()} Total XP
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-slate">
                <div
                  className="h-full rounded-full bg-brand-primary transition-all"
                  style={{ width: `${rankSummary.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Next / Replay Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-2 text-xs font-bold text-ink-charcoal uppercase hover:bg-brand-coral/30"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Replay Case</span>
              </button>
              <Link
                href="/cases"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-white px-4 py-2 text-xs font-bold text-ink-charcoal uppercase hover:bg-surface-cream"
              >
                <span>Back to Case HQ</span>
              </Link>
            </div>

            {nextCase ? (
              <Link
                href={`/cases/${nextCase.slug}`}
                onClick={() => playUiClick()}
                className="arcade-press inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2 text-xs font-extrabold text-white uppercase shadow-[0_3px_0_#282D2C] hover:bg-brand-rust"
              >
                <span>Next: Case #{String(nextCase.caseNumber).padStart(2, '0')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/certification"
                onClick={() => playUiClick()}
                className="arcade-press inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-ink-charcoal bg-brand-primary px-5 py-2 text-xs font-extrabold text-white uppercase shadow-[0_3px_0_#282D2C] hover:bg-brand-rust"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Certification Exam</span>
              </Link>
            )}
          </div>

          {/* Question Review & Improvement Notes */}
          <section
            aria-label="Question review and improvement notes"
            className="space-y-3 rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-charcoal/15 pb-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-ink-charcoal">
                  Question Review &amp; Improvement Notes
                </h3>
                <p className="text-xs text-ink-charcoal/75">
                  Missed questions are saved automatically to your Learning Progress Report.
                </p>
              </div>
              <Link
                href="/dashboard?tab=report"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink-charcoal/30 bg-surface-cream px-3.5 py-2 text-xs font-bold text-ink-charcoal hover:border-ink-charcoal"
              >
                <span>Open Full Learning Report</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {caseDef.questions.map((q, idx) => {
                const chosenId = runState.questionAnswers[q.id];
                const isRight = chosenId === q.correctOptionId;
                const chosenOpt = q.options.find((o) => o.id === chosenId);
                const correctOpt = q.options.find((o) => o.id === q.correctOptionId);

                return (
                  <article
                    key={q.id}
                    className={`rounded-xl border p-3.5 text-xs ${
                      isRight
                        ? 'border-semantic-verified/40 bg-semantic-verified/5'
                        : 'border-brand-rust/40 bg-brand-rust/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-sm font-extrabold text-ink-charcoal">
                        {idx + 1}. {q.prompt}
                      </p>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-bold ${
                          isRight ? 'text-semantic-verified' : 'text-brand-rust'
                        }`}
                      >
                        {isRight ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Review</span>
                          </>
                        )}
                      </span>
                    </div>

                    {!isRight ? (
                      <div className="mt-2 space-y-1 text-ink-charcoal">
                        <p>
                          <strong>Your Pick:</strong>{' '}
                          {chosenOpt?.text ?? 'No selection'}
                        </p>
                        <p>
                          <strong>Correct Call:</strong>{' '}
                          {correctOpt?.text ?? ''}
                        </p>
                      </div>
                    ) : null}

                    <p className="mt-2 leading-relaxed text-ink-charcoal/85">
                      {q.explanation}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 4-Part Post-Case Prevention Breakdown */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <h3 className="font-display text-base font-extrabold text-brand-rust">
                1. What Fraud Occurred
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-charcoal sm:text-sm">
                <AnnotatedVocabText text={caseDef.postCaseBreakdown.whatOccurred} />
              </p>
            </article>

            <article className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <h3 className="font-display text-base font-extrabold text-brand-rust">
                2. How It Works
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-charcoal sm:text-sm">
                <AnnotatedVocabText text={caseDef.postCaseBreakdown.howItWorks} />
              </p>
            </article>

            <article className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <h3 className="font-display text-base font-extrabold text-brand-rust">
                3. How Businesses Can Prevent It
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-charcoal sm:text-sm">
                <AnnotatedVocabText text={caseDef.postCaseBreakdown.businessPrevention} />
              </p>
            </article>

            <article className="rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-4">
              <h3 className="font-display text-base font-extrabold text-brand-rust">
                4. How Users Can Prevent It Online
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-charcoal sm:text-sm">
                <AnnotatedVocabText text={caseDef.postCaseBreakdown.onlineUserPrevention} />
              </p>
            </article>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-charcoal/25 bg-[#FAF0DC] px-4 py-3 text-xs text-ink-charcoal">
            <span>
              <strong>{rankSummary.clearedCasesCount}/{ALL_CASES.length} Cases Cleared</strong>{' '}
              &middot; Want the full scoring rules or study exam?
            </span>
            <div className="flex items-center gap-3">
              <Link
                href="/guide"
                onClick={() => playUiClick()}
                className="font-bold text-brand-rust underline"
              >
                Full Guide &rarr;
              </Link>
              <Link
                href="/certification"
                onClick={() => playUiClick()}
                className="font-bold text-brand-primary underline"
              >
                Cert Exam &rarr;
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <PostCaseSurveyModal
        open={surveyOpen}
        onClose={() => setSurveyOpen(false)}
        onSubmitted={() =>
          setSurveyBanner('Thank you! Your one-time survey feedback has been recorded.')
        }
      />
    </div>
  );
}
