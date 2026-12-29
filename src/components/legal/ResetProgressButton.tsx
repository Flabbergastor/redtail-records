'use client';

import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { CASE_DRAFTS_STORAGE_KEY } from '@/lib/caseDraftStorage';
import {
  COSMETICS_CHANGED_EVENT,
  COSMETICS_STORAGE_KEY,
} from '@/lib/cosmetics';
import { clearTutorialStatus } from '@/lib/tutorialStorage';

export function ResetProgressButton() {
  const { resetLocalData, isGateConfirmed } = usePlayer();
  const [wasReset, setWasReset] = useState(false);

  const handleReset = () => {
    resetLocalData();
    clearTutorialStatus();
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
        window.localStorage.removeItem(CASE_DRAFTS_STORAGE_KEY);
        window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }
    setWasReset(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleReset}
          className="arcade-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border-2 border-ink-charcoal bg-surface-cream px-5 py-2.5 text-sm font-bold text-ink-charcoal transition-colors hover:bg-ink-charcoal hover:text-surface-paper"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset Local Browser Cache</span>
        </button>

        {wasReset ? (
          <p role="status" className="text-sm font-semibold text-semantic-verified">
            Local browser cache cleared (progress, cosmetics, and saved drafts). Your cloud account was not deleted.
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-ink-charcoal/85">
            {isGateConfirmed
              ? 'Clears only this browser (redtail_records_state_v1, redtail_cosmetics_v1, and redtail_case_drafts_v1). Cloud-synced data will reload the next time you sign in.'
              : 'Clears local browser progress, cosmetics, and saved drafts. Does not delete any Supabase account.'}
          </p>
        )}
      </div>
    </div>
  );
}
