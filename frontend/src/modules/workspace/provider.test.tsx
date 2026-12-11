import {cleanup, render, screen} from '@testing-library/react';
import {act} from 'react';
import {afterEach, describe, expect, it, vi} from 'vitest';

afterEach(cleanup);
import {SessionProvider} from '../session/provider';
import type {SessionAdapter} from '../session/context';
import {useWorkspace, type WorkspaceAdapter} from './context';
import {WorkspaceProvider} from './provider';
import type {List, Task, WorkspaceData} from './types';

const task = (id: string, listId: string, position: number): Task => ({
  id, listId, title: id, description: null, isCompleted: false, position,
  dueAt: null, completedAt: null,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
});

const list = (id: string, position: number): List => ({
  id, userId: 'u1', name: id, description: null, position,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
});

const data: WorkspaceData = {
  lists: [list('l1', 1), list('l2', 2)],
  tasks: [task('t1', 'l1', 1), task('t2', 'l1', 2), task('t3', 'l2', 1)],
};

const session: SessionAdapter = {
  getSession: async () => ({id: 'u1', email: 'a@b.com', name: 'A'}),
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

const adapterWith = (overrides: Partial<WorkspaceAdapter> = {}): WorkspaceAdapter => ({
  load: vi.fn(async () => data),
  createList: vi.fn(async input => ({ok: true as const, value: list(input.name, 3)})),
  updateList: vi.fn(async (_id, patch) => ({ok: true as const, value: {...list('l1', 1), ...patch}})),
  deleteList: vi.fn(async () => ({ok: true as const, value: undefined})),
  moveList: vi.fn(async () => ({ok: true as const, value: undefined})),
  createTask: vi.fn(async () => ({ok: true as const, value: {} as never})),
  updateTask: vi.fn(async () => ({ok: true as const, value: {} as never})),
  deleteTask: vi.fn(async () => ({ok: true as const, value: undefined})),
  setTaskComplete: vi.fn(async () => ({ok: true as const, value: {} as never})),
  moveTask: vi.fn(async () => ({ok: true as const, value: undefined})),
  ...overrides,
});

const Probe = () => {
  const {status, data: current, error, moveList, moveTask} = useWorkspace();
  return (
    <div>
      <span>{`${status}:${current?.lists.length ?? 0}:${error ?? 'none'}`}</span>
      <span>{current?.tasks.filter(t => t.listId === 'l1')
        .sort((a, b) => a.position - b.position)
        .map(t => `${t.id}:${t.position}`).join(',')}</span>
      <button onClick={() => void moveList('l1', 2)}>move</button>
      <button onClick={() => void moveTask('l1', 't1', 2)}>move task</button>
    </div>
  );
};

describe('workspace provider', () => {
  it('loads data and sends the complete ordered id array to the RPC', async () => {
    const adapter = adapterWith();
    render(
      <SessionProvider adapter={session}>
        <WorkspaceProvider adapter={adapter}>
          <Probe />
        </WorkspaceProvider>
      </SessionProvider>,
    );
    expect(await screen.findByText('ready:2:none')).toBeTruthy();
    await act(async () => {
      screen.getByText('move').click();
    });
    expect(adapter.moveList).toHaveBeenCalledWith(['l2', 'l1']);
  });

  it('sends the complete task id array for one list to the RPC', async () => {
    const adapter = adapterWith();
    render(
      <SessionProvider adapter={session}>
        <WorkspaceProvider adapter={adapter}>
          <Probe />
        </WorkspaceProvider>
      </SessionProvider>,
    );
    expect(await screen.findByText('ready:2:none')).toBeTruthy();
    await act(async () => {
      screen.getByText('move task').click();
    });
    expect(adapter.moveTask).toHaveBeenCalledWith('l1', ['t2', 't1']);
    expect(await screen.findByText('t2:1,t1:2')).toBeTruthy();
  });

  it('keeps the previous order when the RPC fails', async () => {
    const adapter = adapterWith({
      moveTask: async () => ({ok: false as const, error: 'Reorder rejected'}),
    });
    render(
      <SessionProvider adapter={session}>
        <WorkspaceProvider adapter={adapter}>
          <Probe />
        </WorkspaceProvider>
      </SessionProvider>,
    );
    expect(await screen.findByText('ready:2:none')).toBeTruthy();
    await act(async () => {
      screen.getByText('move task').click();
    });
    expect(await screen.findByText(/Reorder rejected/)).toBeTruthy();
    expect(screen.getByText('t1:1,t2:2')).toBeTruthy();
  });

  it('reports adapter errors through the interface', async () => {
    const adapter = adapterWith({load: async () => ({ok: false, error: 'Database offline'})});
    render(
      <SessionProvider adapter={session}>
        <WorkspaceProvider adapter={adapter}>
          <Probe />
        </WorkspaceProvider>
      </SessionProvider>,
    );
    expect(await screen.findByText('error:0:Database offline')).toBeTruthy();
  });
});
