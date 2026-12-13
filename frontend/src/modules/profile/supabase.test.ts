import {beforeEach, describe, expect, it, vi} from 'vitest';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  getUser: vi.fn(async () => ({data: {user: {id: 'u1'}}})),
}));

vi.mock('../../lib/supabase/client', () => ({
  supabase: {from: mocks.from, auth: {getUser: mocks.getUser}},
}));

import {supabaseProfileAdapter} from './supabase';

const row = {
  id: 'u1', name: 'Ada',
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
};

beforeEach(() => {
  mocks.from.mockReset();
  mocks.getUser.mockClear();
});

describe('profile adapter', () => {
  it('loads only the signed-in user profile and maps its row', async () => {
    const eq = vi.fn(() => ({maybeSingle: async () => ({data: row, error: null})}));
    mocks.from.mockReturnValue({select: () => ({eq})});
    const result = await supabaseProfileAdapter.load();
    expect(eq).toHaveBeenCalledWith('id', 'u1');
    expect(result).toEqual({
      id: 'u1', name: 'Ada',
      createdAt: row.created_at, updatedAt: row.updated_at,
    });
  });

  it('reports a missing profile as empty, not as another user’s row', async () => {
    mocks.from.mockReturnValue({
      select: () => ({eq: () => ({maybeSingle: async () => ({data: null, error: null})})}),
    });
    expect(await supabaseProfileAdapter.load()).toBeNull();
  });

  it('updates only the name of the authenticated user', async () => {
    const update = vi.fn((patch: {name: string}) => ({
      eq: (_column: string, id: string) => ({
        select: () => ({
          single: async () => ({data: {...row, id, name: patch.name}, error: null}),
        }),
      }),
    }));
    mocks.from.mockReturnValue({update});
    const result = await supabaseProfileAdapter.updateName('  Grace  ');
    expect(update).toHaveBeenCalledWith({name: 'Grace'});
    expect(result.ok && result.value.name).toBe('Grace');
  });

  it('rejects an empty name before touching the database', async () => {
    const result = await supabaseProfileAdapter.updateName('   ');
    expect(result.ok).toBe(false);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('maps database errors to a failure result', async () => {
    mocks.from.mockReturnValue({
      update: () => ({
        eq: () => ({select: () => ({single: async () => ({data: null, error: {message: 'denied'}})})}),
      }),
    });
    expect(await supabaseProfileAdapter.updateName('Grace')).toEqual({ok: false, error: 'denied'});
  });
});
