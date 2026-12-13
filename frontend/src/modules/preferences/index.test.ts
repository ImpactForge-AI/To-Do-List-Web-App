import {beforeEach, describe, expect, it} from 'vitest';
import {getPreferences, PREFERENCES_KEY, setPreferences} from './index';

beforeEach(() => localStorage.clear());

describe('preferences', () => {
  it('defaults to the system theme', () => {
    expect(getPreferences().themeMode).toBe('system');
  });

  it('persists and restores a chosen theme mode', () => {
    setPreferences({themeMode: 'light'});
    expect(getPreferences().themeMode).toBe('light');
  });

  it('ignores a corrupt stored value', () => {
    localStorage.setItem(PREFERENCES_KEY, '{not json');
    expect(getPreferences().themeMode).toBe('system');
  });
});
