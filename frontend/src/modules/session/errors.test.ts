import {describe, expect, it} from 'vitest';
import {authMessage} from './errors';

describe('auth error messages', () => {
  it('tells an unconfirmed user to check their email', () => {
    expect(authMessage({message: 'Email not confirmed'})).toContain('check your email');
  });

  it('gives one clear message for invalid credentials', () => {
    expect(authMessage({message: 'Invalid login credentials'})).toBe(
      'That email and password do not match.',
    );
  });

  it('falls back safely for unknown errors', () => {
    expect(authMessage({message: 'Unexpected server problem'})).toBe(
      'Something went wrong. Please try again.',
    );
    expect(authMessage(null)).toBe('Something went wrong. Please try again.');
  });
});
