import { describe, expect, it } from 'vitest';
import {
  ALGORITHM_CATEGORIES,
  IMPLEMENTED_ALGORITHMS,
  getAlgorithmById,
} from '../index';

const LANGUAGES = ['pseudocode', 'python', 'javascript', 'typescript', 'java', 'cpp', 'c'] as const;

describe('SUTRA Full Engine & Curriculum Audit', () => {
  it('has unique IDs across all registered algorithms and non-empty categories', () => {
    const ids = IMPLEMENTED_ALGORITHMS.map((a) => a.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);

    for (const cat of ALGORITHM_CATEGORIES) {
      const count = IMPLEMENTED_ALGORITHMS.filter((a) => a.category === cat.id).length;
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });

  for (const alg of IMPLEMENTED_ALGORITHMS) {
    describe(`[${alg.category}] ${alg.name} (${alg.id})`, () => {
      it('passes its own validateInput on defaultInput', () => {
        if (alg.validateInput) {
          const v = alg.validateInput(alg.defaultInput);
          expect(v.valid).toBe(true);
        }
      });

      it('produces valid sequential steps, 7-language line mappings, and complete final state', () => {
        const res = alg.execute(alg.defaultInput);
        expect(res.steps.length).toBeGreaterThanOrEqual(2);
        expect(res.truncated).toBe(false);

        const last = res.steps[res.steps.length - 1];
        expect(last.operation).toBe('complete');

        res.steps.forEach((step, idx) => {
          expect(step.stepIndex).toBe(idx);
          expect(step.explanation.trim().length).toBeGreaterThan(0);
          for (const lang of LANGUAGES) {
            expect(step.codeLines[lang]).toBeGreaterThanOrEqual(1);
          }
        });
      });
    });
  }

  describe('Edge-case & Algorithmic Correctness Verification', () => {
    it('all comparison sorts handle empty validation, single element, negatives, duplicates, and reverse order', () => {
      const sortIds = [
        'bubble-sort',
        'selection-sort',
        'insertion-sort',
        'merge-sort',
        'quick-sort',
        'heap-sort',
      ];
      const cases = [[42], [-5, 0, -12, 8, 3, -5], [9, 7, 5, 3, 1], [2, 2, 1, 2]];
      for (const id of sortIds) {
        const alg = getAlgorithmById(id)!;
        expect(alg.validateInput?.({ array: [] }).valid).toBe(false);
        for (const arr of cases) {
          const expected = [...arr].sort((a, b) => a - b);
          const res = alg.execute({ array: arr });
          expect(res.finalArray).toEqual(expected);
        }
      }
    });

    it('Two Pointers & Binary Search reject unsorted arrays', () => {
      expect(getAlgorithmById('binary-search')!.validateInput?.({ array: [5, 1, 3], target: 3 }).valid).toBe(false);
      expect(getAlgorithmById('two-pointers')!.validateInput?.({ array: [5, 1, 3], target: 4 }).valid).toBe(false);
    });

    it('Kadane Maximum Subarray handles all-negative arrays correctly', () => {
      const kadane = getAlgorithmById('maximum-subarray')!;
      const res = kadane.execute({ array: [-8, -3, -6, -2, -5, -4] });
      const last = res.steps[res.steps.length - 1];
      expect(last.variables.maxSum).toBe(-2);
    });

    it('LRU Cache evicts least recently used item when full', () => {
      const lru = getAlgorithmById('lru-cache')!;
      // capacity 2: access 1, 2, 1 (2 is LRU), 3 (evicts 2) -> [3, 1]
      const res = lru.execute({ array: [1, 2, 1, 3], target: 2 });
      expect(res.finalArray).toEqual([3, 1]);
    });

    it('N-Queens places 4 non-attacking queens on 4x4 board', () => {
      const nq = getAlgorithmById('n-queens')!;
      const res = nq.execute({ array: [4] });
      const queens = res.finalArray.filter((x) => x === 1);
      expect(queens).toHaveLength(4);
    });

    it('DP Grid Paths computes C(6, 3) = 20 unique paths on 4x4 grid', () => {
      const gp = getAlgorithmById('dp-grid-paths')!;
      expect(gp.execute({ array: [4] }).finalArray).toEqual([20]);
    });
  });
});

