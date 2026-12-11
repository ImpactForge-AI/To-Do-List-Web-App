import {describe, expect, it} from 'vitest';
import {readAuthCallback} from './callback';

describe('auth callback parameters', () => {
  it('reads a PKCE code and a local next path', () => {
    expect(readAuthCallback('?code=abc&next=%2Fwelcome', '')).toEqual({
      kind: 'code',
      code: 'abc',
      next: '/welcome',
    });
  });

  it('reads a token hash and OTP type', () => {
    expect(readAuthCallback('?token_hash=xyz&type=recovery', '')).toEqual({
      kind: 'otp',
      tokenHash: 'xyz',
      type: 'recovery',
      next: '/',
    });
  });

  it('reads an implicit-flow session from the URL fragment', () => {
    expect(readAuthCallback('', '#access_token=a&refresh_token=b&type=recovery')).toEqual({
      kind: 'implicit',
      type: 'recovery',
      next: '/',
    });
  });

  it('reads an auth error', () => {
    expect(readAuthCallback('?error=access_denied&error_description=Expired', '')).toEqual({
      kind: 'error',
      message: 'Expired',
    });
  });

  it('rejects an external next URL', () => {
    const result = readAuthCallback('?code=a&next=https%3A%2F%2Fevil.example', '');
    expect(result.kind === 'code' && result.next).toBe('/');
  });

  it('recognises an empty callback', () => {
    expect(readAuthCallback('', '')).toEqual({kind: 'none'});
  });
});
