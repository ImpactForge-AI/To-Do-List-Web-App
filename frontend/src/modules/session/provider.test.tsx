import {render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes, useLocation} from 'react-router-dom';
import {describe, expect, it, vi} from 'vitest';
import {GuestOnly, RequireAuth} from '../../components/auth/Guards';
import {useSession, type SessionAdapter, type SessionUser} from './context';
import {SessionProvider} from './provider';

const user: SessionUser = {id: 'u1', email: 'alex@example.com', name: 'Alex Morgan'};

const adapterWith = (overrides: Partial<SessionAdapter> = {}): SessionAdapter => ({
  getSession: vi.fn(async () => user),
  onChange: vi.fn(() => () => {}),
  signIn: vi.fn(async () => ({ok: true})),
  signUp: vi.fn(async () => ({ok: true, confirmationRequired: true})),
  signOut: vi.fn(async () => {}),
  resendConfirmation: vi.fn(async () => ({ok: true})),
  sendPasswordReset: vi.fn(async () => ({ok: true})),
  updatePassword: vi.fn(async () => ({ok: true})),
  exchangeCodeForSession: vi.fn(async () => ({ok: true})),
  verifyOtp: vi.fn(async () => ({ok: true})),
  ...overrides,
});

const Probe = () => {
  const {status, user: current} = useSession();
  return <span>{`${status}:${current?.email ?? 'none'}`}</span>;
};

const LoginProbe = () => {
  const location = useLocation();
  return <span>{`login:${(location.state as {from?: string} | null)?.from ?? 'none'}`}</span>;
};

describe('session provider', () => {
  it('restores an existing session on load', async () => {
    render(
      <SessionProvider adapter={adapterWith()}>
        <Probe />
      </SessionProvider>,
    );
    expect(await screen.findByText('authenticated:alex@example.com')).toBeTruthy();
  });

  it('renders a neutral state while the session is loading', async () => {
    let resolve!: (value: SessionUser | null) => void;
    const pending = new Promise<SessionUser | null>(resolve_ => {
      resolve = resolve_;
    });
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <SessionProvider adapter={adapterWith({getSession: () => pending})}>
          <Routes>
            <Route
              path="/protected"
              element={
                <RequireAuth>
                  <span>protected content</span>
                </RequireAuth>
              }
            />
            <Route path="/login" element={<LoginProbe />} />
          </Routes>
        </SessionProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('Loading…')).toBeTruthy();
    expect(screen.queryByText('protected content')).toBeNull();
    expect(screen.queryByText(/^login:/)).toBeNull();
    resolve(null);
  });

  it('redirects a guest to login and preserves the intended path', async () => {
    render(
      <MemoryRouter initialEntries={['/protected']}>
        <SessionProvider adapter={adapterWith({getSession: async () => null})}>
          <Routes>
            <Route
              path="/protected"
              element={
                <RequireAuth>
                  <span>protected content</span>
                </RequireAuth>
              }
            />
            <Route path="/login" element={<LoginProbe />} />
          </Routes>
        </SessionProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText('login:/protected')).toBeTruthy();
  });

  it('redirects an authenticated guest-only visitor to the app', async () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <SessionProvider adapter={adapterWith()}>
          <Routes>
            <Route
              path="/login"
              element={
                <GuestOnly>
                  <span>login form</span>
                </GuestOnly>
              }
            />
            <Route path="/" element={<span>app home</span>} />
          </Routes>
        </SessionProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText('app home')).toBeTruthy();
  });
});
