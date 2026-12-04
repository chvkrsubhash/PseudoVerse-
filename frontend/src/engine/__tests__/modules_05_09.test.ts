import { describe, expect, it } from 'vitest';
import {
  HASHING_ALGORITHMS,
  TREES_ALGORITHMS,
  HEAPS_ALGORITHMS,
  GRAPHS_ALGORITHMS,
  SORTING_SEARCHING_EXTRA,
  getAlgorithmById,
} from '../index';

const MODULES_05_09 = [
  ...HASHING_ALGORITHMS,
  ...TREES_ALGORITHMS,
  ...HEAPS_ALGORITHMS,
  ...GRAPHS_ALGORITHMS,
  ...SORTING_SEARCHING_EXTRA,
];

describe('Curriculum Modules 05–09 (36 New Topics)', () => {
  it('registers all 36 topics as available', () => {
    expect(MODULES_05_09).toHaveLength(36);
    for (const alg of MODULES_05_09) {
      expect(alg.available).toBe(true);
    }
  });

  for (const alg of MODULES_05_09) {
    it(`${alg.name} executes deterministically on defaultInput`, () => {
      const res = alg.execute(alg.defaultInput);
      expect(res.steps.length).toBeGreaterThanOrEqual(2);
      expect(res.steps[res.steps.length - 1].operation).toBe('complete');
      res.steps.forEach((s, idx) => expect(s.stepIndex).toBe(idx));
    });
  }

  it("Dijkstra's computes exact shortest distances from A", () => {
    const dijkstra = getAlgorithmById('shortest-paths-dijkstra')!;
    expect(dijkstra.execute({ array: [] }).finalArray).toEqual([0, 3, 2, 8, 10, 13]);
  });

  it("Kruskal's and Prim's compute the exact same MST total weight (13)", () => {
    const kruskal = getAlgorithmById('minimum-spanning-trees')!;
    const prim = getAlgorithmById('prims-algorithm')!;
    expect(kruskal.execute({ array: [] }).finalArray).toEqual([13]);
    expect(prim.execute({ array: [] }).finalArray).toEqual([13]);
  });

  it('Heap Sort and Counting Sort produce sorted arrays', () => {
    const hs = getAlgorithmById('heap-sort')!;
    const cs = getAlgorithmById('counting-radix-sort')!;
    expect(hs.execute({ array: [12, 11, 13, 5, 6, 7] }).finalArray).toEqual([5, 6, 7, 11, 12, 13]);
    expect(cs.execute({ array: [4, 2, 2, 8, 3, 3, 1] }).finalArray).toEqual([1, 2, 2, 3, 3, 4, 8]);
  });

  it('Quickselect finds the 3rd smallest element', () => {
    const qs = getAlgorithmById('quickselect')!;
    const res = qs.execute({ array: [7, 10, 4, 3, 20, 15], target: 3 });
    expect(res.finalArray[res.foundIndex!]).toBe(7);
  });
});
