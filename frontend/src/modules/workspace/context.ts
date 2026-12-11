import {createContext, useContext} from 'react';
import type {List, Result, Task, WorkspaceData} from './types';

export type WorkspaceAdapter = {
  load: () => Promise<WorkspaceData | {ok: false; error: string}>;
  createList: (input: {name: string; description: string | null}) => Promise<Result<List>>;
  updateList: (id: string, patch: {name: string; description: string | null}) => Promise<Result<List>>;
  deleteList: (id: string) => Promise<Result<void>>;
  moveList: (ids: string[]) => Promise<Result<void>>;
  createTask: (
    listId: string,
    input: {title: string; description: string | null; dueAt: string | null; position: number},
  ) => Promise<Result<Task>>;
  updateTask: (
    id: string,
    patch: {title: string; description: string | null; dueAt: string | null},
  ) => Promise<Result<Task>>;
  deleteTask: (id: string) => Promise<Result<void>>;
  setTaskComplete: (id: string, complete: boolean) => Promise<Result<Task>>;
  moveTask: (listId: string, ids: string[]) => Promise<Result<void>>;
};

export type WorkspaceValue = {
  status: 'loading' | 'ready' | 'error';
  data: WorkspaceData | null;
  error: string | null;
  refresh: () => Promise<void>;
  createList: WorkspaceAdapter['createList'];
  updateList: WorkspaceAdapter['updateList'];
  deleteList: WorkspaceAdapter['deleteList'];
  moveList: (id: string, toIndex: number) => Promise<Result<void>>;
  createTask: WorkspaceAdapter['createTask'];
  updateTask: WorkspaceAdapter['updateTask'];
  deleteTask: WorkspaceAdapter['deleteTask'];
  setTaskComplete: WorkspaceAdapter['setTaskComplete'];
  moveTask: (listId: string, id: string, toIndex: number) => Promise<Result<void>>;
};

export const WorkspaceContext = createContext<WorkspaceValue | null>(null);

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return value;
}
