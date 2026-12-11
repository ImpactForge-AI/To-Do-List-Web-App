import {themes, themeModes, type ThemeSlug} from '../../astryx-themes';

export type ThemeMode = 'dark' | 'light' | 'system';
export type Density = 'comfortable' | 'compact';

/** Resolve a theme preference to one of the two built Astryx themes. Dark is the default. */
export const resolveTheme = (mode: ThemeMode, systemDark: boolean): ThemeSlug => {
  const isLight = mode === 'light' || (mode === 'system' && !systemDark);
  return isLight ? 'atf-forest-light' : 'atf-forest';
};

/** Apply the resolved theme, colour scheme and density to the document. */
export const applyTheme = (
  slug: ThemeSlug,
  isLight: boolean,
  density: Density,
): void => {
  document.documentElement.dataset.astryxTheme = slug;
  document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';
  document.documentElement.classList.toggle(
    'atf-density-compact',
    density === 'compact',
  );
};

/** Props for the Astryx Theme provider from a resolved slug. */
export const getThemeProps = (
  slug: ThemeSlug,
): {theme: (typeof themes)[ThemeSlug]; mode: 'light' | 'dark' | 'system'} => ({
  theme: themes[slug],
  mode: themeModes[slug] ?? 'system',
});
