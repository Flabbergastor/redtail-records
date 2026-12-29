'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CASE_DRAFTS_STORAGE_KEY } from '@/lib/caseDraftStorage';
import {
  COSMETICS_CHANGED_EVENT,
  COSMETICS_STORAGE_KEY,
  getCosmeticsSnapshot,
} from '@/lib/cosmetics';
import { detectPiiInAlias, sanitizeAlias } from '@/lib/privacy';
import {
  STORAGE_KEY,
  STORE_UPDATED_EVENT,
  clearStoreState,
  loadStoreState,
  saveStoreState,
} from '@/lib/storage';
import { clearTutorialProgressForUser } from '@/lib/tutorialStorage';
import { usePlayer } from './PlayerProvider';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export type AuthSubmitResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; field?: string };

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  accountDeleted: boolean;
  clearAccountDeleted: () => void;
  signup: (input: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    ageConfirmed: boolean;
  }) => Promise<AuthSubmitResult>;
  login: (input: {
    identifier: string;
    password: string;
  }) => Promise<AuthSubmitResult>;
  logout: () => Promise<void>;
  updateProfile: (input: {
    fullName: string;
    username: string;
    email: string;
  }) => Promise<AuthSubmitResult>;
  changePassword: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<{ ok: true } | { ok: false; error: string; field?: string }>;
  clearAccountProgress: () => Promise<
    { ok: true } | { ok: false; error: string }
  >;
  deleteAccount: (
    confirmation: string,
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  syncNow: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readLocalJson(key: string): unknown | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function getSafeAlias(username: string): string {
  if (detectPiiInAlias(username)) return 'Detective Fox';
  return sanitizeAlias(username);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { submitOnboarding } = usePlayer();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accountDeleted, setAccountDeleted] = useState(false);
  const isApplyingRemoteRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);

  const clearAccountDeleted = useCallback(() => {
    setAccountDeleted(false);
  }, []);

  const applyAuthenticatedState = useCallback(
    (
      nextUser: AuthUser,
      cloudProgress: unknown,
      cloudCosmetics: unknown,
      resetIfEmpty: boolean,
    ) => {
      isApplyingRemoteRef.current = true;
      try {
        const safeAlias = getSafeAlias(nextUser.username);
        if (typeof window !== 'undefined') {
          if (
            cloudProgress &&
            typeof cloudProgress === 'object' &&
            (cloudProgress as { version?: unknown }).version === 1
          ) {
            const normalizedProgress = {
              ...(cloudProgress as Record<string, unknown>),
              player: {
                alias: safeAlias,
                ageConfirmed: true,
                confirmedAtIso: new Date().toISOString(),
              },
            };
            window.localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(normalizedProgress),
            );
            window.dispatchEvent(new Event(STORE_UPDATED_EVENT));
          } else if (resetIfEmpty) {
            clearStoreState();
            submitOnboarding({ alias: safeAlias, ageConfirmed: true });
          } else {
            submitOnboarding({ alias: safeAlias, ageConfirmed: true });
          }

          if (cloudCosmetics && typeof cloudCosmetics === 'object') {
            window.localStorage.setItem(
              COSMETICS_STORAGE_KEY,
              JSON.stringify(cloudCosmetics),
            );
            window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
          } else if (resetIfEmpty) {
            window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
            window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
          }
        }
      } finally {
        window.setTimeout(() => {
          isApplyingRemoteRef.current = false;
        }, 50);
      }
    },
    [submitOnboarding],
  );

  // Restore active Supabase cookie session on initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/session', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          authenticated?: boolean;
          user?: AuthUser | null;
          progress?: unknown;
          cosmetics?: unknown;
        };
        if (data.authenticated && data.user) {
          applyAuthenticatedState(
            data.user,
            data.progress ?? null,
            data.cosmetics ?? null,
            false,
          );
          if (active) setUser(data.user);
        }
      } catch {
        // Keep unauthenticated state on network error
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [applyAuthenticatedState]);

  const syncNow = useCallback(async () => {
    if (!user || typeof window === 'undefined') return;
    try {
      const progress = loadStoreState();
      const cosmetics = getCosmeticsSnapshot();
      await fetch('/api/auth/sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress, cosmetics }),
      });
    } catch {
      // Best-effort cloud sync
    }
  }, [user]);

  // Auto-sync progress and cosmetics to Supabase when logged in
  useEffect(() => {
    if (!user || typeof window === 'undefined') return;

    const scheduleSync = () => {
      if (isApplyingRemoteRef.current) return;
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
      syncTimerRef.current = window.setTimeout(() => {
        void syncNow();
      }, 1200);
    };

    window.addEventListener(STORE_UPDATED_EVENT, scheduleSync);
    window.addEventListener(COSMETICS_CHANGED_EVENT, scheduleSync);
    return () => {
      window.removeEventListener(STORE_UPDATED_EVENT, scheduleSync);
      window.removeEventListener(COSMETICS_CHANGED_EVENT, scheduleSync);
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [user, syncNow]);

  const signup = useCallback(
    async (input: {
      fullName: string;
      username: string;
      email: string;
      password: string;
      ageConfirmed: boolean;
    }): Promise<AuthSubmitResult> => {
      try {
        const currentProgress = readLocalJson(STORAGE_KEY);
        const currentCosmetics = readLocalJson(COSMETICS_STORAGE_KEY);
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: input.fullName,
            username: input.username,
            email: input.email,
            password: input.password,
            ageConfirmed: input.ageConfirmed,
            progress: currentProgress,
            cosmetics: currentCosmetics,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          user?: AuthUser;
          progress?: unknown;
          cosmetics?: unknown;
          error?: string;
          field?: string;
        };
        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? 'Could not create account.',
            field: data.field,
          };
        }

        // Preserve any local store progress that was uploaded during signup
        const safeAlias = getSafeAlias(data.user.username);
        const mergedStore = loadStoreState();
        saveStoreState({
          ...mergedStore,
          player: {
            alias: safeAlias,
            ageConfirmed: true,
            confirmedAtIso: new Date().toISOString(),
          },
        });
        setAccountDeleted(false);
        setUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return {
          ok: false,
          error: 'Network error creating account. Please try again.',
        };
      }
    },
    [],
  );

  const login = useCallback(
    async (input: {
      identifier: string;
      password: string;
    }): Promise<AuthSubmitResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: input.identifier,
            password: input.password,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          user?: AuthUser;
          progress?: unknown;
          cosmetics?: unknown;
          error?: string;
          field?: string;
        };
        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? 'Invalid email/username or password.',
            field: data.field,
          };
        }

        applyAuthenticatedState(
          data.user,
          data.progress ?? null,
          data.cosmetics ?? null,
          true,
        );
        setAccountDeleted(false);
        setUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return {
          ok: false,
          error: 'Network error signing in. Please try again.',
        };
      }
    },
    [applyAuthenticatedState],
  );

  const logout = useCallback(async () => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    if (user) {
      await syncNow();
    }
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      // Clear local session regardless
    }

    isApplyingRemoteRef.current = true;
    try {
      clearStoreState();
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
        window.localStorage.removeItem(CASE_DRAFTS_STORAGE_KEY);
        window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
      }
      setUser(null);
    } finally {
      window.setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 50);
    }
  }, [user, syncNow]);

  const updateProfile = useCallback(
    async (input: {
      fullName: string;
      username: string;
      email: string;
    }): Promise<AuthSubmitResult> => {
      try {
        const res = await fetch('/api/auth/account', {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'profile',
            fullName: input.fullName,
            username: input.username,
            email: input.email,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          user?: AuthUser;
          error?: string;
          field?: string;
        };
        if (!res.ok || !data.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? 'Could not update profile.',
            field: data.field,
          };
        }

        const safeAlias = getSafeAlias(data.user.username);
        const currentStore = loadStoreState();
        const updatedCert = currentStore.certification.certificate
          ? {
              ...currentStore.certification.certificate,
              recipientAlias: data.user.fullName,
            }
          : undefined;
        saveStoreState({
          ...currentStore,
          player: {
            alias: safeAlias,
            ageConfirmed: true,
            confirmedAtIso:
              currentStore.player?.confirmedAtIso ?? new Date().toISOString(),
          },
          certification: updatedCert
            ? {
                ...currentStore.certification,
                certificate: updatedCert,
              }
            : currentStore.certification,
        });
        setUser(data.user);
        return { ok: true, user: data.user };
      } catch {
        return {
          ok: false,
          error: 'Network error updating profile. Please try again.',
        };
      }
    },
    [],
  );

  const changePassword = useCallback(
    async (input: {
      currentPassword: string;
      newPassword: string;
    }): Promise<{ ok: true } | { ok: false; error: string; field?: string }> => {
      try {
        const res = await fetch('/api/auth/account', {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'password',
            currentPassword: input.currentPassword,
            newPassword: input.newPassword,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          user?: AuthUser;
          error?: string;
          field?: string;
        };
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error ?? 'Could not update password.',
            field: data.field,
          };
        }
        if (data.user) {
          setUser(data.user);
        }
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Network error updating password. Please try again.',
        };
      }
    },
    [],
  );

  const clearAccountProgress = useCallback(async (): Promise<
    { ok: true } | { ok: false; error: string }
  > => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }

    try {
      const res = await fetch('/api/auth/account', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_progress' }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error ?? 'Could not delete saved progress.',
        };
      }

      isApplyingRemoteRef.current = true;
      try {
        clearStoreState();
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
          window.localStorage.removeItem(CASE_DRAFTS_STORAGE_KEY);
          window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
        }
        if (user) {
          submitOnboarding({
            alias: getSafeAlias(user.username),
            ageConfirmed: true,
          });
        }
      } finally {
        window.setTimeout(() => {
          isApplyingRemoteRef.current = false;
        }, 50);
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Network error deleting saved progress. Please try again.',
      };
    }
  }, [submitOnboarding, user]);

  const deleteAccount = useCallback(
    async (
      confirmation: string,
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }

      try {
        const res = await fetch('/api/auth/delete-account', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ confirmation }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error ?? 'Could not delete account.',
          };
        }

        isApplyingRemoteRef.current = true;
        try {
          if (user?.id) {
            clearTutorialProgressForUser(user.id);
          }
          clearStoreState();
          if (typeof window !== 'undefined') {
            window.localStorage.removeItem(COSMETICS_STORAGE_KEY);
            window.localStorage.removeItem(CASE_DRAFTS_STORAGE_KEY);
            window.dispatchEvent(new Event(COSMETICS_CHANGED_EVENT));
          }
          setAccountDeleted(true);
          setUser(null);
        } finally {
          window.setTimeout(() => {
            isApplyingRemoteRef.current = false;
          }, 50);
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Network error deleting account. Please try again.',
        };
      }
    },
    [user?.id],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      accountDeleted,
      clearAccountDeleted,
      signup,
      login,
      logout,
      updateProfile,
      changePassword,
      clearAccountProgress,
      deleteAccount,
      syncNow,
    }),
    [
      user,
      isLoading,
      accountDeleted,
      clearAccountDeleted,
      signup,
      login,
      logout,
      updateProfile,
      changePassword,
      clearAccountProgress,
      deleteAccount,
      syncNow,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
