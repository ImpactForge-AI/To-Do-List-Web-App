import {supabase} from '../../lib/supabase/client';
import type {ProfileAdapter} from './context';
import type {Profile, Result} from './types';

type ProfileRow = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

const toProfile = (row: ProfileRow): Profile => ({
  id: row.id,
  name: row.name,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const message = (error: {message: string} | null) => error?.message ?? 'Unexpected database error.';
const failure = <T,>(error: string): Result<T> => ({ok: false, error});

/** Only the authenticated user's row is read or written; RLS is the real guard. */
export const supabaseProfileAdapter: ProfileAdapter = {
  load: async () => {
    const {data: authData} = await supabase.auth.getUser();
    if (!authData.user) return {ok: false, error: 'Your session has expired. Sign in again.'};
    const {data, error} = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();
    return error ? {ok: false, error: message(error)} : data ? toProfile(data as ProfileRow) : null;
  },

  updateName: async name => {
    const trimmed = name.trim();
    if (trimmed.length < 2) return failure('Enter a name of at least 2 characters.');
    if (trimmed.length > 100) return failure('Keep the name under 100 characters.');
    const {data: authData} = await supabase.auth.getUser();
    if (!authData.user) return failure('Your session has expired. Sign in again.');
    const {data, error} = await supabase
      .from('profiles')
      .update({name: trimmed})
      .eq('id', authData.user.id)
      .select()
      .single();
    return error ? failure(message(error)) : {ok: true, value: toProfile(data as ProfileRow)};
  },
};
