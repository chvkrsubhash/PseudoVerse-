import { describe, expect, it } from 'vitest';
import {
  FOUNDATION_ALGORITHMS,
  ARRAYS_STRINGS_ALGORITHMS,
  LINKED_LIST_ALGORITHMS,
  STACKS_QUEUES_ALGORITHMS,
  getAlgorithmById,
} from '../index';

const ALL_NEW_MODULES = [
  ...FOUNDATION_ALGORITHMS,
  ...ARRAYS_STRINGS_ALGORITHMS,
  ...LINKED_LIST_ALGORITHMS,
  ...STACKS_QUEUES_ALGORITHMS,
];

describe('Curriculum Modules 01–04 (27 Topics)', () => {
  it('registers all 27 topics as available', () => {
    expect(ALL_NEW_MODULES).toHaveLength(27);
    for (const alg of ALL_NEW_MODULES) {
      expect(alg.available).toBe(true);
    }
  });

  for (const alg of ALL_NEW_MODULES) {
    it(`${alg.name} executes deterministically on defaultInput`, () => {
      const res = alg.execute(alg.defaultInput);
      expect(res.steps.length).toBeGreaterThanOrEqual(2);
      expect(res.steps[res.steps.length - 1].operation).toBe('complete');
      res.steps.forEach((s, idx) => expect(s.stepIndex).toBe(idx));
    });
  }

  it('KMP Search finds exact pattern index and returns -1 when absent', () => {
    const kmp = getAlgorithmById('kmp-search')!;
    expect(kmp.execute({ array: [], text: 'ABABDABACDABABCABAB', pattern: 'ABABC' }).foundIndex).toBe(10);
    expect(kmp.execute({ array: [], text: 'HELLO', pattern: 'XYZ' }).foundIndex).toBe(-1);
  });

  it('Reverse Linked List reverses node values', () => {
    const rev = getAlgorithmById('reverse-linked-list')!;
    expect(rev.execute({ array: [10, 20, 30, 40] }).finalArray).toEqual([40, 30, 20, 10]);
  });

  it('Balanced Brackets validates balanced and unbalanced expressions', () => {
    const bb = getAlgorithmById('balanced-brackets')!;
    expect(bb.execute({ array: [], text: '{[()()]}' }).foundIndex).toBe(1);
    expect(bb.execute({ array: [], text: '{[(])}' }).foundIndex).toBe(-1);
  });

  it('Monotonic Stack resolves Next Greater Elements correctly', () => {
    const ms = getAlgorithmById('monotonic-stack')!;
    expect(ms.execute({ array: [2, 1, 5, 6, 2, 3] }).finalArray).toEqual([5, 5, 6, -1, 3, -1]);
  });

  it('Merge Intervals merges overlapping ranges', () => {
    const mi = getAlgorithmById('merge-intervals')!;
    expect(mi.execute({ array: [1, 3, 2, 6, 8, 10, 15, 18] }).finalArray).toEqual([1, 6, 8, 10, 15, 18]);
  });
});

