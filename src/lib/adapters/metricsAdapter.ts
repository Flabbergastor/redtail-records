import { getPublicEnvConfig } from '@/config/env';
import type { EngagementMetrics } from '@/types';
import {
  loadStoreState,
  recordCaseCompletionState,
  recordCaseStartState,
  saveStoreState,
} from '@/lib/storage';

export type MetricEventPayload =
  | { type: 'case_start'; caseId: string; timestampIso?: string }
  | {
      type: 'case_complete';
      caseId: string;
      score: number;
      stars: 1 | 2 | 3;
      durationSec: number;
      accuracyPercent?: number;
      timestampIso?: string;
    };

export interface MetricsDispatchResult {
  ok: true;
  mode: 'local-fallback' | 'remote';
  metrics: EngagementMetrics;
}

export async function dispatchMetricEvent(
  event: MetricEventPayload,
): Promise<MetricsDispatchResult> {
  const current = loadStoreState();
  const next =
    event.type === 'case_start'
      ? recordCaseStartState(current, event.caseId, event.timestampIso)
      : recordCaseCompletionState(
          current,
          {
            caseId: event.caseId,
            score: event.score,
            stars: event.stars,
            durationSec: event.durationSec,
            accuracyPercent: event.accuracyPercent,
          },
          event.timestampIso,
        );

  saveStoreState(next);

  const publicEnv = getPublicEnvConfig();
  if (publicEnv.capabilities.hasAnalytics && publicEnv.analyticsEndpoint) {
    try {
      const response = await fetch(publicEnv.analyticsEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: event.type,
          caseId: event.caseId,
          metrics: next.metrics,
        }),
      });
      if (response.ok) {
        return { ok: true, mode: 'remote', metrics: next.metrics };
      }
    } catch {
      // Fall back cleanly to local metrics persistence
    }
  }

  return {
    ok: true,
    mode: 'local-fallback',
    metrics: next.metrics,
  };
}
