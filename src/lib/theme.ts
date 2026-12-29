export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'redtail_theme_v1';
export const THEME_CHANGED_EVENT = 'redtail-theme-change';

export function getStoredTheme(): ThemeMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' || raw === 'light' ? raw : null;
  } catch {
    return null;
  }
}

export function resolveInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  return getStoredTheme() ?? 'light';
}

export function getThemeSnapshot(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
  }
  return resolveInitialTheme();
}

export function getServerThemeSnapshot(): ThemeMode {
  return 'light';
}

export function subscribeToTheme(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(THEME_CHANGED_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(THEME_CHANGED_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new Event(THEME_CHANGED_EVENT));
  }
}
