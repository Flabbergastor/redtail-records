import { getPublicEnvConfig } from '@/config/env';
import type { CertificationStatus, IssuedCertificate } from '@/types';
import {
  loadStoreState,
  saveStoreState,
  withCertificationStatus,
} from '@/lib/storage';

export const CERT_PASSING_PERCENT = 80;
export const DEFAULT_FREE_CERT_LIMIT = 250;

export interface CertClaimInput {
  alias: string;
  scorePercent: number;
}

export interface CheckoutSimulation {
  sessionId: string;
  mode: 'placeholder';
  amountCents: number;
}

export type CertClaimResult =
  | {
      ok: true;
      mode: 'local-fallback' | 'remote';
      status: CertificationStatus;
      certificate?: IssuedCertificate;
      checkoutRequired?: boolean;
      checkoutSimulation?: CheckoutSimulation;
    }
  | {
      ok: false;
      mode: 'local-fallback' | 'remote';
      reason: string;
      status: CertificationStatus;
    };

function resolveStripeMode(): 'live' | 'placeholder' {
  const env = getPublicEnvConfig();
  return env.capabilities.hasStripePublic ? 'live' : 'placeholder';
}

export async function getCertStatusAdapter(): Promise<{
  ok: true;
  mode: 'local-fallback' | 'remote';
  status: CertificationStatus;
}> {
  const env = getPublicEnvConfig();
  const state = loadStoreState(env.certFreeLimit || DEFAULT_FREE_CERT_LIMIT);
  const status: CertificationStatus = {
    ...state.certification,
    stripeMode: resolveStripeMode(),
  };

  return {
    ok: true,
    mode: env.capabilities.hasRemoteApi ? 'remote' : 'local-fallback',
    status,
  };
}

function buildTierLabel(scorePercent: number): string {
  if (scorePercent >= 95) return 'Distinguished Forensic Fox';
  if (scorePercent >= 90) return 'Master Financial Detective';
  return 'Certified Junior Investigator';
}

export async function claimCertificateAdapter(
  input: CertClaimInput,
): Promise<CertClaimResult> {
  const env = getPublicEnvConfig();
  const freeLimit = env.certFreeLimit || DEFAULT_FREE_CERT_LIMIT;
  const stripeMode = resolveStripeMode();
  const state = loadStoreState(freeLimit);

  if (state.certification.passed && state.certification.certificate) {
    return {
      ok: true,
      mode: 'local-fallback',
      status: {
        ...state.certification,
        stripeMode,
      },
      certificate: state.certification.certificate,
    };
  }

  const safeScore = Math.max(
    0,
    Math.min(100, Math.round(Number.isFinite(input.scorePercent) ? input.scorePercent : 0)),
  );
  const safeAlias = input.alias.trim() || 'Guest Detective';

  const attempts = state.certification.attempts + 1;
  const bestScorePercent = Math.max(state.certification.bestScorePercent, safeScore);

  if (safeScore < CERT_PASSING_PERCENT) {
    const failedState = withCertificationStatus(state, {
      attempts,
      bestScorePercent,
      stripeMode,
    });
    saveStoreState(failedState);
    return {
      ok: false,
      mode: 'local-fallback',
      reason: `Score ${safeScore}% is below the ${CERT_PASSING_PERCENT}% passing threshold.`,
      status: failedState.certification,
    };
  }

  const nowIso = new Date().toISOString();
  const certId = `RTR-CERT-${String(state.certification.claimedCount + 1).padStart(4, '0')}`;

  if (state.certification.freeSlotsRemaining > 0) {
    const certificate: IssuedCertificate = {
      id: certId,
      recipientAlias: safeAlias,
      scorePercent: safeScore,
      issuedAtIso: nowIso,
      tierLabel: buildTierLabel(safeScore),
      paymentMode: 'free_founder',
    };

    const nextState = withCertificationStatus(state, {
      attempts,
      bestScorePercent,
      passed: true,
      stripeMode,
      freeSlotsRemaining: state.certification.freeSlotsRemaining - 1,
      claimedCount: state.certification.claimedCount + 1,
      certificate,
    });
    saveStoreState(nextState);

    return {
      ok: true,
      mode: 'local-fallback',
      status: nextState.certification,
      certificate,
    };
  }

  if (stripeMode === 'live') {
    const pendingState = withCertificationStatus(state, {
      attempts,
      bestScorePercent,
      passed: true,
      stripeMode: 'live',
    });
    saveStoreState(pendingState);

    return {
      ok: true,
      mode: 'remote',
      checkoutRequired: true,
      status: pendingState.certification,
    };
  }

  const certificate: IssuedCertificate = {
    id: certId,
    recipientAlias: safeAlias,
    scorePercent: safeScore,
    issuedAtIso: nowIso,
    tierLabel: buildTierLabel(safeScore),
    paymentMode: 'stripe_placeholder',
  };

  const nextState = withCertificationStatus(state, {
    attempts,
    bestScorePercent,
    passed: true,
    stripeMode: 'placeholder',
    claimedCount: state.certification.claimedCount + 1,
    certificate,
  });
  saveStoreState(nextState);

  return {
    ok: true,
    mode: 'local-fallback',
    status: nextState.certification,
    certificate,
    checkoutSimulation: {
      sessionId: `cs_placeholder_${state.certification.claimedCount + 1}`,
      mode: 'placeholder',
      amountCents: 1900,
    },
  };
}
