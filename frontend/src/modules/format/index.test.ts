import {describe, expect, it} from 'vitest';
import {dateFromDueAt, dueAtFromDate, iconFor, toneFor} from './index';

describe('list presentation', () => {
  it('derives a stable tone and icon from the list id', () => {
    expect(toneFor('list-1')).toBe(toneFor('list-1'));
    expect(iconFor('list-1')).toBe(iconFor('list-1'));
  });
});

describe('deadline conversion', () => {
  it('keeps a chosen calendar date on the same local day', () => {
    const dueAt = dueAtFromDate('2026-12-11');
    expect(dueAt).not.toBeNull();
    expect(dateFromDueAt(dueAt)).toBe('2026-12-11');
  });

  it('clears a deadline', () => {
    expect(dueAtFromDate(undefined)).toBeNull();
    expect(dateFromDueAt(null)).toBeUndefined();
  });
});
