import {useCallback, useEffect, useMemo, useState, type ReactNode} from 'react';
import {useSession} from '../session/context';
import {WorkspaceContext, type WorkspaceAdapter, type WorkspaceValue} from './context';
import {moveId} from './ordering';
import type {Result, WorkspaceData} from './types';

export function WorkspaceProvider({
  children,
  adapter,
}: {
  children: ReactNode;
  adapter: WorkspaceAdapter;
}) {
  const {status: sessionStatus, user} = useSession();
  const userId = user?.id;
  const [status, setStatus] = useState<WorkspaceValue['status']>('loading');
  const [data, setData] = useState<WorkspaceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const result = await adapter.load();
    if ('ok' in result) {
      setStatus('error');
      setError(result.error);
    } else {
      setData(result);
      setStatus('ready');
      setError(null);
    }
  }, [adapter]);

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    if (sessionStatus === 'anonymous' || !userId) {
      setData(null);
      setStatus('loading');
      setError(null);
      return;
    }
    void refresh();
  }, [refresh, sessionStatus, userId]);

  const run = async <T,>(promise: Promise<Result<T>>, apply: (value: T) => void) => {
    const result = await promise;
    if (!result.ok) setError(result.error);
    else {
      setError(null);
      apply(result.value);
    }
    return result;
  };

  const value = useMemo<WorkspaceValue>(() => ({
    status,
    data,
    error,
    refresh,
    createList: input => run(adapter.createList(input), list =>
      setData(current => current && {...current, lists: [...current.lists, list]})),
    updateList: (id, patch) => run(adapter.updateList(id, patch), updated =>
      setData(current => current && {...current, lists: current.lists.map(l => l.id === id ? updated : l)})),
    deleteList: id => run(adapter.deleteList(id), () =>
      setData(current => current && {
        ...current,
        lists: current.lists.filter(l => l.id !== id),
        tasks: current.tasks.filter(t => t.listId !== id),
      })),
    moveList: (id, toIndex) => {
      const ids = [...(data?.lists ?? [])].sort((a, b) => a.position - b.position).map(l => l.id);
      return run(adapter.moveList(moveId(ids, id, toIndex)), () =>
        setData(current => current && {
          ...current,
          lists: moveId(ids, id, toIndex).map((listId, index) => ({
            ...current.lists.find(l => l.id === listId)!,
            position: index + 1,
          })),
        }));
    },
    createTask: (listId, input) => run(adapter.createTask(listId, input), task =>
      setData(current => current && {...current, tasks: [...current.tasks, task]})),
    updateTask: (id, patch) => run(adapter.updateTask(id, patch), updated =>
      setData(current => current && {...current, tasks: current.tasks.map(t => t.id === id ? updated : t)})),
    deleteTask: id => run(adapter.deleteTask(id), () =>
      setData(current => current && {...current, tasks: current.tasks.filter(t => t.id !== id)})),
    setTaskComplete: (id, complete) => run(adapter.setTaskComplete(id, complete), updated =>
      setData(current => current && {...current, tasks: current.tasks.map(t => t.id === id ? updated : t)})),
    moveTask: (listId, id, toIndex) => {
      const ids = [...(data?.tasks ?? [])].filter(t => t.listId === listId)
        .sort((a, b) => a.position - b.position).map(t => t.id);
      const ordered = moveId(ids, id, toIndex);
      return run(adapter.moveTask(listId, ordered), () =>
        setData(current => current && {
          ...current,
          tasks: current.tasks.map(t => t.listId === listId
            ? {...t, position: ordered.indexOf(t.id) + 1}
            : t),
        }));
    },
  }), [adapter, data, error, refresh, status]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
