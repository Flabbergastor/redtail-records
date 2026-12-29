import { getPublicEnvConfig } from '@/config/env';
import type { SurveyState, SurveySubmission } from '@/types';
import {
  loadStoreState,
  recordSurveyState,
  saveStoreState,
} from '@/lib/storage';

export interface SurveyAdapterResult {
  ok: true;
  mode: 'local-fallback' | 'remote';
  survey: SurveyState;
}

export async function submitSurveyAdapter(
  submission: SurveySubmission,
): Promise<SurveyAdapterResult> {
  const current = loadStoreState();
  const next = recordSurveyState(current, submission);
  saveStoreState(next);

  const publicEnv = getPublicEnvConfig();
  if (publicEnv.capabilities.hasRemoteApi && publicEnv.apiBaseUrl) {
    try {
      const response = await fetch(`${publicEnv.apiBaseUrl}/survey`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      });
      if (response.ok) {
        return { ok: true, mode: 'remote', survey: next.survey };
      }
    } catch {
      // Fall back cleanly to local storage persistence
    }
  }

  return {
    ok: true,
    mode: 'local-fallback',
    survey: next.survey,
  };
}
