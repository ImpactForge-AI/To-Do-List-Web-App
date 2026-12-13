import {Theme} from '@astryxdesign/core/theme';
import {useCallback, useEffect, useMemo, useState, type ReactNode} from 'react';
import {getPreferences, setPreferences} from '../preferences';
import {ThemeContext} from './context';
import type {ThemeMode} from './index';
import {applyTheme, getThemeProps, resolveTheme} from './index';

/** The single owner of theme mode: UI state now, localStorage on refresh. */
export function ThemeProvider({children}: {children: ReactNode}) {
  const [mode, setModeState] = useState<ThemeMode>(() => getPreferences().themeMode);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && 'matchMedia' in window
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true,
  );

  useEffect(() => {
    if (!('matchMedia' in window)) return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const slug = resolveTheme(mode, systemDark);
  useEffect(() => {
    applyTheme(slug, slug === 'atf-forest-light', 'comfortable');
  }, [slug]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    setPreferences({themeMode: next});
  }, []);

  const value = useMemo(() => ({mode, setMode}), [mode, setMode]);

  return (
    <Theme {...getThemeProps(slug)}>
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    </Theme>
  );
}
