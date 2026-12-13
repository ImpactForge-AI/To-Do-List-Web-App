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

  const refresh = useCallback(async () => {
    const result = await adapter.load();
    if (result && 'ok' in result) {
      setData(null);
      setStatus('error');
      setError(result.error);
    } else {
      setData(result);
      setStatus(result ? 'ready' : 'empty');
      setError(null);
    }
  }, [adapter]);

  useEffect(() => {
    if (sessionStatus !== 'authenticated' || !userId) return;
    void refresh();
  }, [refresh, sessionStatus, userId]);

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
