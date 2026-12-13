import {createContext, useContext} from 'react';
import type {ThemeMode} from './index';

export type ThemeValue = {mode: ThemeMode; setMode: (mode: ThemeMode) => void};

export const ThemeContext = createContext<ThemeValue | null>(null);

export function useThemeMode() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useThemeMode must be used inside ThemeProvider');
  return value;
}
