export const TUTORIAL_STORAGE_KEY = 'redtail_tutorial_v1';
export const TUTORIAL_CHANGED_EVENT = 'redtail-tutorial-change';
export const TUTORIAL_TOTAL_STEPS = 5;

export type TutorialStatus = 'unseen' | 'in_progress' | 'completed' | 'skipped';
export type TutorialInvoiceRowId = 'date' | 'wire' | 'item';
export type TutorialDealScenario = 'clean' | 'inflated';

export interface TutorialProgressState {
  status: TutorialStatus;
  step: number;
  activeVocabId: string;
  selectedRowId: TutorialInvoiceRowId | null;
  clueFound: boolean;
  dealScenario: TutorialDealScenario;
}

interface TutorialStorageEnvelope {
  byUser: Record<string, TutorialProgressState>;
}

export const DEFAULT_TUTORIAL_PROGRESS: TutorialProgressState = {
  status: 'unseen',
  step: 0,
  activeVocabId: 'invoice-splitting',
  selectedRowId: null,
  clueFound: false,
  dealScenario: 'clean',
};

const VALID_VOCAB_IDS = new Set(['invoice-splitting', 'shell-vendor']);
const VALID_ROW_IDS = new Set<TutorialInvoiceRowId>(['date', 'wire', 'item']);

function sanitizeTutorialEntry(entry: unknown): TutorialProgressState {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return DEFAULT_TUTORIAL_PROGRESS;
  }
  const rec = entry as Record<string, unknown>;
  const status: TutorialStatus =
    rec.status === 'in_progress' ||
    rec.status === 'completed' ||
    rec.status === 'skipped' ||
    rec.status === 'unseen'
      ? rec.status
      : 'unseen';
  const rawStep =
    typeof rec.step === 'number' && Number.isFinite(rec.step)
      ? Math.floor(rec.step)
      : 0;
  const step = Math.max(0, Math.min(TUTORIAL_TOTAL_STEPS - 1, rawStep));
  const activeVocabId =
    typeof rec.activeVocabId === 'string' &&
    VALID_VOCAB_IDS.has(rec.activeVocabId)
      ? rec.activeVocabId
      : DEFAULT_TUTORIAL_PROGRESS.activeVocabId;
  const selectedRowId =
    typeof rec.selectedRowId === 'string' &&
    VALID_ROW_IDS.has(rec.selectedRowId as TutorialInvoiceRowId)
      ? (rec.selectedRowId as TutorialInvoiceRowId)
      : null;
  const clueFound = rec.clueFound === true;
  const dealScenario: TutorialDealScenario =
    rec.dealScenario === 'inflated' ? 'inflated' : 'clean';

  return {
    status,
    step,
    activeVocabId,
    selectedRowId,
    clueFound,
    dealScenario,
  };
}

function parseEnvelope(raw: string | null): TutorialStorageEnvelope {
  if (!raw) return { byUser: {} };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { byUser: {} };
    }
    const rec = parsed as Record<string, unknown>;
    if (!rec.byUser || typeof rec.byUser !== 'object' || Array.isArray(rec.byUser)) {
      return { byUser: {} };
    }
    const byUser: Record<string, TutorialProgressState> = {};
    for (const [uid, entry] of Object.entries(rec.byUser as Record<string, unknown>)) {
      if (uid) {
        byUser[uid] = sanitizeTutorialEntry(entry);
      }
    }
    return { byUser };
  } catch {
    return { byUser: {} };
  }
}

export function parseTutorialProgressForUser(
  raw: string | null,
  userId: string | null,
): TutorialProgressState {
  if (!userId || !raw) return DEFAULT_TUTORIAL_PROGRESS;
  const envelope = parseEnvelope(raw);
  return envelope.byUser[userId] ?? DEFAULT_TUTORIAL_PROGRESS;
}

export function getRawTutorialSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TUTORIAL_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getServerRawTutorialSnapshot(): null {
  return null;
}

export function loadTutorialProgressForUser(userId: string): TutorialProgressState {
  return parseTutorialProgressForUser(getRawTutorialSnapshot(), userId);
}

export function saveTutorialProgressForUser(
  userId: string,
  next: TutorialProgressState,
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const envelope = parseEnvelope(getRawTutorialSnapshot());
    envelope.byUser[userId] = sanitizeTutorialEntry(next);
    window.localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(envelope));
    window.dispatchEvent(new Event(TUTORIAL_CHANGED_EVENT));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function clearTutorialProgressForUser(userId: string): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const envelope = parseEnvelope(getRawTutorialSnapshot());
    if (!(userId in envelope.byUser)) return;
    delete envelope.byUser[userId];
    window.localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(envelope));
    window.dispatchEvent(new Event(TUTORIAL_CHANGED_EVENT));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function clearTutorialStatus(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TUTORIAL_STORAGE_KEY);
    window.dispatchEvent(new Event(TUTORIAL_CHANGED_EVENT));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function subscribeTutorialProgress(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || event.key === TUTORIAL_STORAGE_KEY) {
      onChange();
    }
  };
  const handleCustom = () => {
    onChange();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(TUTORIAL_CHANGED_EVENT, handleCustom);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(TUTORIAL_CHANGED_EVENT, handleCustom);
  };
}
