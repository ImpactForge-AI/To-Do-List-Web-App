import type {EmailOtpType, User} from '@supabase/supabase-js';
import {supabase} from '../../lib/supabase/client';
import {authMessage} from './errors';
import type {SessionAdapter, SessionResult, SessionUser, SignUpResult} from './context';

const OTP_TYPES = new Set([
  'email',
  'recovery',
  'signup',
  'magiclink',
  'email_change',
  'sms',
  'phone_change',
  'invite',
]);

const toUser = (user: User | null): SessionUser | null => {
  if (!user) return null;
  const metadataName = user.user_metadata?.name;
  return {
    id: user.id,
    email: user.email ?? null,
    name:
      typeof metadataName === 'string' && metadataName.trim()
        ? metadataName.trim()
        : user.email?.split('@')[0] ?? 'User',
  };
};

const result = (error: {message?: string} | null): SessionResult =>
  error ? {ok: false, error: authMessage(error)} : {ok: true};

const callbackUrl = (path: string) => `${window.location.origin}${path}`;

export const supabaseSessionAdapter: SessionAdapter = {
  getSession: async () => {
    const {data} = await supabase.auth.getSession();
    return toUser(data.session?.user ?? null);
  },

  onChange: callback => {
    const {data} = supabase.auth.onAuthStateChange((_event, session) => {
      callback(toUser(session?.user ?? null));
    });
    return () => data.subscription.unsubscribe();
  },

  signIn: async (email, password) => {
    const {error} = await supabase.auth.signInWithPassword({email, password});
    return result(error);
  },

  signUp: async ({name, email, password}): Promise<SignUpResult> => {
    const {data, error} = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {name},
        emailRedirectTo: callbackUrl('/auth/callback'),
      },
    });
    if (error) return result(error);
    if (data.user && data.user.identities?.length === 0) {
      return {ok: false, error: 'An account with that email already exists. Try logging in.'};
    }
    return {ok: true, confirmationRequired: !data.session};
  },

  signOut: async () => {
    await supabase.auth.signOut();
  },

  resendConfirmation: async email => {
    const {error} = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {emailRedirectTo: callbackUrl('/auth/callback')},
    });
    return result(error);
  },

  sendPasswordReset: async email => {
    const {error} = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl('/auth/reset-password'),
    });
    return result(error);
  },

  updatePassword: async password => {
    const {error} = await supabase.auth.updateUser({password});
    return result(error);
  },

  exchangeCodeForSession: async code => result((await supabase.auth.exchangeCodeForSession(code)).error),

  verifyOtp: async (tokenHash, type) => {
    const otpType = OTP_TYPES.has(type) ? (type as EmailOtpType) : 'email';
    const {error} = await supabase.auth.verifyOtp({token_hash: tokenHash, type: otpType});
    return result(error);
  },
};
