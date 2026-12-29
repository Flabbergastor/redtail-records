'use client';

import { MessageSquareHeart, X } from 'lucide-react';
import { useState } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { submitSurveyAdapter } from '@/lib/adapters/surveyAdapter';
import { dismissSurveyState } from '@/lib/storage';
import type { SurveySubmission } from '@/types';

export interface PostCaseSurveyModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

export function PostCaseSurveyModal({
  open,
  onClose,
  onSubmitted,
}: PostCaseSurveyModalProps) {
  const { updateStore } = usePlayer();
  const [funRating, setFunRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [difficultyRating, setDifficultyRating] = useState<
    'Too Easy' | 'Just Right' | 'Too Hard'
  >('Just Right');
  const [learnedSomething, setLearnedSomething] = useState<'Yes' | 'Somewhat' | 'No'>('Yes');
  const [wouldRecommend, setWouldRecommend] = useState<'Yes' | 'Maybe' | 'No'>('Yes');
  const [wouldPlayMore, setWouldPlayMore] = useState<'Yes' | 'Maybe' | 'No'>('Yes');
  const [optionalFeedback, setOptionalFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const submission: SurveySubmission = {
      funRating,
      difficultyRating,
      learnedSomething,
      wouldRecommend,
      wouldPlayMore,
      optionalFeedback: optionalFeedback.trim() || undefined,
      submittedAtIso: new Date().toISOString(),
    };

    try {
      await submitSurveyAdapter(submission);
      await fetch('/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      }).catch(() => undefined);
    } finally {
      setSubmitting(false);
      onSubmitted();
      onClose();
    }
  };

  const handleDismiss = () => {
    updateStore((prev) => dismissSurveyState(prev, true));
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="post-case-survey-title"
      className="relative z-40 mx-auto my-4 w-full max-w-md rounded-2xl border-2 border-ink-charcoal bg-surface-paper p-5 text-ink-charcoal shadow-[6px_6px_0_#282D2C] md:fixed md:bottom-6 md:right-6 md:z-50 md:my-0 md:max-h-[85vh] md:overflow-y-auto md:p-6"
    >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Skip and dismiss survey"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-ink-charcoal bg-surface-cream text-ink-charcoal hover:bg-brand-coral"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 pr-10">
          <MessageSquareHeart className="h-5 w-5 text-brand-rust" aria-hidden="true" />
          <h2
            id="post-case-survey-title"
            className="font-display text-xl font-extrabold text-ink-charcoal"
          >
            Quick One-Time Case Feedback Survey
          </h2>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-ink-charcoal/80 sm:text-sm">
          Optional &amp; anonymous (zero email, phone, or personal info collected). Help Finnick calibrate case difficulty for students!
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          <div>
            <p className="font-bold">1. How fun was this investigation? (1–5)</p>
            <div className="mt-1.5 flex gap-2">
              {([1, 2, 3, 4, 5] as const).map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setFunRating(score)}
                  className={`min-h-[40px] min-w-[40px] rounded-lg border-2 font-mono font-bold ${
                    funRating === score
                      ? 'border-brand-rust bg-brand-rust text-white'
                      : 'border-ink-charcoal bg-white text-ink-charcoal'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block font-bold">
              <span>2. Difficulty level?</span>
              <select
                value={difficultyRating}
                onChange={(e) =>
                  setDifficultyRating(
                    e.target.value as 'Too Easy' | 'Just Right' | 'Too Hard',
                  )
                }
                className="mt-1 block min-h-[40px] w-full rounded-xl border-2 border-ink-charcoal bg-white px-3 py-1.5 font-normal"
              >
                <option value="Too Easy">Too Easy</option>
                <option value="Just Right">Just Right</option>
                <option value="Too Hard">Too Hard</option>
              </select>
            </label>

            <label className="block font-bold">
              <span>3. Did you learn something new?</span>
              <select
                value={learnedSomething}
                onChange={(e) =>
                  setLearnedSomething(e.target.value as 'Yes' | 'Somewhat' | 'No')
                }
                className="mt-1 block min-h-[40px] w-full rounded-xl border-2 border-ink-charcoal bg-white px-3 py-1.5 font-normal"
              >
                <option value="Yes">Yes</option>
                <option value="Somewhat">Somewhat</option>
                <option value="No">No</option>
              </select>
            </label>

            <label className="block font-bold">
              <span>4. Would you recommend Redtail?</span>
              <select
                value={wouldRecommend}
                onChange={(e) =>
                  setWouldRecommend(e.target.value as 'Yes' | 'Maybe' | 'No')
                }
                className="mt-1 block min-h-[40px] w-full rounded-xl border-2 border-ink-charcoal bg-white px-3 py-1.5 font-normal"
              >
                <option value="Yes">Yes</option>
                <option value="Maybe">Maybe</option>
                <option value="No">No</option>
              </select>
            </label>

            <label className="block font-bold">
              <span>5. Want to play more cases?</span>
              <select
                value={wouldPlayMore}
                onChange={(e) =>
                  setWouldPlayMore(e.target.value as 'Yes' | 'Maybe' | 'No')
                }
                className="mt-1 block min-h-[40px] w-full rounded-xl border-2 border-ink-charcoal bg-white px-3 py-1.5 font-normal"
              >
                <option value="Yes">Yes</option>
                <option value="Maybe">Maybe</option>
                <option value="No">No</option>
              </select>
            </label>
          </div>

          <label className="block font-bold">
            <span>Optional thoughts (no personal info please)</span>
            <textarea
              rows={2}
              maxLength={250}
              value={optionalFeedback}
              onChange={(e) => setOptionalFeedback(e.target.value)}
              placeholder="What clue or fraud topic did you enjoy most?"
              className="mt-1 block w-full rounded-xl border-2 border-ink-charcoal bg-white px-3 py-2 font-normal text-ink-charcoal"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleDismiss}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-ink-charcoal bg-surface-cream px-4 py-2 font-bold text-ink-charcoal hover:bg-brand-coral/30"
            >
              Skip / Dismiss
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-rust px-5 py-2 font-bold text-white hover:bg-[#8B2F22]"
            >
              {submitting ? 'Submitting...' : 'Submit Survey'}
            </button>
          </div>
        </form>
      </div>
  );
}
