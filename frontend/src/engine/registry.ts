import { bubbleSort } from './algorithms/bubbleSort';
import { selectionSort } from './algorithms/selectionSort';
import { insertionSort } from './algorithms/insertionSort';
import { mergeSort } from './algorithms/mergeSort';
import { quickSort } from './algorithms/quickSort';
import { linearSearch } from './algorithms/linearSearch';
import { binarySearch } from './algorithms/binarySearch';
import { FOUNDATION_ALGORITHMS } from './algorithms/foundation';
import { ARRAYS_STRINGS_ALGORITHMS } from './algorithms/arraysAndStrings';
import { LINKED_LIST_ALGORITHMS } from './algorithms/linkedLists';
import { STACKS_QUEUES_ALGORITHMS } from './algorithms/stacksAndQueues';
import { HASHING_ALGORITHMS } from './algorithms/hashing';
import { TREES_ALGORITHMS } from './algorithms/trees';
import { HEAPS_ALGORITHMS } from './algorithms/heaps';
import { GRAPHS_ALGORITHMS } from './algorithms/graphs';
import { SORTING_SEARCHING_EXTRA } from './algorithms/sortingSearchingExtra';
import { GREEDY_ALGORITHMS } from './algorithms/greedy';
import { BACKTRACKING_ALGORITHMS } from './algorithms/backtracking';
import { DP_ALGORITHMS } from './algorithms/dynamicProgramming';
import { BIT_AND_HARD_ALGORITHMS } from './algorithms/bitsAndHard';
import type { AlgorithmCategory, AlgorithmDefinition, DifficultyLevel } from './types';

export interface CategoryMeta {
  id: AlgorithmCategory;
  name: string;
  description: string;
  plannedAlgorithms: { name: string; difficulty: DifficultyLevel }[];
}

export const ALGORITHM_CATEGORIES: CategoryMeta[] = [
  {
    id: 'foundation',
    name: '01. Foundation',
    description: 'Asymptotic complexity, memory & pointers, recursion, and divide & conquer.',
    plannedAlgorithms: [],
  },
  {
    id: 'arrays-strings',
    name: '02. Arrays and Strings',
    description: 'Static & dynamic arrays, two pointers, sliding window, prefix sums, Kadane, KMP, 2D arrays.',
    plannedAlgorithms: [],
  },
  {
    id: 'linked-lists',
    name: '03. Linked Lists',
    description: 'Singly & doubly linked lists, fast/slow pointers, reversal, merging, and LRU Cache.',
    plannedAlgorithms: [],
  },
  {
    id: 'stacks-queues',
    name: '04. Stacks & Queues',
    description: 'LIFO stacks, balanced brackets, FIFO queues, circular buffers, deques, and monotonic structures.',
    plannedAlgorithms: [],
  },
  {
    id: 'hashing',
    name: '05. Hashing',
    description: 'Hash tables, collision handling, rehashing, sets & maps, and Bloom filters.',
    plannedAlgorithms: [],
  },
  {
    id: 'trees',
    name: '06. Trees',
    description: 'Binary trees, traversals, LCA, BSTs, AVL rotations, Tries, and Segment trees.',
    plannedAlgorithms: [],
  },
  {
    id: 'heaps',
    name: '07. Heaps',
    description: 'Binary heaps, O(n) heapify, priority queues, Top-K, streaming median, and Heap Sort.',
    plannedAlgorithms: [],
  },
  {
    id: 'graphs',
    name: '08. Graphs',
    description: 'BFS, DFS, Topological Sort, SCCs, Dijkstra, Bellman-Ford, Floyd-Warshall, DSU, MSTs.',
    plannedAlgorithms: [],
  },
  {
    id: 'sorting-searching',
    name: '09. Sorting & Searching',
    description: 'Binary search, parametric search, simple sorts, Merge/Quick Sort, Quickselect, Counting/Radix Sort.',
    plannedAlgorithms: [],
  },
  {
    id: 'greedy',
    name: '10. Greedy Algorithms',
    description: 'Interval scheduling, Huffman coding, and counterexamples where greedy fails.',
    plannedAlgorithms: [],
  },
  {
    id: 'backtracking',
    name: '11. Backtracking',
    description: 'Subsets, permutations, N-Queens, and maze solving.',
    plannedAlgorithms: [],
  },
  {
    id: 'dynamic-programming',
    name: '12. Dynamic Programming',
    description: 'Memoization, tabulation, grid paths, Knapsack, Coin Change, LIS, LCS, and Edit Distance.',
    plannedAlgorithms: [],
  },
  {
    id: 'bit-manipulation',
    name: '13. Bit Manipulation',
    description: 'Bits & masks, Kernighan bit tricks, and compact bitset operations.',
    plannedAlgorithms: [],
  },
  {
    id: 'hard-problems',
    name: '14. Hard Problems',
    description: 'P vs NP polynomial verification vs exponential search complexity.',
    plannedAlgorithms: [],
  },
];

export const IMPLEMENTED_ALGORITHMS: AlgorithmDefinition[] = [
  ...FOUNDATION_ALGORITHMS,
  ...ARRAYS_STRINGS_ALGORITHMS,
  ...LINKED_LIST_ALGORITHMS,
  ...STACKS_QUEUES_ALGORITHMS,
  ...HASHING_ALGORITHMS,
  ...TREES_ALGORITHMS,
  ...HEAPS_ALGORITHMS,
  ...GRAPHS_ALGORITHMS,
  ...SORTING_SEARCHING_EXTRA,
  ...GREEDY_ALGORITHMS,
  ...BACKTRACKING_ALGORITHMS,
  ...DP_ALGORITHMS,
  ...BIT_AND_HARD_ALGORITHMS,
  { ...binarySearch, category: 'sorting-searching' },
  { ...bubbleSort, category: 'sorting-searching' },
  { ...selectionSort, category: 'sorting-searching' },
  { ...insertionSort, category: 'sorting-searching' },
  { ...mergeSort, category: 'sorting-searching' },
  { ...quickSort, category: 'sorting-searching' },
  { ...linearSearch, category: 'sorting-searching' },
];

export function getAlgorithmById(id: string | undefined): AlgorithmDefinition | undefined {
  if (!id) return undefined;
  return IMPLEMENTED_ALGORITHMS.find((alg) => alg.id === id);
}

export function getAlgorithmsByCategory(category: AlgorithmCategory): AlgorithmDefinition[] {
  return IMPLEMENTED_ALGORITHMS.filter((alg) => alg.category === category);
}

export type DatasetPresetType = 'random' | 'sorted' | 'reverse' | 'duplicates' | 'negatives';

export function generateDataset(type: DatasetPresetType, size: number = 10): number[] {
  const clampedSize = Math.max(3, Math.min(40, size));
  switch (type) {
    case 'sorted':
      return Array.from({ length: clampedSize }, (_, i) => (i + 1) * 7 + Math.floor(Math.random() * 4))
        .sort((a, b) => a - b);
    case 'reverse':
      return Array.from({ length: clampedSize }, (_, i) => (clampedSize - i) * 8 + 5);
    case 'duplicates': {
      const pool = [12, 25, 42, 18, 33];
      return Array.from({ length: clampedSize }, () => pool[Math.floor(Math.random() * pool.length)]);
    }
    case 'negatives':
      return Array.from({ length: clampedSize }, () => Math.floor(Math.random() * 100) - 45);
    case 'random':
    default:
      return Array.from({ length: clampedSize }, () => Math.floor(Math.random() * 89) + 10);
  }
}

export function parseCommaSeparatedNumbers(raw: string): { numbers: number[]; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { numbers: [], error: 'Input cannot be empty. Enter comma-separated numbers like: 24, 11, 45, 8' };
  }
  const parts = trimmed.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
  if (parts.length === 0) {
    return { numbers: [], error: 'No valid numbers found in input.' };
  }
  const numbers: number[] = [];
  for (let i = 0; i < parts.length; i++) {
    const val = Number(parts[i]);
    if (Number.isNaN(val) || !Number.isFinite(val)) {
      return {
        numbers: [],
        error: `"${parts[i]}" is not a valid number. Please use comma-separated integers or decimals.`,
      };
    }
    numbers.push(val);
  }
  return { numbers };
}
