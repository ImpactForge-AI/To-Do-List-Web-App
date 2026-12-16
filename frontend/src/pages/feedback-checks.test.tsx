import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {act, type ReactNode} from 'react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {useProfile, type ProfileAdapter} from '../modules/profile/context';
import {ProfileProvider} from '../modules/profile/provider';
import type {Profile} from '../modules/profile/types';
import type {SessionAdapter} from '../modules/session/context';
import {SessionProvider} from '../modules/session/provider';
import {ThemeProvider} from '../modules/theme/provider';
import type {WorkspaceAdapter} from '../modules/workspace/context';
import {WorkspaceProvider} from '../modules/workspace/provider';
import type {WorkspaceData} from '../modules/workspace/types';
import Dashboard from './Dashboard';
import Signup from './Signup';

afterEach(cleanup);

const profile: Profile = {
  id: 'u1', name: 'Jordan Lee',
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
};
const workspaceData: WorkspaceData = {
  lists: [{
    id: 'l1', userId: 'u1', name: 'Home', description: null, position: 1,
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  }],
  tasks: [],
};
const session: SessionAdapter = {
  getSession: async () => ({id: 'u1', email: 'jordan@example.com', name: 'test1'}),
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
const workspace: WorkspaceAdapter = {
  load: async () => workspaceData,
  createList: async () => ({ok: true, value: workspaceData.lists[0]}),
  updateList: async () => ({ok: true, value: workspaceData.lists[0]}),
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
const findGreeting = (name: RegExp) =>
  screen.findByRole('heading', {name}, {timeout: 5000});

const RenameProbe = ({name}: {name: string}) => {
  const {updateName} = useProfile();
  return <button onClick={() => void updateName(name)}>{`rename-${name}`}</button>;
};

const renderWith = (
  page: ReactNode,
  profileFixture: ProfileAdapter = profileAdapter(),
  extra?: ReactNode,
) =>
  render(
    <ThemeProvider>
      <MemoryRouter>
        <SessionProvider adapter={session}>
          <ProfileProvider adapter={profileFixture}>
            <WorkspaceProvider adapter={workspace}>
              {page}
              {extra}
            </WorkspaceProvider>
          </ProfileProvider>
        </SessionProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe('dashboard feedback fixes', () => {
  it('has one New list action, no Lists stat and greets by the full profile name', async () => {
    renderWith(<Dashboard />);
    const greeting = await findGreeting(/Jordan Lee/);
    expect(greeting.textContent).toContain('Jordan Lee');
    expect(greeting.textContent).not.toMatch(/^.*Jordan$/);
    expect(greeting.textContent).not.toContain('test1');
    expect(greeting.textContent).not.toContain('jordan@example.com');
    expect(screen.queryByText('Lists')).toBeNull();
    expect(screen.getAllByRole('button', {name: 'New list'})).toHaveLength(1);
    expect(screen.getByRole('heading', {name: 'Your lists'})).toBeTruthy();
  }, 15000);

  it('waits for the profile before rendering a name fallback', async () => {
    renderWith(<Dashboard />, profileAdapter({load: () => new Promise(() => {})}));
    expect(screen.getByText('Loading your workspace…')).toBeTruthy();
    expect(screen.queryByRole('heading', {name: /test1/})).toBeNull();
  });

  it('shows the full saved name immediately after an update and on a new session', async () => {
    const updated = {...profile, name: 'Alex Morgan Jr'};
    const updateName = vi.fn(async () => ({ok: true as const, value: updated}));
    const view = renderWith(
      <Dashboard />,
      profileAdapter({updateName}),
      <RenameProbe name="Alex Morgan Jr" />,
    );
    expect(await findGreeting(/Jordan Lee/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByText('rename-Alex Morgan Jr'));
    });
    expect(updateName).toHaveBeenCalledWith('Alex Morgan Jr');
    expect(await findGreeting(/Alex Morgan Jr/)).toBeTruthy();
    view.unmount();

    renderWith(<Dashboard />, profileAdapter({load: async () => updated}));
    expect(await findGreeting(/Alex Morgan Jr/)).toBeTruthy();
  }, 15000);

  it('greets gracefully when profile data is unavailable', async () => {
    renderWith(<Dashboard />, profileAdapter({load: async () => ({ok: false, error: 'Offline'})}));
    const greeting = await findGreeting(/there/);
    expect(greeting.textContent).not.toContain('test1');
    expect(greeting.textContent).not.toContain('jordan@example.com');
  }, 15000);
});

describe('signup feedback fixes', () => {
  it('stacks the password fields and uses a dark subtitle colour', () => {
    renderWith(<Signup />);
    expect(screen.getByText('A calm place for everything on your mind.')
      .getAttribute('data-color')).toBe('primary');

    const password = screen.getByPlaceholderText('At least 6 characters');
    const confirm = screen.getByPlaceholderText('Repeat password');
    const passwordField = password.closest('.atf-auth-field');
    const confirmField = confirm.closest('.atf-auth-field');
    expect(passwordField?.parentElement).toBe(confirmField?.parentElement);
    expect(passwordField?.parentElement?.getAttribute('data-direction')).toBe('vertical');
  });
});
