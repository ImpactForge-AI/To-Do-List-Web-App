import {supabase} from '../../lib/supabase/client';
import type {WorkspaceAdapter} from './context';
import type {List, Result, Task, WorkspaceData} from './types';

type ListRow = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  position: number;
  created_at: string;
  updated_at: string;
};

type TaskRow = {
  id: string;
  list_id: string;
  title: string;
  description: string | null;
  is_completed: boolean;
  position: number;
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

type DbError = {message: string} | null;

const failure = <T,>(message: string): Result<T> => ({ok: false, error: message});
const message = (error: DbError) => error?.message ?? 'Unexpected database error.';

const toList = (row: ListRow): List => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  description: row.description,
  position: row.position,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const toTask = (row: TaskRow): Task => ({
  id: row.id,
  listId: row.list_id,
  title: row.title,
  description: row.description,
  isCompleted: row.is_completed,
  position: row.position,
  dueAt: row.due_at,
  completedAt: row.completed_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const currentUserId = async (): Promise<string | null> => {
  const {data} = await supabase.auth.getUser();
  return data.user?.id ?? null;
};

/**
 * Supabase implementation of the Workspace seam. RLS decides which rows are
 * visible; scoping by user_id here is for clarity and fewer returned rows only.
 */
export const supabaseWorkspaceAdapter: WorkspaceAdapter = {
  load: async (): Promise<WorkspaceData | {ok: false; error: string}> => {
    const [listsResult, tasksResult] = await Promise.all([
      supabase.from('lists').select('*').order('position', {ascending: true}),
      supabase.from('tasks').select('*').order('position', {ascending: true}),
    ]);
    if (listsResult.error) return {ok: false, error: message(listsResult.error)};
    if (tasksResult.error) return {ok: false, error: message(tasksResult.error)};
    return {
      lists: (listsResult.data as ListRow[]).map(toList),
      tasks: (tasksResult.data as TaskRow[]).map(toTask),
    };
  },

  createList: async input => {
    const name = input.name.trim();
    if (!name) return failure('Enter a list name.');
    const userId = await currentUserId();
    if (!userId) return failure('Your session has expired. Sign in again.');
    const {data, error} = await supabase
      .from('lists')
      .insert({name, description: input.description, user_id: userId})
      .select()
      .single();
    return error ? failure(message(error)) : {ok: true, value: toList(data as ListRow)};
  },

  updateList: async (id, patch) => {
    const name = patch.name.trim();
    if (!name) return failure('Enter a list name.');
    const {data, error} = await supabase
      .from('lists')
      .update({name, description: patch.description})
      .eq('id', id)
      .select()
      .single();
    return error ? failure(message(error)) : {ok: true, value: toList(data as ListRow)};
  },

  deleteList: async id => {
    const {error} = await supabase.from('lists').delete().eq('id', id);
    return error ? failure(message(error)) : {ok: true, value: undefined};
  },

  moveList: async ids => {
    const {error} = await supabase.rpc('reorder_lists', {ids});
    return error ? failure(message(error)) : {ok: true, value: undefined};
  },

  createTask: async (listId, input) => {
    const title = input.title.trim();
    if (!title) return failure('Enter a task title.');
    const {data, error} = await supabase
      .from('tasks')
      .insert({
        list_id: listId,
        title,
        description: input.description,
        due_at: input.dueAt,
        position: input.position,
      })
      .select()
      .single();
    return error ? failure(message(error)) : {ok: true, value: toTask(data as TaskRow)};
  },

  updateTask: async (id, patch) => {
    const title = patch.title.trim();
    if (!title) return failure('Enter a task title.');
    const {data, error} = await supabase
      .from('tasks')
      .update({title, description: patch.description, due_at: patch.dueAt})
      .eq('id', id)
      .select()
      .single();
    return error ? failure(message(error)) : {ok: true, value: toTask(data as TaskRow)};
  },

  deleteTask: async id => {
    const {error} = await supabase.from('tasks').delete().eq('id', id);
    return error ? failure(message(error)) : {ok: true, value: undefined};
  },

  setTaskComplete: async (id, complete) => {
    const {data, error} = await supabase
      .from('tasks')
      .update({is_completed: complete, completed_at: complete ? new Date().toISOString() : null})
      .eq('id', id)
      .select()
      .single();
    return error ? failure(message(error)) : {ok: true, value: toTask(data as TaskRow)};
  },

  moveTask: async (listId, ids) => {
    const {error} = await supabase.rpc('reorder_tasks', {list_id: listId, ids});
    return error ? failure(message(error)) : {ok: true, value: undefined};
  },
};
