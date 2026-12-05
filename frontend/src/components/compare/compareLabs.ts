export type CompareLabMode =
  | 'side-by-side'
  | 'linear-vs-binary'
  | 'padmavyuham'
  | 'two-sum'
  | 'contains-duplicate'
  | 'recursion-vs-memo'
  | 'tree-traversals';

export interface CompareLabMeta {
  mode: CompareLabMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const COMPARE_LABS: CompareLabMeta[] = [
  {
    mode: 'side-by-side',
    label: 'Side-by-Side Race',
    shortLabel: 'Side-by-Side',
    description: 'Compare any two algorithms on identical input data.',
  },
  {
    mode: 'linear-vs-binary',
    label: 'Linear vs Binary Search',
    shortLabel: 'Linear vs Binary',
    description: '100-tile race comparing one-by-one scan vs halving the range.',
  },
  {
    mode: 'padmavyuham',
    label: 'DFS vs BFS in Padmavyuham',
    shortLabel: 'Padmavyuham (DFS/BFS)',
    description: 'Explore why BFS finds the shortest path in a labyrinth while DFS finds the first.',
  },
  {
    mode: 'two-sum',
    label: 'Two Sum: Brute Force vs 2-Pointers vs Hash Map',
    shortLabel: '2-Pointers / Brute / HashMap',
    description: '3-way race comparing O(n²), O(n log n), and O(n) Two Sum approaches.',
  },
  {
    mode: 'contains-duplicate',
    label: 'Contains Duplicate: Brute Force vs Sorting vs Hash Set',
    shortLabel: 'Contains Duplicate (3-Way)',
    description: 'Compare O(n²) pairs vs O(n log n) sort + scan vs O(n) hash set.',
  },
  {
    mode: 'recursion-vs-memo',
    label: 'Recursion vs Memoization',
    shortLabel: 'Recursion vs Memo',
    description: 'Watch how memoization prunes an exponential O(2ⁿ) call tree to O(n).',
  },
  {
    mode: 'tree-traversals',
    label: 'Tree Traversals: Pre, In, Post & Level',
    shortLabel: 'Tree Traversals',
    description: 'Four ways to walk one BST and why only In-Order comes out sorted.',
  },
];

const ALGORITHM_TO_COMPARE_MODES: Record<string, CompareLabMode[]> = {
  'linear-search': ['linear-vs-binary'],
  'binary-search': ['linear-vs-binary'],
  'binary-search-answer': ['linear-vs-binary'],

  bfs: ['padmavyuham'],
  dfs: ['padmavyuham'],
  'maze-solver': ['padmavyuham'],
  'dp-grid-paths': ['padmavyuham'],
  'shortest-paths-dijkstra': ['padmavyuham'],
  'connected-components': ['padmavyuham'],

  'two-pointers': ['two-sum'],
  'hash-tables': ['two-sum', 'contains-duplicate'],
  'sets-maps': ['contains-duplicate', 'two-sum'],
  'collision-handling': ['two-sum', 'contains-duplicate'],
  arrays: ['contains-duplicate', 'two-sum'],
  'fast-slow-pointers': ['two-sum'],
  'merge-sorted-lists': ['two-sum'],

  recursion: ['recursion-vs-memo'],
  'divide-and-conquer': ['recursion-vs-memo'],
  'dp-memoization': ['recursion-vs-memo'],
  'dp-tabulation': ['recursion-vs-memo'],
  'dp-knapsack': ['recursion-vs-memo'],
  'dp-coin-change': ['recursion-vs-memo'],
  'dp-lis': ['recursion-vs-memo'],
  'dp-sequences': ['recursion-vs-memo'],
  'dp-edit-distance': ['recursion-vs-memo'],

  'bubble-sort': ['side-by-side'],
  'selection-sort': ['side-by-side'],
  'insertion-sort': ['side-by-side'],
  'merge-sort': ['side-by-side'],
  'quick-sort': ['side-by-side'],
  'heap-sort': ['side-by-side'],
  'counting-radix-sort': ['side-by-side', 'contains-duplicate'],
  'stability-sorting-limit': ['side-by-side'],

  'tree-traversals': ['tree-traversals'],
  'binary-trees': ['tree-traversals'],
  'binary-search-trees': ['tree-traversals'],
  'bst-deletion': ['tree-traversals'],
  'balanced-trees': ['tree-traversals'],
};

export function getRelatedCompareLabs(algorithmId: string): CompareLabMeta[] {
  const modes = ALGORITHM_TO_COMPARE_MODES[algorithmId] ?? [];
  return modes
    .map((m) => COMPARE_LABS.find((l) => l.mode === m))
    .filter((l): l is CompareLabMeta => Boolean(l));
}

