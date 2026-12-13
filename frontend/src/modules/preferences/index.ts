import type {ThemeMode} from '../theme';

export type Preferences = {themeMode: ThemeMode};

export const PREFERENCES_KEY = 'atf.preferences.v1';

const defaults: Preferences = {themeMode: 'system'};

/** Device-local preferences only; the profiles table has no preference columns. */
export const getPreferences = (): Preferences => {
  if (typeof localStorage === 'undefined') return {...defaults};
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return {...defaults};
    const stored = JSON.parse(raw) as Partial<Preferences>;
    const mode = stored.themeMode;
    return {
      themeMode: mode === 'dark' || mode === 'light' || mode === 'system' ? mode : defaults.themeMode,
    };
  } catch {
    return {...defaults};
  }
};

export const setPreferences = (patch: Partial<Preferences>): Preferences => {
  const next = {...getPreferences(), ...patch};
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
  } catch {
    // Preferences are cosmetic; a blocked storage must not break the app.
  }
  return next;
};
