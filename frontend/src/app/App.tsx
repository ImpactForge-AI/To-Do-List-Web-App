import {Theme} from '@astryxdesign/core/theme';
import {useEffect, useState} from 'react';
import {BrowserRouter} from 'react-router-dom';
import {SessionProvider} from '../modules/session/provider';
import {supabaseSessionAdapter} from '../modules/session/supabase';
import {applyTheme, getThemeProps, resolveTheme} from '../modules/theme';
import {WorkspaceProvider} from '../modules/workspace/provider';
import {supabaseWorkspaceAdapter} from '../modules/workspace/supabase';
import {AppRoutes} from './routes';

export default function App() {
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

  const slug = resolveTheme('system', systemDark);

  useEffect(() => {
    applyTheme(slug, slug === 'atf-forest-light', 'comfortable');
  }, [slug]);

  return (
    <Theme {...getThemeProps(slug)}>
      <BrowserRouter>
        <SessionProvider adapter={supabaseSessionAdapter}>
          <WorkspaceProvider adapter={supabaseWorkspaceAdapter}>
            <AppRoutes />
          </WorkspaceProvider>
        </SessionProvider>
      </BrowserRouter>
    </Theme>
  );
}
