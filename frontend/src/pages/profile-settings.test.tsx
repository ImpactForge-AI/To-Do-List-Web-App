import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {act, type ReactNode} from 'react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import type {ProfileAdapter} from '../modules/profile/context';
import {ProfileProvider} from '../modules/profile/provider';
import type {Profile as ProfileRecord} from '../modules/profile/types';
import {getPreferences} from '../modules/preferences';
import type {SessionAdapter} from '../modules/session/context';
import {SessionProvider} from '../modules/session/provider';
import {ThemeProvider} from '../modules/theme/provider';
import type {WorkspaceAdapter} from '../modules/workspace/context';
import {WorkspaceProvider} from '../modules/workspace/provider';
import Profile from './Profile';
import Settings from './Settings';

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.astryxTheme;
});

const profile: ProfileRecord = {
  id: 'u1', name: 'Ada',
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
};
const session: SessionAdapter = {
  getSession: async () => ({id: 'u1', email: 'ada@example.com', name: 'Ada'}),
  onChange: () => () => {},
  signIn: async () => ({ok: true}),
  signUp: async () => ({ok: true, confirmationRequired: true}),
  signOut: async () => {},
  resendConfirmation: async () => ({ok: true}),
  sendPasswordReset: async () => ({ok: true}),
  updatePassword: async () => ({ok: true}),
  exchangeCodeForSession: async () => ({ok: true}),
  verifyOtp: async () => ({ok: true}),
};
const emptyWorkspace: WorkspaceAdapter = {
  load: async () => ({lists: [], tasks: []}),
  createList: async () => ({ok: true, value: {} as never}),
  updateList: async () => ({ok: true, value: {} as never}),
  deleteList: async () => ({ok: true, value: undefined}),
  moveList: async () => ({ok: true, value: undefined}),
  createTask: async () => ({ok: true, value: {} as never}),
  updateTask: async () => ({ok: true, value: {} as never}),
  deleteTask: async () => ({ok: true, value: undefined}),
  setTaskComplete: async () => ({ok: true, value: {} as never}),
  moveTask: async () => ({ok: true, value: undefined}),
};
const profileAdapter = (overrides: Partial<ProfileAdapter> = {}): ProfileAdapter => ({
  load: async () => profile,
  updateName: async () => ({ok: true, value: profile}),
  ...overrides,
});
const renderPage = (
  page: ReactNode,
  adapter: ProfileAdapter = profileAdapter(),
  auth: SessionAdapter = session,
) => render(
  <ThemeProvider>
    <MemoryRouter>
      <SessionProvider adapter={auth}>
        <ProfileProvider adapter={adapter}>
          <WorkspaceProvider adapter={emptyWorkspace}>{page}</WorkspaceProvider>
        </ProfileProvider>
      </SessionProvider>
    </MemoryRouter>
  </ThemeProvider>,
);

describe('profile page', () => {
  it('shows loading, error and empty states', async () => {
    const {unmount} = renderPage(<Profile />, profileAdapter({load: () => new Promise(() => {})}));
    expect(screen.getByText('Loading your profile…')).toBeTruthy();
    unmount();

    renderPage(<Profile />, profileAdapter({load: async () => ({ok: false, error: 'Offline'})}));
    expect(await screen.findByText(/Offline/)).toBeTruthy();
    cleanup();

    renderPage(<Profile />, profileAdapter({load: async () => null}));
    expect(await screen.findByText('No profile record')).toBeTruthy();
    expect(screen.getByRole('link', {name: /Dashboard/}).getAttribute('href')).toBe('/');
  }, 15000);

  it('validates and saves the display name without changing the email', async () => {
    const updateName = vi.fn(async () => ({ok: true as const, value: {...profile, name: 'Grace'}}));
    renderPage(<Profile />, profileAdapter({updateName}));
    await screen.findByRole('heading', {name: 'Ada', level: 2});

    fireEvent.click(screen.getByRole('button', {name: 'Edit profile'}));
    expect(screen.getByDisplayValue('ada@example.com').hasAttribute('readonly')).toBe(true);
    const nameField = screen.getByLabelText('Full name');
    fireEvent.change(nameField, {target: {value: ''}});
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Save changes'}));
    });
    expect(updateName).not.toHaveBeenCalled();

    fireEvent.change(nameField, {target: {value: '  Grace  '}});
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Save changes'}));
    });
    expect(updateName).toHaveBeenCalledWith('Grace');
    expect(await screen.findByText('Profile updated')).toBeTruthy();
    expect(screen.getAllByText('ada@example.com').length).toBeGreaterThan(0);
  });
});

describe('settings page', () => {
  it('switches and persists the appearance mode', async () => {
    renderPage(<Settings />);
    expect(await screen.findByText('Color mode')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', {name: 'Light'}));
    expect(getPreferences().themeMode).toBe('light');
    expect(document.documentElement.dataset.astryxTheme).toBe('atf-forest-light');
  });

  it('validates the password, reports server errors and links to the profile', async () => {
    const updatePassword = vi.fn(async () => ({ok: false, error: 'Weak password'}));
    renderPage(<Settings />, profileAdapter(), {...session, updatePassword});
    fireEvent.click(screen.getByRole('button', {name: 'Account & security'}));
    expect(await screen.findByText('Change password')).toBeTruthy();
    expect(screen.getByRole('link', {name: /Edit your profile/}).getAttribute('href')).toBe('/profile');

    fireEvent.change(screen.getByPlaceholderText('At least 6 characters and one number'), {target: {value: 'abc'}});
    fireEvent.change(screen.getByPlaceholderText('Repeat your new password'), {target: {value: 'abc'}});
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Update password'}));
    });
    expect(updatePassword).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText('At least 6 characters and one number'), {target: {value: 'secret1'}});
    fireEvent.change(screen.getByPlaceholderText('Repeat your new password'), {target: {value: 'secret1'}});
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Update password'}));
    });
    expect(updatePassword).toHaveBeenCalledWith('secret1');
    expect(await screen.findByText('Password not changed')).toBeTruthy();
  });
});
