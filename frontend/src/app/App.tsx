import {BrowserRouter} from 'react-router-dom';
import {ProfileProvider} from '../modules/profile/provider';
import {supabaseProfileAdapter} from '../modules/profile/supabase';
import {SessionProvider} from '../modules/session/provider';
import {supabaseSessionAdapter} from '../modules/session/supabase';
import {ThemeProvider} from '../modules/theme/provider';
import {WorkspaceProvider} from '../modules/workspace/provider';
import {supabaseWorkspaceAdapter} from '../modules/workspace/supabase';
import {AppRoutes} from './routes';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <SessionProvider adapter={supabaseSessionAdapter}>
          <ProfileProvider adapter={supabaseProfileAdapter}>
            <WorkspaceProvider adapter={supabaseWorkspaceAdapter}>
              <AppRoutes />
            </WorkspaceProvider>
          </ProfileProvider>
        </SessionProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
