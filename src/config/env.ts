export interface PublicEnvStatus {
  mode: 'local-fallback' | 'hybrid';
  analyticsEnabled: boolean;
  certFreeLimit: number;
  stripeClientReady: boolean;
  apiBaseConfigured: boolean;
}

export interface ServerEnvCapabilities {
  database: boolean;
  analytics: boolean;
  stripe: boolean;
  aiTutor: boolean;
  certFreeLimit: number;
  mode: 'local-fallback' | 'hybrid';
}

export interface PublicEnvConfig {
  apiBaseUrl: string | null;
  analyticsEndpoint: string | null;
  stripePublishableKey: string | null;
  certFreeLimit: number;
  capabilities: {
    hasRemoteApi: boolean;
    hasAnalytics: boolean;
    hasStripePublic: boolean;
  };
}

export interface ServerEnvConfig {
  databaseUrl: string | null;
  backendApiKey: string | null;
  analyticsWriteKey: string | null;
  stripeSecretKey: string | null;
  stripeWebhookSecret: string | null;
  aiTutorProvider: string | null;
  aiTutorApiKey: string | null;
  capabilities: {
    hasDatabase: boolean;
    hasBackendApi: boolean;
    hasAnalytics: boolean;
    hasStripe: boolean;
    hasAiTutor: boolean;
  };
}

const PLACEHOLDER_EXACT = new Set([
  '',
  'none',
  'null',
  'undefined',
  'unset',
  'false',
  'changeme',
  'todo',
  'tbd',
]);

/**
 * Returns true if an env var is unset, empty, or clearly a documented placeholder.
 * Ensures the app never throws or fails build/runtime without real external keys.
 */
export function isPlaceholderValue(value?: string | null): boolean {
  if (!value) return true;
  const normalized = value.trim();
  if (!normalized) return true;

  const lower = normalized.toLowerCase();
  if (PLACEHOLDER_EXACT.has(lower)) return true;

  if (
    lower.includes('placeholder') ||
    lower.startsWith('your_') ||
    lower.startsWith('replace_') ||
    lower.includes('changeme') ||
    lower.includes('example.com') ||
    lower.includes('example.org') ||
    lower.includes('xxx')
  ) {
    return true;
  }

  return false;
}

function parseFreeLimit(raw?: string): number {
  if (!raw) return 250;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 250;
}

/**
 * Safe to call in Client Components (reads only NEXT_PUBLIC_* vars).
 */
export function getPublicEnvStatus(): PublicEnvStatus {
  const apiBaseConfigured = !isPlaceholderValue(process.env.NEXT_PUBLIC_API_BASE_URL);
  const analyticsEnabled =
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true' &&
    !isPlaceholderValue(process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT);
  const stripeClientReady = !isPlaceholderValue(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  );
  const certFreeLimit = parseFreeLimit(process.env.NEXT_PUBLIC_CERT_FREE_LIMIT);

  return {
    mode:
      apiBaseConfigured || analyticsEnabled || stripeClientReady
        ? 'hybrid'
        : 'local-fallback',
    analyticsEnabled,
    certFreeLimit,
    stripeClientReady,
    apiBaseConfigured,
  };
}

export function getPublicEnvConfig(): PublicEnvConfig {
  const rawApiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  const rawAnalyticsEndpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
  const rawStripePub = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  const hasRemoteApi = !isPlaceholderValue(rawApiBase);
  const hasAnalytics =
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true' &&
    !isPlaceholderValue(rawAnalyticsEndpoint);
  const hasStripePublic = !isPlaceholderValue(rawStripePub);

  return {
    apiBaseUrl: hasRemoteApi && rawApiBase ? rawApiBase.trim() : null,
    analyticsEndpoint:
      hasAnalytics && rawAnalyticsEndpoint ? rawAnalyticsEndpoint.trim() : null,
    stripePublishableKey: hasStripePublic && rawStripePub ? rawStripePub.trim() : null,
    certFreeLimit: parseFreeLimit(process.env.NEXT_PUBLIC_CERT_FREE_LIMIT),
    capabilities: {
      hasRemoteApi,
      hasAnalytics,
      hasStripePublic,
    },
  };
}

/**
 * Server-only capability inspection (for Next.js Route Handlers).
 * Never serialize raw secret values to responses.
 */
export function getServerEnvCapabilities(): ServerEnvCapabilities {
  const database = !isPlaceholderValue(process.env.DATABASE_URL);
  const analytics = !isPlaceholderValue(process.env.ANALYTICS_WRITE_KEY);
  const stripe =
    !isPlaceholderValue(process.env.STRIPE_SECRET_KEY) &&
    !isPlaceholderValue(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
  const aiTutor =
    !isPlaceholderValue(process.env.AI_TUTOR_PROVIDER) &&
    !isPlaceholderValue(process.env.AI_TUTOR_API_KEY);

  return {
    database,
    analytics,
    stripe,
    aiTutor,
    certFreeLimit: parseFreeLimit(process.env.NEXT_PUBLIC_CERT_FREE_LIMIT),
    mode: database || analytics || stripe || aiTutor ? 'hybrid' : 'local-fallback',
  };
}

export function getServerEnvConfig(): ServerEnvConfig {
  const databaseUrl = !isPlaceholderValue(process.env.DATABASE_URL)
    ? process.env.DATABASE_URL!.trim()
    : null;
  const backendApiKey = !isPlaceholderValue(process.env.BACKEND_API_KEY)
    ? process.env.BACKEND_API_KEY!.trim()
    : null;
  const analyticsWriteKey = !isPlaceholderValue(process.env.ANALYTICS_WRITE_KEY)
    ? process.env.ANALYTICS_WRITE_KEY!.trim()
    : null;
  const stripeSecretKey = !isPlaceholderValue(process.env.STRIPE_SECRET_KEY)
    ? process.env.STRIPE_SECRET_KEY!.trim()
    : null;
  const stripeWebhookSecret = !isPlaceholderValue(process.env.STRIPE_WEBHOOK_SECRET)
    ? process.env.STRIPE_WEBHOOK_SECRET!.trim()
    : null;
  const aiTutorProvider = !isPlaceholderValue(process.env.AI_TUTOR_PROVIDER)
    ? process.env.AI_TUTOR_PROVIDER!.trim()
    : null;
  const aiTutorApiKey = !isPlaceholderValue(process.env.AI_TUTOR_API_KEY)
    ? process.env.AI_TUTOR_API_KEY!.trim()
    : null;

  return {
    databaseUrl,
    backendApiKey,
    analyticsWriteKey,
    stripeSecretKey,
    stripeWebhookSecret,
    aiTutorProvider,
    aiTutorApiKey,
    capabilities: {
      hasDatabase: Boolean(databaseUrl),
      hasBackendApi: Boolean(backendApiKey),
      hasAnalytics: Boolean(analyticsWriteKey),
      hasStripe:
        Boolean(stripeSecretKey) &&
        !isPlaceholderValue(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
      hasAiTutor: Boolean(aiTutorProvider && aiTutorApiKey),
    },
  };
}
