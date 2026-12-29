import { COSMETICS_CHANGED_EVENT, COSMETICS_STORAGE_KEY } from './cosmetics';
import { MAX_ALIAS_LENGTH, detectPiiInAlias } from './privacy';
import { STORAGE_KEY, STORE_UPDATED_EVENT, clearStoreState } from './storage';

export const AUTH_ACCOUNTS_KEY = 'redtail_accounts_v1';
export const AUTH_SESSION_KEY = 'redtail_active_account_v1';
export const AUTH_CHANGED_EVENT = 'redtail-auth-changed';

export interface DetectiveAccountSession {
  username: string;
  createdAtIso: string;
  lastLoginIso: string;
}

interface StoredDetectiveAccount {
  username: string;
  usernameKey: string;
  salt: string;
  passcodeHash: string;
  createdAtIso: string;
  lastLoginIso: string;
  storeJson: string | null;
  cosmeticsJson: string | null;
}

export type AuthActionResult =
  | { ok: true; session: DetectiveAccountSession }
  | { ok: false; error: string; field?: 'username' | 'passcode' | 'ageConfirmed' };

let cachedRawSession: string | null | undefined;
let cachedSessionValue: DetectiveAccountSession | null = null;

function isBrowserStorageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(window.localStorage);
  } catch {
    return false;
  }
}

function emitAuthChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

function emitStoreAndCosmeticsUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(STORE_UPDATED_EVENT));
  window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
}

function normalizeUsername(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_ALIAS_LENGTH).trim();
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(16).slice(2, 18);
}

/**
 * Deterministic salted hash helper so raw passcodes are never written to localStorage.
 */
export function hashPasscode(passcode: string, salt: string): string {
  const input = `${salt}:${passcode}:redtail-salt-v1`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let round = 0; round < 64; round += 1) {
    for (let i = 0; i < input.length; i += 1) {
      const code = input.charCodeAt(i);
      h1 ^= code ^ ((round + i) & 0xff);
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = (h2 + Math.imul(h1 ^ code, 0x85ebca6b)) >>> 0;
      h2 = ((h2 << 13) | (h2 >>> 19)) >>> 0;
    }
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

function readStoredAccounts(): StoredDetectiveAccount[] {
  if (!isBrowserStorageAvailable()) return [];
  try {
    const raw = window.localStorage.getItem(AUTH_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredDetectiveAccount =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StoredDetectiveAccount).username === 'string' &&
        typeof (item as StoredDetectiveAccount).usernameKey === 'string' &&
        typeof (item as StoredDetectiveAccount).salt === 'string' &&
        typeof (item as StoredDetectiveAccount).passcodeHash === 'string',
    );
  } catch {
    return [];
  }
}

function writeStoredAccounts(accounts: StoredDetectiveAccount[]): void {
  if (!isBrowserStorageAvailable()) return;
  try {
    window.localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function writeActiveSession(session: DetectiveAccountSession): void {
  if (!isBrowserStorageAvailable()) return;
  try {
    window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeToAuth(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === AUTH_SESSION_KEY || e.key === AUTH_ACCOUNTS_KEY) {
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(AUTH_CHANGED_EVENT, listener);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(AUTH_CHANGED_EVENT, listener);
  };
}

export function getAuthSessionSnapshot(): DetectiveAccountSession | null {
  if (!isBrowserStorageAvailable()) return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(AUTH_SESSION_KEY);
  } catch {
    raw = null;
  }

  if (raw === cachedRawSession) {
    return cachedSessionValue;
  }
  cachedRawSession = raw;

  if (!raw) {
    cachedSessionValue = null;
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<DetectiveAccountSession>;
    if (
      parsed &&
      typeof parsed.username === 'string' &&
      parsed.username.length > 0 &&
      typeof parsed.createdAtIso === 'string'
    ) {
      cachedSessionValue = {
        username: parsed.username,
        createdAtIso: parsed.createdAtIso,
        lastLoginIso:
          typeof parsed.lastLoginIso === 'string'
            ? parsed.lastLoginIso
            : parsed.createdAtIso,
      };
      return cachedSessionValue;
    }
  } catch {
    // Fall through
  }

  cachedSessionValue = null;
  return null;
}

export function getServerAuthSessionSnapshot(): DetectiveAccountSession | null {
  return null;
}

export function getRegisteredAccountCount(): number {
  return readStoredAccounts().length;
}

export function syncActiveAccountSnapshot(): void {
  if (!isBrowserStorageAvailable()) return;
  const session = getAuthSessionSnapshot();
  if (!session) return;
  const usernameKey = session.username.trim().toLowerCase();
  const accounts = readStoredAccounts();
  const idx = accounts.findIndex((a) => a.usernameKey === usernameKey);
  if (idx < 0) return;

  const storeJson = window.localStorage.getItem(STORAGE_KEY);
  const cosmeticsJson = window.localStorage.getItem(COSMETICS_STORAGE_KEY);
  accounts[idx] = {
    ...accounts[idx]!,
    storeJson,
    cosmeticsJson,
  };
  writeStoredAccounts(accounts);
}

export function registerDetectiveAccount(input: {
  username: string;
  passcode: string;
  ageConfirmed: boolean;
}): AuthActionResult {
  const cleanUsername = normalizeUsername(input.username);
  if (cleanUsername.length < 3) {
    return {
      ok: false,
      field: 'username',
      error: 'Choose a Detective Username with at least 3 characters.',
    };
  }
  if (detectPiiInAlias(cleanUsername)) {
    return {
      ok: false,
      field: 'username',
      error:
        'For your safety, do not use an account contact string or digits like a phone number—pick a fun detective handle.',
    };
  }

  const passcode = typeof input.passcode === 'string' ? input.passcode.trim() : '';
  if (passcode.length < 4 || passcode.length > 32) {
    return {
      ok: false,
      field: 'passcode',
      error: 'Passcode must be between 4 and 32 characters.',
    };
  }

  if (input.ageConfirmed !== true) {
    return {
      ok: false,
      field: 'ageConfirmed',
      error: 'Please confirm you are 13 or older before creating an account.',
    };
  }

  const accounts = readStoredAccounts();
  const usernameKey = cleanUsername.toLowerCase();
  if (accounts.some((a) => a.usernameKey === usernameKey)) {
    return {
      ok: false,
      field: 'username',
      error: 'That Detective Username already exists on this browser. Switch to Sign In.',
    };
  }

  const nowIso = new Date().toISOString();
  const salt = generateSalt();
  const passcodeHash = hashPasscode(passcode, salt);
  const currentStoreJson = isBrowserStorageAvailable()
    ? window.localStorage.getItem(STORAGE_KEY)
    : null;
  const currentCosmeticsJson = isBrowserStorageAvailable()
    ? window.localStorage.getItem(COSMETICS_STORAGE_KEY)
    : null;

  const newAccount: StoredDetectiveAccount = {
    username: cleanUsername,
    usernameKey,
    salt,
    passcodeHash,
    createdAtIso: nowIso,
    lastLoginIso: nowIso,
    storeJson: currentStoreJson,
    cosmeticsJson: currentCosmeticsJson,
  };

  writeStoredAccounts([...accounts, newAccount]);
  const session: DetectiveAccountSession = {
    username: cleanUsername,
    createdAtIso: nowIso,
    lastLoginIso: nowIso,
  };
  writeActiveSession(session);
  emitAuthChanged();
  return { ok: true, session };
}

export function loginDetectiveAccount(input: {
  username: string;
  passcode: string;
}): AuthActionResult {
  const cleanUsername = normalizeUsername(input.username);
  if (!cleanUsername) {
    return {
      ok: false,
      field: 'username',
      error: 'Enter your Detective Username.',
    };
  }

  const passcode = typeof input.passcode === 'string' ? input.passcode.trim() : '';
  if (!passcode) {
    return {
      ok: false,
      field: 'passcode',
      error: 'Enter your secret passcode.',
    };
  }

  const accounts = readStoredAccounts();
  const usernameKey = cleanUsername.toLowerCase();
  const idx = accounts.findIndex((a) => a.usernameKey === usernameKey);
  if (idx < 0) {
    return {
      ok: false,
      field: 'username',
      error: 'No detective account found with that username on this browser.',
    };
  }

  const acct = accounts[idx]!;
  if (hashPasscode(passcode, acct.salt) !== acct.passcodeHash) {
    return {
      ok: false,
      field: 'passcode',
      error: 'Incorrect passcode. Please try again.',
    };
  }

  // Save current session before switching
  syncActiveAccountSnapshot();

  const nowIso = new Date().toISOString();
  accounts[idx] = {
    ...acct,
    lastLoginIso: nowIso,
  };
  writeStoredAccounts(accounts);

  if (isBrowserStorageAvailable()) {
    if (acct.storeJson) {
      window.localStorage.setItem(STORAGE_KEY, acct.storeJson);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    if (acct.cosmeticsJson) {
      window.localStorage.setItem(COSMETICS_STORAGE_KEY, acct.cosmeticsJson);
    } else {
      window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
    }
    emitStoreAndCosmeticsUpdated();
  }

  const session: DetectiveAccountSession = {
    username: acct.username,
    createdAtIso: acct.createdAtIso,
    lastLoginIso: nowIso,
  };
  writeActiveSession(session);
  emitAuthChanged();
  return { ok: true, session };
}

export function logoutDetectiveAccount(): void {
  if (!isBrowserStorageAvailable()) return;
  syncActiveAccountSnapshot();
  try {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  clearStoreState();
  emitStoreAndCosmeticsUpdated();
  emitAuthChanged();
}
