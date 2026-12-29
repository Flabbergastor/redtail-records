'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { getPublicEnvStatus } from '@/config/env';
import { validateDetectiveOnboarding } from '@/lib/privacy';
import {
  STORAGE_KEY,
  STORE_UPDATED_EVENT,
  clearStoreState,
  loadStoreState,
  parseStoreState,
  saveStoreState,
  withPlayerProfile,
} from '@/lib/storage';
import type { PlayerProfile, RedtailStoreState } from '@/types';

export type SubmitOnboardingResult =
  | { ok: true; profile: PlayerProfile }
  | { ok: false; error: string; field: 'alias' | 'ageConfirmed' };

export interface PlayerContextValue {
  store: RedtailStoreState;
  isHydrated: boolean;
  isGateConfirmed: boolean;
  isGateModalOpen: boolean;
  pendingRedirect: string | null;
  openGateModal: (redirectTo?: string) => void;
  closeGateModal: () => void;
  submitOnboarding: (input: {
    alias: string;
    ageConfirmed: boolean;
  }) => SubmitOnboardingResult;
  updateStore: (
    updater: (prev: RedtailStoreState) => RedtailStoreState,
  ) => RedtailStoreState;
  resetLocalData: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function subscribeHydration(): () => void {
  return () => {};
}

function subscribeLocalStore(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === STORAGE_KEY) {
      onStoreChange();
    }
  };
  const handleCustom = () => {
    onStoreChange();
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener(STORE_UPDATED_EVENT, handleCustom);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(STORE_UPDATED_EVENT, handleCustom);
  };
}

function getRawStoreSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerStoreSnapshot(): string | null {
  return null;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const freeLimit = useMemo(() => getPublicEnvStatus().certFreeLimit, []);
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const rawSnapshot = useSyncExternalStore(
    subscribeLocalStore,
    getRawStoreSnapshot,
    getServerStoreSnapshot,
  );

  const store = useMemo(
    () => parseStoreState(rawSnapshot, freeLimit),
    [rawSnapshot, freeLimit],
  );

  const [isGateModalOpen, setIsGateModalOpen] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);

  const openGateModal = useCallback((redirectTo?: string) => {
    setPendingRedirect(redirectTo ?? null);
    setIsGateModalOpen(true);
  }, []);

  const closeGateModal = useCallback(() => {
    setIsGateModalOpen(false);
    setPendingRedirect(null);
  }, []);

  const submitOnboarding = useCallback(
    (input: { alias: string; ageConfirmed: boolean }): SubmitOnboardingResult => {
      const validation = validateDetectiveOnboarding(input);
      if (!validation.valid) {
        return {
          ok: false,
          error: validation.error,
          field: validation.errorField,
        };
      }

      const profile: PlayerProfile = {
        alias: validation.sanitizedAlias,
        ageConfirmed: true,
        confirmedAtIso: new Date().toISOString(),
      };

      const current = loadStoreState(freeLimit);
      const next = withPlayerProfile(current, profile);
      saveStoreState(next);

      return { ok: true, profile };
    },
    [freeLimit],
  );

  const updateStore = useCallback(
    (updater: (prev: RedtailStoreState) => RedtailStoreState) => {
      const current = loadStoreState(freeLimit);
      const next = updater(current);
      saveStoreState(next);
      return next;
    },
    [freeLimit],
  );

  const resetLocalData = useCallback(() => {
    clearStoreState();
  }, []);

  const isGateConfirmed = store.player?.ageConfirmed === true;

  const value = useMemo<PlayerContextValue>(
    () => ({
      store,
      isHydrated,
      isGateConfirmed,
      isGateModalOpen,
      pendingRedirect,
      openGateModal,
      closeGateModal,
      submitOnboarding,
      updateStore,
      resetLocalData,
    }),
    [
      store,
      isHydrated,
      isGateConfirmed,
      isGateModalOpen,
      pendingRedirect,
      openGateModal,
      closeGateModal,
      submitOnboarding,
      updateStore,
      resetLocalData,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return ctx;
}
