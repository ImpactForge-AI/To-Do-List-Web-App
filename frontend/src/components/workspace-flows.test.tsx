import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {act} from 'react';
import {MemoryRouter, useLocation} from 'react-router-dom';
import {afterEach, describe, expect, it, vi} from 'vitest';
import type {SessionAdapter} from '../modules/session/context';
import {SessionProvider} from '../modules/session/provider';
import {useWorkspace, type WorkspaceAdapter} from '../modules/workspace/context';
import {WorkspaceProvider} from '../modules/workspace/provider';
import type {List, Task, WorkspaceData} from '../modules/workspace/types';
import {CreateListDialog} from './lists/CreateListDialog';
import {TaskRow} from './tasks/TaskRow';

afterEach(cleanup);

const list: List = {
  id: 'l1', userId: 'u1', name: 'Home', description: null, position: 1,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
};
const task: Task = {
  id: 't1', listId: 'l1', title: 'Buy milk', description: null, isCompleted: false,
  position: 1, dueAt: null, completedAt: null,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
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

const adapterFor = (data: WorkspaceData, overrides: Partial<WorkspaceAdapter> = {}): WorkspaceAdapter => ({
  load: async () => data,
  createList: async () => ({ok: true, value: list}),
  updateList: async () => ({ok: true, value: list}),
  deleteList: async () => ({ok: true, value: undefined}),
  moveList: async () => ({ok: true, value: undefined}),
  createTask: async () => ({ok: true, value: task}),
  updateTask: async () => ({ok: true, value: task}),
  deleteTask: async () => ({ok: true, value: undefined}),
  setTaskComplete: async () => ({ok: true, value: task}),
  moveTask: async () => ({ok: true, value: undefined}),
  ...overrides,
});

const renderIn = (adapter: WorkspaceAdapter, children: React.ReactNode) =>
  render(
    <MemoryRouter>
      <SessionProvider adapter={session}>
        <WorkspaceProvider adapter={adapter}>{children}</WorkspaceProvider>
      </SessionProvider>
    </MemoryRouter>,
  );

const TaskProbe = ({onMoveUp, onMoveDown}: {onMoveUp?: () => void; onMoveDown?: () => void}) => {
  const {data} = useWorkspace();
  return data ? <TaskRow task={data.tasks[0]} onMoveUp={onMoveUp} onMoveDown={onMoveDown} /> : null;
};

const PathProbe = () => {
  const location = useLocation();
  return <span data-testid="path">{location.pathname}</span>;
};

describe('list creation', () => {
  it('validates the name and creates a trimmed list on submit', async () => {
    const createList = vi.fn(async () => ({ok: true as const, value: list}));
    renderIn(adapterFor({lists: [], tasks: []}, {createList}), (
      <>
        <PathProbe />
        <CreateListDialog trigger={open => <button onClick={open}>New list</button>} />
      </>
    ));

    fireEvent.click(screen.getByText('New list'));
    fireEvent.click(screen.getByRole('button', {name: 'Create list'}));
    expect(createList).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('List name'), {target: {value: '  Home  '}});
    await act(async () => {
      fireEvent.click(screen.getByRole('button', {name: 'Create list'}));
    });
    expect(createList).toHaveBeenCalledWith({name: 'Home', description: null});
    await waitFor(() => expect(screen.getByTestId('path').textContent).toBe('/lists/l1'));
  });
});

describe('task operations', () => {
  it('completes, reopens and deletes only after confirmation', async () => {
    const setTaskComplete = vi.fn(async () => ({ok: true as const, value: task}));
    const deleteTask = vi.fn(async () => ({ok: true as const, value: undefined}));
    renderIn(adapterFor({lists: [list], tasks: [task]}, {setTaskComplete, deleteTask}), <TaskProbe />);
    await screen.findByLabelText('Buy milk');

    fireEvent.click(screen.getByLabelText('Buy milk'));
    expect(setTaskComplete).toHaveBeenLastCalledWith('t1', true);

    fireEvent.click(screen.getByRole('button', {name: 'Delete Buy milk'}));
    fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));
    expect(deleteTask).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', {name: 'Delete Buy milk'}));
    fireEvent.click(screen.getByRole('button', {name: 'Delete task'}));
    expect(deleteTask).toHaveBeenCalledWith('t1');
  });

  it('exposes labelled up and down reorder controls', async () => {
    const onMoveUp = vi.fn();
    const onMoveDown = vi.fn();
    renderIn(adapterFor({lists: [list], tasks: [task]}), (
      <TaskProbe onMoveUp={onMoveUp} onMoveDown={onMoveDown} />
    ));
    await screen.findByLabelText('Buy milk');
    fireEvent.click(screen.getByRole('button', {name: 'Move Buy milk up'}));
    fireEvent.click(screen.getByRole('button', {name: 'Move Buy milk down'}));
    expect(onMoveUp).toHaveBeenCalledTimes(1);
    expect(onMoveDown).toHaveBeenCalledTimes(1);
  });
});
