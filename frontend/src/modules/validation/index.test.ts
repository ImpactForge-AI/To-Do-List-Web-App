import {describe, expect, it} from 'vitest';
import {passwordIssues, signupErrors} from './index';

describe('signup validation', () => {
  it('accepts a complete registration', () => {
    expect(
      signupErrors({
        name: 'Alex Morgan',
        email: 'alex@example.com',
        password: 'atf2026',
        confirm: 'atf2026',
        acceptedTerms: true,
      }),
    ).toEqual({});
  });

  it('reports every invalid field, including a mismatched confirmation', () => {
    expect(
      signupErrors({
        name: 'A',
        email: 'not-an-email',
        password: 'short',
        confirm: 'different',
        acceptedTerms: false,
      }),
    ).toEqual({
      name: 'Enter your full name.',
      email: 'Enter a valid email address.',
      password: 'Use 6+ characters and one number.',
      confirm: 'Passwords do not match.',
      terms: 'Please accept the terms.',
    });
  });

  it('requires one number and at least six characters', () => {
    expect(passwordIssues('letters')).toEqual(['one number']);
    expect(passwordIssues('12345')).toEqual(['at least 6 characters']);
  });
});
