export interface FriendCompareSnapshot {
  alias: string;
  level: number;
  rankName: string;
  totalXp: number;
  clearedCount: number;
  streak: number;
  badgesCount: number;
  hardcoreCount: number;
  titleLabel: string;
}

const CODE_PREFIX = 'RTR-';

export const RIVAL_PRESETS: FriendCompareSnapshot[] = [
  {
    alias: 'AgentEmber',
    level: 3,
    rankName: 'Forensic Agent',
    totalXp: 4320,
    clearedCount: 6,
    streak: 4,
    badgesCount: 5,
    hardcoreCount: 1,
    titleLabel: 'Ledger Breaker',
  },
  {
    alias: 'ChiefSterling',
    level: 4,
    rankName: 'Lead Auditor',
    totalXp: 7850,
    clearedCount: 11,
    streak: 6,
    badgesCount: 8,
    hardcoreCount: 2,
    titleLabel: 'Apex Hardcore Agent',
  },
];

function toBase64Url(str: string): string {
  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return window
      .btoa(bin)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  return Buffer.from(str, 'utf8').toString('base64url');
}

function fromBase64Url(token: string): string {
  const padded =
    token.replace(/-/g, '+').replace(/_/g, '/') +
    '==='.slice((token.length + 3) % 4);
  if (typeof window !== 'undefined' && typeof window.atob === 'function') {
    const bin = window.atob(padded);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function encodeFriendCode(snapshot: FriendCompareSnapshot): string {
  // Strict zero-PII allowlist
  const payload = {
    a: snapshot.alias.slice(0, 24),
    l: Math.max(1, Math.floor(snapshot.level)),
    r: snapshot.rankName.slice(0, 32),
    x: Math.max(0, Math.floor(snapshot.totalXp)),
    c: Math.max(0, Math.floor(snapshot.clearedCount)),
    s: Math.max(0, Math.floor(snapshot.streak)),
    b: Math.max(0, Math.floor(snapshot.badgesCount)),
    h: Math.max(0, Math.floor(snapshot.hardcoreCount)),
    t: snapshot.titleLabel.slice(0, 32),
  };
  return `${CODE_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeFriendCode(
  raw: string,
): { ok: true; data: FriendCompareSnapshot } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed.startsWith(CODE_PREFIX) || trimmed.length < 12) {
    return {
      ok: false,
      error: 'Enter a valid Detective Compare Code starting with "RTR-".',
    };
  }

  try {
    const json = fromBase64Url(trimmed.slice(CODE_PREFIX.length));
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ok: false, error: 'Invalid Compare Code payload.' };
    }
    const rec = parsed as Record<string, unknown>;
    if (typeof rec.a !== 'string' || typeof rec.x !== 'number') {
      return { ok: false, error: 'Compare Code is missing detective stats.' };
    }

    return {
      ok: true,
      data: {
        alias: rec.a.slice(0, 24) || 'Friend',
        level: typeof rec.l === 'number' ? Math.max(1, rec.l) : 1,
        rankName: typeof rec.r === 'string' ? rec.r : 'Rookie Fox',
        totalXp: Math.max(0, Math.floor(rec.x)),
        clearedCount: typeof rec.c === 'number' ? Math.max(0, rec.c) : 0,
        streak: typeof rec.s === 'number' ? Math.max(0, rec.s) : 0,
        badgesCount: typeof rec.b === 'number' ? Math.max(0, rec.b) : 0,
        hardcoreCount: typeof rec.h === 'number' ? Math.max(0, rec.h) : 0,
        titleLabel: typeof rec.t === 'string' ? rec.t : 'Junior Sleuth',
      },
    };
  } catch {
    return { ok: false, error: 'Could not decode that Compare Code.' };
  }
}
