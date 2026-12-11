import {createContext, useContext} from 'react';

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous';
export type SessionUser = {id: string; email: string | null; name: string};
export type SessionResult = {ok: boolean; error?: string};
export type SignUpResult = SessionResult & {confirmationRequired?: boolean};

export type SessionAdapter = {
  getSession: () => Promise<SessionUser | null>;
  onChange: (callback: (user: SessionUser | null) => void) => () => void;
  signIn: (email: string, password: string) => Promise<SessionResult>;
  signUp: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  resendConfirmation: (email: string) => Promise<SessionResult>;
  sendPasswordReset: (email: string) => Promise<SessionResult>;
  updatePassword: (password: string) => Promise<SessionResult>;
  exchangeCodeForSession: (code: string) => Promise<SessionResult>;
  verifyOtp: (tokenHash: string, type: string) => Promise<SessionResult>;
};

export type SessionValue = {
  status: SessionStatus;
  user: SessionUser | null;
  signIn: SessionAdapter['signIn'];
  signUp: SessionAdapter['signUp'];
  signOut: () => Promise<void>;
  resendConfirmation: SessionAdapter['resendConfirmation'];
  sendPasswordReset: SessionAdapter['sendPasswordReset'];
  updatePassword: SessionAdapter['updatePassword'];
  exchangeCodeForSession: SessionAdapter['exchangeCodeForSession'];
  verifyOtp: SessionAdapter['verifyOtp'];
};

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used inside SessionProvider');
  return value;
}
