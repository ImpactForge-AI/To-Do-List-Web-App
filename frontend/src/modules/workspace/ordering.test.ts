import {describe, expect, it} from 'vitest';
import {moveId, nextPosition} from './ordering';

describe('ordering for the reorder RPCs', () => {
  it('returns a complete id array with every list in its new order', () => {
    const ids = ['a', 'b', 'c', 'd'];
    expect(moveId(ids, 'a', 3)).toEqual(['b', 'c', 'd', 'a']);
    expect(moveId(ids, 'c', 0)).toEqual(['c', 'a', 'b', 'd']);
  });

  it('appends after the highest existing position', () => {
    expect(nextPosition([{position: 2}, {position: 5}])).toBe(6);
    expect(nextPosition([])).toBe(1);
  });
});
