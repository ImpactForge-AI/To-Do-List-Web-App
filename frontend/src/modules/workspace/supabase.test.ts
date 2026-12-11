import {beforeEach, describe, expect, it, vi} from 'vitest';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  rpc: vi.fn(async () => ({error: null})),
  getUser: vi.fn(async () => ({data: {user: {id: 'u1'}}})),
}));

vi.mock('../../lib/supabase/client', () => ({
  supabase: {from: mocks.from, rpc: mocks.rpc, auth: {getUser: mocks.getUser}},
}));

import {supabaseWorkspaceAdapter} from './supabase';

const listRow = {
  id: 'l1', user_id: 'u1', name: 'Home', description: null, position: 1,
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
};
const taskRow = {
  id: 't1', list_id: 'l1', title: 'Task', description: null, is_completed: false,
  position: 1, due_at: null, completed_at: null,
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
};

beforeEach(() => {
  mocks.from.mockReset();
  mocks.rpc.mockReset().mockResolvedValue({error: null});
});

describe('supabase workspace adapter', () => {
  it('maps database rows into domain models', async () => {
    mocks.from.mockImplementation((table: string) => ({
      select: () => ({
        order: async () => ({data: table === 'lists' ? [listRow] : [taskRow], error: null}),
      }),
    }));
    const result = await supabaseWorkspaceAdapter.load();
    expect(result).toEqual({
      lists: [{
        id: 'l1', userId: 'u1', name: 'Home', description: null, position: 1,
        createdAt: listRow.created_at, updatedAt: listRow.updated_at,
      }],
      tasks: [{
        id: 't1', listId: 'l1', title: 'Task', description: null, isCompleted: false,
        position: 1, dueAt: null, completedAt: null,
        createdAt: taskRow.created_at, updatedAt: taskRow.updated_at,
      }],
    });
  });

  it('sends the complete id arrays to the reorder RPCs', async () => {
    expect(await supabaseWorkspaceAdapter.moveList(['l2', 'l1'])).toEqual({ok: true, value: undefined});
    expect(mocks.rpc).toHaveBeenCalledWith('reorder_lists', {ids: ['l2', 'l1']});
    expect(await supabaseWorkspaceAdapter.moveTask('l1', ['t2', 't1'])).toEqual({ok: true, value: undefined});
    expect(mocks.rpc).toHaveBeenCalledWith('reorder_tasks', {list_id: 'l1', ids: ['t2', 't1']});
  });

  it('uses the authenticated user id when creating a list', async () => {
    const insert = vi.fn(() => ({
      select: () => ({single: async () => ({data: listRow, error: null})}),
    }));
    mocks.from.mockReturnValue({insert});
    await supabaseWorkspaceAdapter.createList({name: ' Home ', description: null});
    expect(insert).toHaveBeenCalledWith({name: 'Home', description: null, user_id: 'u1'});
  });

  it('sets and clears the completion timestamp', async () => {
    const update = vi.fn((patch: object) => ({
      eq: () => ({select: () => ({single: async () => ({data: {...taskRow, ...patch}, error: null})})}),
    }));
    mocks.from.mockReturnValue({update});
    await supabaseWorkspaceAdapter.setTaskComplete('t1', true);
    expect(update).toHaveBeenLastCalledWith(
      expect.objectContaining({is_completed: true, completed_at: expect.any(String)}),
    );
    await supabaseWorkspaceAdapter.setTaskComplete('t1', false);
    expect(update).toHaveBeenLastCalledWith({is_completed: false, completed_at: null});
  });
});
