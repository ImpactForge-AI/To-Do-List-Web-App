import {useCallback, useEffect, useMemo, useState, type ReactNode} from 'react';
import {useSession} from '../session/context';
import {ProfileContext, type ProfileAdapter, type ProfileStatus, type ProfileValue} from './context';
import type {Profile} from './types';

export function ProfileProvider({children, adapter}: {children: ReactNode; adapter: ProfileAdapter}) {
  const {status: sessionStatus, user} = useSession();
  const userId = user?.id;
  const [status, setStatus] = useState<ProfileStatus>('loading');
  const [data, setData] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  // User-scoped state must not leak across accounts: reset during render
  // when the signed-in user changes (the React-recommended alternative to
  // synchronising state inside an effect).
  const [previousUserId, setPreviousUserId] = useState(userId);
  if (previousUserId !== userId) {
    setPreviousUserId(userId);
    setData(null);
    setStatus('loading');
    setError(null);
  }

  const applyLoadResult = (result: Awaited<ReturnType<typeof adapter.load>>) => {
    if (result && 'ok' in result) {
      setData(null);
      setStatus('error');
      setError(result.error);
    } else {
      setData(result);
      setStatus(result ? 'ready' : 'empty');
      setError(null);
    }
  };

  const refresh = useCallback(async () => {
    applyLoadResult(await adapter.load());
  }, [adapter]);

  useEffect(() => {
    if (sessionStatus !== 'authenticated' || !userId) return;
    let cancelled = false;
    void (async () => {
      const result = await adapter.load();
      if (!cancelled) applyLoadResult(result);
    })();
    return () => {
      cancelled = true;
    };
  }, [adapter, sessionStatus, userId]);

  const updateName = useCallback(async (name: string) => {
    const result = await adapter.updateName(name);
    if (!result.ok) {
      setError(result.error);
      return result;
    }
    setData(result.value);
    setStatus('ready');
    setError(null);
    return result;
  }, [adapter]);

  const value = useMemo<ProfileValue>(
    () => ({status, data, error, refresh, updateName}),
    [status, data, error, refresh, updateName],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
