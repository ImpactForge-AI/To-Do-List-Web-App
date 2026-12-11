type AuthErrorLike = {message?: string} | null | undefined;

/** Map Supabase Auth errors to messages a user can act on. */
export const authMessage = (error: AuthErrorLike): string => {
  const message = error?.message?.toLowerCase() ?? '';
  if (message.includes('email not confirmed')) {
    return 'Please check your email to confirm your account, then try again.';
  }
  if (message.includes('invalid login credentials')) {
    return 'That email and password do not match.';
  }
  if (message.includes('user already registered')) {
    return 'An account with that email already exists. Try logging in.';
  }
  if (message.includes('weak password')) {
    return 'Choose a longer password with a number.';
  }
  if (message.includes('rate limit') || message.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return 'Something went wrong. Please try again.';
};
