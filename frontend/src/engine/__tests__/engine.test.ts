import { describe, expect, it } from 'vitest';
import {
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
  linearSearch,
  binarySearch,
} from '../index';

const SORTING_ALGOS = [bubbleSort, selectionSort, insertionSort, mergeSort, quickSort];

describe('SUTRA Visualization Engine — Sorting Algorithms', () => {
  const testCases = [
    { name: 'standard unsorted', input: [64, 34, 25, 12, 22, 11, 90] },
    { name: 'already sorted', input: [1, 2, 3, 4, 5, 6] },
    { name: 'reverse sorted', input: [9, 7, 5, 3, 1, -2] },
    { name: 'duplicates', input: [5, 2, 8, 2, 5, 1, 8] },
    { name: 'negative values', input: [-10, 4, -3, 0, -25, 18] },
    { name: 'single element', input: [42] },
  ];

  for (const algo of SORTING_ALGOS) {
    describe(algo.name, () => {
      for (const tc of testCases) {
        it(`correctly sorts ${tc.name} array and final step matches output`, () => {
          const expected = [...tc.input].sort((a, b) => a - b);
          const result = algo.execute({ array: tc.input });

          expect(result.finalArray).toEqual(expected);
          expect(result.steps.length).toBeGreaterThanOrEqual(2);

          const lastStep = result.steps[result.steps.length - 1];
          expect(lastStep.operation).toBe('complete');
          expect(lastStep.array).toEqual(expected);

          // Verify step indices are strictly sequential and snapshots are independent
          result.steps.forEach((step, idx) => {
            expect(step.stepIndex).toBe(idx);
          });
          expect(result.steps[0].array).toEqual(tc.input);
        });
      }

      it('rejects empty input in validation', () => {
        const validation = algo.validateInput?.({ array: [] });
        expect(validation?.valid).toBe(false);
        expect(validation?.error).toBeTruthy();
      });

      it('provides line mappings for all 7 supported languages on every step', () => {
        const result = algo.execute({ array: [5, 1, 4, 2] });
        const languages = ['pseudocode', 'python', 'javascript', 'typescript', 'java', 'cpp', 'c'] as const;
        for (const step of result.steps) {
          for (const lang of languages) {
            expect(step.codeLines[lang]).toBeGreaterThanOrEqual(1);
          }
        }
      });
    });
  }
});

describe('SUTRA Visualization Engine — Searching Algorithms', () => {
  it('Linear Search finds existing target and returns -1 for missing target', () => {
    const found = linearSearch.execute({ array: [15, 42, 7, 23, 89], target: 23 });
    expect(found.foundIndex).toBe(3);
    expect(found.steps[found.steps.length - 1].foundIndex).toBe(3);

    const missing = linearSearch.execute({ array: [15, 42, 7, 23, 89], target: 99 });
    expect(missing.foundIndex).toBe(-1);
    expect(missing.steps[missing.steps.length - 1].foundIndex).toBe(-1);
  });

  it('Binary Search rejects unsorted arrays with a clear error', () => {
    const res = binarySearch.validateInput?.({ array: [10, 3, 25, 7], target: 7 });
    expect(res?.valid).toBe(false);
    expect(res?.error).toContain('sorted');
  });

  it('Binary Search finds targets at start, middle, end, and handles missing target', () => {
    const sorted = [-5, 3, 9, 14, 23, 31, 42, 57, 89];
    expect(binarySearch.execute({ array: sorted, target: -5 }).foundIndex).toBe(0);
    expect(binarySearch.execute({ array: sorted, target: 23 }).foundIndex).toBe(4);
    expect(binarySearch.execute({ array: sorted, target: 89 }).foundIndex).toBe(8);
    expect(binarySearch.execute({ array: sorted, target: 50 }).foundIndex).toBe(-1);
  });
});
