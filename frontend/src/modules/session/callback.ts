export type AuthCallback =
  | {kind: 'code'; code: string; next: string}
  | {kind: 'otp'; tokenHash: string; type: string; next: string}
  | {kind: 'implicit'; type: string | null; next: string}
  | {kind: 'error'; message: string}
  | {kind: 'none'};

const safeNext = (value: string | null) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : '/';

/**
 * Supabase can return confirmation and recovery links in several shapes:
 * PKCE `code`, `token_hash` + `type`, an implicit-flow URL fragment, or an
 * error. Read all of them without assuming one template configuration.
 */
export const readAuthCallback = (search: string, hash: string): AuthCallback => {
  const query = new URLSearchParams(search.replace(/^\?/, ''));
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  const get = (key: string) => query.get(key) ?? fragment.get(key);
  const next = safeNext(get('next'));

  const error = get('error_description') ?? get('error');
  if (error) return {kind: 'error', message: error};

  const tokenHash = get('token_hash');
  if (tokenHash) {
    return {kind: 'otp', tokenHash, type: get('type') ?? 'email', next};
  }

  const code = get('code');
  if (code) return {kind: 'code', code, next};

  if (get('access_token') || get('refresh_token')) {
    return {kind: 'implicit', type: get('type'), next};
  }

  return {kind: 'none'};
};
