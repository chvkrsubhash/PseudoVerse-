import { describe, expect, it } from 'vitest';
import {
  GREEDY_ALGORITHMS,
  BACKTRACKING_ALGORITHMS,
  DP_ALGORITHMS,
  BIT_AND_HARD_ALGORITHMS,
  getAlgorithmById,
} from '../index';

const MODULES_10_14 = [
  ...GREEDY_ALGORITHMS,
  ...BACKTRACKING_ALGORITHMS,
  ...DP_ALGORITHMS,
  ...BIT_AND_HARD_ALGORITHMS,
];

describe('Curriculum Modules 10–14 (19 New Topics)', () => {
  it('registers all 19 topics as available', () => {
    expect(MODULES_10_14).toHaveLength(19);
    for (const alg of MODULES_10_14) {
      expect(alg.available).toBe(true);
    }
  });

  for (const alg of MODULES_10_14) {
    it(`${alg.name} executes deterministically on defaultInput`, () => {
      const res = alg.execute(alg.defaultInput);
      expect(res.steps.length).toBeGreaterThanOrEqual(2);
      expect(res.steps[res.steps.length - 1].operation).toBe('complete');
      res.steps.forEach((s, idx) => expect(s.stepIndex).toBe(idx));
    });
  }

  it('0/1 Knapsack computes optimal value 22 for W=5', () => {
    const ks = getAlgorithmById('dp-knapsack')!;
    expect(ks.execute({ array: [1, 2, 3] }).finalArray).toEqual([22]);
  });

  it('Coin Change DP finds 2 coins for [1, 3, 4] and amount 6', () => {
    const cc = getAlgorithmById('dp-coin-change')!;
    const res = cc.execute({ array: [1, 3, 4], target: 6 });
    expect(res.finalArray[6]).toBe(2);
  });

  it('Edit Distance computes 1 for CAT -> CUT and LCS computes 3 for ABCDE & ACE', () => {
    const ed = getAlgorithmById('dp-edit-distance')!;
    const lcs = getAlgorithmById('dp-sequences')!;
    expect(ed.execute({ array: [], text: 'CAT', pattern: 'CUT' }).finalArray).toEqual([1]);
    expect(lcs.execute({ array: [], text: 'ABCDE', pattern: 'ACE' }).finalArray).toEqual([3]);
  });

  it('Kernighan Bit Tricks counts 4 set bits in 45 (00101101)', () => {
    const bt = getAlgorithmById('bit-tricks')!;
    expect(bt.execute({ array: [45], target: 45 }).finalArray).toEqual([4]);
  });
});

