import {useCallback, useEffect, useMemo, useState, type ReactNode} from 'react';
import {
  SessionContext,
  type SessionAdapter,
  type SessionStatus,
  type SessionUser,
  type SessionValue,
} from './context';

export function SessionProvider({
  children,
  adapter,
}: {
  children: ReactNode;
  adapter: SessionAdapter;
}) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [status, setStatus] = useState<SessionStatus>('loading');

  useEffect(() => {
    const apply = (next: SessionUser | null) => {
      setUser(next);
      setStatus(next ? 'authenticated' : 'anonymous');
    };
    const unsubscribe = adapter.onChange(apply);
    void adapter.getSession().then(apply, () => apply(null));
    return unsubscribe;
  }, [adapter]);

  const signOut = useCallback(async () => {
    await adapter.signOut();
    setUser(null);
    setStatus('anonymous');
  }, [adapter]);

  const value = useMemo<SessionValue>(
    () => ({
      status,
      user,
      signIn: adapter.signIn,
      signUp: adapter.signUp,
      signOut,
      resendConfirmation: adapter.resendConfirmation,
      sendPasswordReset: adapter.sendPasswordReset,
      updatePassword: adapter.updatePassword,
      exchangeCodeForSession: adapter.exchangeCodeForSession,
      verifyOtp: adapter.verifyOtp,
    }),
    [adapter, signOut, status, user],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
