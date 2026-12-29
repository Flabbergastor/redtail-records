export const DEFAULT_DETECTIVE_ALIAS = 'Guest Detective';
export const MAX_ALIAS_LENGTH = 24;

export interface OnboardingInput {
  alias: string;
  ageConfirmed: boolean;
}

export type OnboardingValidationResult =
  | {
      valid: true;
      sanitizedAlias: string;
    }
  | {
      valid: false;
      sanitizedAlias: string;
      errorField: 'alias' | 'ageConfirmed';
      error: string;
    };

const DOMAIN_LIKE_HANDLE =
  /\b[a-z0-9._%+-]+\.(com|edu|org|net|gov|io|co|us|uk|app|dev|info|me|xyz|ca|biz|ai|gg|tech|site|online|club|shop)\b/i;
const PHONE_PATTERN = /(?:\+?\d[\s().-]*){7,}/;

function stripControlChars(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    const isAsciiControl = code < 32 || code === 127;
    const isZeroWidth =
      (code >= 0x200b && code <= 0x200d) || code === 0xfeff;
    if (!isAsciiControl && !isZeroWidth) {
      out += value[i];
    }
  }
  return out;
}

function detectPiiInSingleString(value: string): 'email' | 'phone' | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.includes('@') || DOMAIN_LIKE_HANDLE.test(trimmed)) {
    return 'email';
  }

  const digitCount = (trimmed.match(/\d/g) ?? []).length;
  if (digitCount >= 7 || PHONE_PATTERN.test(trimmed)) {
    return 'phone';
  }

  return null;
}

export function detectPiiInAlias(raw: string): 'email' | 'phone' | null {
  const rawMatch = detectPiiInSingleString(raw);
  if (rawMatch) return rawMatch;

  const stripped = stripControlChars(raw);
  const strippedMatch = detectPiiInSingleString(stripped);
  if (strippedMatch) return strippedMatch;

  return null;
}

export function sanitizeAlias(raw: string): string {
  const cleaned = stripControlChars(raw)
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, MAX_ALIAS_LENGTH)
    .trim();
  return cleaned || DEFAULT_DETECTIVE_ALIAS;
}

export function validateDetectiveOnboarding(
  input: OnboardingInput,
): OnboardingValidationResult {
  const rawAlias = typeof input.alias === 'string' ? input.alias : '';
  const strippedAlias = stripControlChars(rawAlias);
  const sanitizedAlias = sanitizeAlias(rawAlias);

  if (input.ageConfirmed !== true) {
    return {
      valid: false,
      sanitizedAlias,
      errorField: 'ageConfirmed',
      error:
        "Please check 'I confirm.' to confirm you are 13 or older before entering Case HQ.",
    };
  }

  const piiType =
    detectPiiInAlias(rawAlias) ?? detectPiiInAlias(strippedAlias);
  if (piiType) {
    return {
      valid: false,
      sanitizedAlias: DEFAULT_DETECTIVE_ALIAS,
      errorField: 'alias',
      error:
        'For your safety, do not enter an email address or phone number. Use a fun alias or leave blank.',
    };
  }

  return {
    valid: true,
    sanitizedAlias,
  };
}
