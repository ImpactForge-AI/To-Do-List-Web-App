import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it} from 'vitest';
import {getPreferences, setPreferences} from '../preferences';
import {useThemeMode} from './context';
import {ThemeProvider} from './provider';

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.astryxTheme;
});

const Probe = () => {
  const {mode, setMode} = useThemeMode();
  return <button onClick={() => setMode('light')}>{mode}</button>;
};

describe('theme provider', () => {
  it('applies and persists a new mode immediately', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);
    expect(document.documentElement.dataset.astryxTheme).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'system'}));
    expect(screen.getByRole('button').textContent).toBe('light');
    expect(document.documentElement.dataset.astryxTheme).toBe('atf-forest-light');
    expect(getPreferences().themeMode).toBe('light');
  });

  it('restores the stored mode on mount', () => {
    setPreferences({themeMode: 'light'});
    render(<ThemeProvider><Probe /></ThemeProvider>);
    expect(screen.getByRole('button').textContent).toBe('light');
    expect(document.documentElement.dataset.astryxTheme).toBe('atf-forest-light');
  });
});
