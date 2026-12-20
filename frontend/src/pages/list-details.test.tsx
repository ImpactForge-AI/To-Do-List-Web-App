import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {act} from 'react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {afterEach, describe, expect, it} from 'vitest';
import {ProfileProvider} from '../modules/profile/provider';
import type {Profile} from '../modules/profile/types';
import type {SessionAdapter} from '../modules/session/context';
import {SessionProvider} from '../modules/session/provider';
import {ThemeProvider} from '../modules/theme/provider';
import type {WorkspaceAdapter} from '../modules/workspace/context';
import {WorkspaceProvider} from '../modules/workspace/provider';
import type {List, Task} from '../modules/workspace/types';
import ListDetails from './ListDetails';

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.astryxTheme;
});

const list: List = {
  id: 'l1', userId: 'u1', name: 'Work', description: null, position: 1,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
};

const task = (id: string, overrides: Partial<Task> = {}): Task => ({
  id, listId: 'l1', title: id, description: null, isCompleted: false, position: 1,
  dueAt: null, completedAt: null,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

const profile: Profile = {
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

const statefulAdapter = (initialTasks: Task[]): WorkspaceAdapter => {
  let tasks = [...initialTasks];
  let nextId = initialTasks.length + 1;
  return {
    load: async () => ({lists: [list], tasks: [...tasks]}),
    createList: async () => ({ok: true, value: list}),
    updateList: async (_id, patch) => ({ok: true, value: {...list, ...patch}}),
    deleteList: async () => ({ok: true, value: undefined}),
    moveList: async () => ({ok: true, value: undefined}),
    createTask: async (listId, input) => {
      const created = task(`task-${nextId++}`, {
        listId, title: input.title, description: input.description,
        dueAt: input.dueAt, position: input.position,
      });
      tasks = [...tasks, created];
      return {ok: true, value: created};
    },
    updateTask: async (id, patch) => {
      const current = tasks.find(item => item.id === id);
      if (!current) return {ok: false, error: 'Task not found'};
      const updated = {...current, ...patch};
      tasks = tasks.map(item => item.id === id ? updated : item);
      return {ok: true, value: updated};
    },
    deleteTask: async id => {
      tasks = tasks.filter(item => item.id !== id);
      return {ok: true, value: undefined};
    },
    setTaskComplete: async (id, complete) => {
      const current = tasks.find(item => item.id === id);
      if (!current) return {ok: false, error: 'Task not found'};
      const updated = {
        ...current,
        isCompleted: complete,
        completedAt: complete ? '2026-12-20T10:00:00.000Z' : null,
      };
      tasks = tasks.map(item => item.id === id ? updated : item);
      return {ok: true, value: updated};
    },
    moveTask: async () => ({ok: true, value: undefined}),
  };
};

const renderList = (adapter: WorkspaceAdapter) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/lists/l1']}>
        <SessionProvider adapter={session}>
          <ProfileProvider adapter={{load: async () => profile, updateName: async () => ({ok: true, value: profile})}}>
            <WorkspaceProvider adapter={adapter}>
              <Routes>
                <Route path="/lists/:listId" element={<ListDetails />} />
              </Routes>
            </WorkspaceProvider>
          </ProfileProvider>
        </SessionProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );

const titleNode = (name: string) =>
  screen.getByText(name, {selector: '.atf-task-copy .astryx-text'});

describe('list detail open task count', () => {
  it('shows a zero-open state for an empty list', async () => {
    renderList(statefulAdapter([]));
    expect(await screen.findByText('0 open · 0 of 0 completed')).toBeTruthy();
    expect(screen.getByText('Nothing left to do')).toBeTruthy();
  });
});

describe('list detail task count and completed styling', () => {
  it('updates the open count across add, complete, reopen and delete', async () => {
    renderList(statefulAdapter([task('t1', {title: 'Buy milk'})]));
    expect(await screen.findByText('1 open · 0 of 1 completed')).toBeTruthy();
    expect(titleNode('Buy milk').getAttribute('data-color')).toBe('primary');
    expect(titleNode('Buy milk').closest('.atf-task-row')?.classList.contains('atf-task-done')).toBe(false);

    await act(async () => {
      fireEvent.click(screen.getByLabelText('Buy milk'));
    });
    expect(await screen.findByText('0 open · 1 of 1 completed')).toBeTruthy();
    expect(titleNode('Buy milk').getAttribute('data-color')).toBe('secondary');
    expect(titleNode('Buy milk').closest('.atf-task-row')?.classList.contains('atf-task-done')).toBe(true);

    await act(async () => {
      fireEvent.click(screen.getByLabelText('Buy milk'));
    });
    expect(await screen.findByText('1 open · 0 of 1 completed')).toBeTruthy();
    expect(titleNode('Buy milk').getAttribute('data-color')).toBe('primary');
    expect(titleNode('Buy milk').closest('.atf-task-row')?.classList.contains('atf-task-done')).toBe(false);

    fireEvent.change(screen.getByPlaceholderText('Add a task and press Enter…'), {
      target: {value: 'Walk dog'},
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Add task'}));
    });
    expect(await screen.findByText('2 open · 0 of 2 completed')).toBeTruthy();
    expect(titleNode('Walk dog')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: 'Delete Buy milk'}));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Delete task'}));
    });
    expect(await screen.findByText('1 open · 0 of 1 completed')).toBeTruthy();
    expect(screen.queryByText('Buy milk')).toBeNull();
  });
});
