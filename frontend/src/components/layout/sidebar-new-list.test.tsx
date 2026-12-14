import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {act, type ReactNode} from 'react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import type {ProfileAdapter} from '../../modules/profile/context';
import {ProfileProvider} from '../../modules/profile/provider';
import type {Profile} from '../../modules/profile/types';
import type {SessionAdapter} from '../../modules/session/context';
import {SessionProvider} from '../../modules/session/provider';
import {ThemeProvider} from '../../modules/theme/provider';
import type {WorkspaceAdapter} from '../../modules/workspace/context';
import {useWorkspace} from '../../modules/workspace/context';
import {WorkspaceProvider} from '../../modules/workspace/provider';
import type {List, WorkspaceData} from '../../modules/workspace/types';
import Dashboard from '../../pages/Dashboard';
import {AppSidebar} from './AppSidebar';

afterEach(cleanup);

const list = (id: string, position: number): List => ({
  id, userId: 'u1', name: id, description: null, position,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
});
const data = (ids: string[]): WorkspaceData => ({lists: ids.map(list), tasks: []});
const profile: Profile = {
  id: 'u1', name: 'Jordan',
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
};
const session: SessionAdapter = {
  getSession: async () => ({id: 'u1', email: 'jordan@example.com', name: 'Jordan'}),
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
const profileAdapter: ProfileAdapter = {
  load: async () => profile,
  updateName: async () => ({ok: true, value: profile}),
};
const adapterWith = (ids: string[], overrides: Partial<WorkspaceAdapter> = {}): WorkspaceAdapter => ({
  load: async () => data(ids),
  createList: async () => ({ok: true, value: list('l1', 1)}),
  updateList: async () => ({ok: true, value: list('l1', 1)}),
  deleteList: async () => ({ok: true, value: undefined}),
  moveList: async () => ({ok: true, value: undefined}),
  createTask: async () => ({ok: true, value: {} as never}),
  updateTask: async () => ({ok: true, value: {} as never}),
  deleteTask: async () => ({ok: true, value: undefined}),
  setTaskComplete: async () => ({ok: true, value: {} as never}),
  moveTask: async () => ({ok: true, value: undefined}),
  ...overrides,
});
const StatusProbe = () => {
  const {status} = useWorkspace();
  return <span data-testid="status">{status}</span>;
};
const ActionProbe = ({action}: {action: 'create' | 'delete'}) => {
  const {createList, deleteList} = useWorkspace();
  return (
    <button onClick={() => action === 'create'
      ? void createList({name: 'New list', description: null})
      : void deleteList('l1')}>
      {`probe-${action}`}
    </button>
  );
};
const renderWith = (adapter: WorkspaceAdapter, children: ReactNode, extra?: ReactNode) =>
  render(
    <ThemeProvider>
      <MemoryRouter>
        <SessionProvider adapter={session}>
          <ProfileProvider adapter={profileAdapter}>
            <WorkspaceProvider adapter={adapter}>
              {children}
              <StatusProbe />
              {extra}
            </WorkspaceProvider>
          </ProfileProvider>
        </SessionProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
const ready = async () => {
  await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('ready'));
};
const sidebarPlus = () => screen.queryByRole('button', {name: 'Create a new list'});

describe('conditional sidebar create-list button', () => {
  it('is hidden with zero lists', async () => {
    renderWith(adapterWith([]), <AppSidebar />);
    await ready();
    expect(sidebarPlus()).toBeNull();
  });

  it('is visible with one list', async () => {
    renderWith(adapterWith(['l1']), <AppSidebar />);
    await ready();
    expect(sidebarPlus()).toBeTruthy();
  });

  it('is visible with multiple lists', async () => {
    renderWith(adapterWith(['l1', 'l2']), <AppSidebar />);
    await ready();
    expect(sidebarPlus()).toBeTruthy();
  });

  it('appears immediately when the first list is created', async () => {
    renderWith(adapterWith([]), <AppSidebar />, <ActionProbe action="create" />);
    await ready();
    expect(sidebarPlus()).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByText('probe-create'));
    });
    expect(await screen.findByRole('button', {name: 'Create a new list'})).toBeTruthy();
  });

  it('disappears immediately when the last list is deleted', async () => {
    renderWith(adapterWith(['l1']), <AppSidebar />, <ActionProbe action="delete" />);
    await ready();
    expect(sidebarPlus()).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByText('probe-delete'));
    });
    await waitFor(() => expect(sidebarPlus()).toBeNull());
  });

  it('does not flash while loading and stays hidden on error', async () => {
    renderWith(adapterWith([], {load: () => new Promise(() => {})}), <AppSidebar />);
    expect(screen.getByTestId('status').textContent).toBe('loading');
    expect(sidebarPlus()).toBeNull();
    cleanup();

    renderWith(adapterWith([], {load: async () => ({ok: false, error: 'Offline'})}), <AppSidebar />);
    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('error'));
    expect(sidebarPlus()).toBeNull();
  });

  it('keeps both Dashboard creation actions working with zero lists', async () => {
    const createList = vi.fn(async () => ({ok: true as const, value: list('l1', 1)}));
    renderWith(adapterWith([], {createList}), <Dashboard />);
    await screen.findByText('No lists yet');
    expect(screen.getByRole('button', {name: 'New list'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Create a list'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'New list'}));
    await waitFor(() => expect(document.querySelector('dialog[open]')?.textContent)
      .toContain('Create a new list'));
    expect(createList).not.toHaveBeenCalled();
  });
});
