import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, code3, learn } from './helpers';

export const dpMemoizationTopic: AlgorithmDefinition = {
  id: 'dp-memoization',
  name: 'Memoization (Top-Down DP)',
  category: 'dynamic-programming',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Fibonacci n (2..10)',
  shortDescription: 'Caches recursive subproblem results in a memo table to turn O(2^n) Fibonacci into O(n).',
  shortDescriptionTe: 'పునరావృత ఉప-సమస్యల ఫలితాలను మెమో టేబుల్‌లో దాచి O(2^n) ను O(n) గా మారుస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [0, 1], target: 6 },
  code: code3(
    `procedure fib(n, memo):\n  if n <= 1: return n\n  if memo[n] != -1: return memo[n]  // cache hit\n  memo[n] = fib(n-1) + fib(n-2)\n  return memo[n]`,
    `def fib(n, memo={}):\n    if n <= 1: return n\n    if n in memo: return memo[n]\n    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)\n    return memo[n]`,
    `function fib(n, memo = {}) {\n  if (n <= 1) return n;\n  if (n in memo) return memo[n];\n  return (memo[n] = fib(n - 1, memo) + fib(n - 2, memo));\n}`
  ),
  learning: learn(
    'Top-down Memoization stores each computed subproblem so repeated recursive calls return in O(1).',
    'Recursive DP with O(1) memoization lookup.',
    ['Check memo[n] first.', 'On miss, recurse and store memo[n].'],
    ['Fibonacci', 'Tree DP', 'Top-down Knapsack'],
    ['dp-tabulation', 'recursion']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const n = Math.max(2, Math.min(10, Math.floor(input.target ?? 6)));
    const memo = new Array(n + 1).fill(-1);
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...memo],
      codeLines: L(1),
      variables: { n, cacheHits: 0 },
      explanation: `Initialized memo[0..${n}] = -1 for fib(${n}).`,
    });

    let hits = 0;
    function fib(k: number): number {
      if (k <= 1) {
        memo[k] = k;
        return k;
      }
      if (memo[k] !== -1) {
        hits++;
        builder.addStep({
          operation: 'visit',
          visualMode: 'cells',
          array: [...memo],
          foundIndex: k,
          codeLines: L(3),
          variables: { k, cacheHit: memo[k], totalHits: hits },
          explanation: `Cache HIT for fib(${k}) = ${memo[k]}!`,
          incrementCompare: true,
        });
        return memo[k];
      }
      const val = fib(k - 1) + fib(k - 2);
      memo[k] = val;
      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: [...memo],
        modifiedIndices: [k],
        codeLines: L(4),
        variables: { k, computed: val, totalHits: hits },
        explanation: `Computed & cached memo[${k}] = ${val}.`,
        incrementWrite: true,
      });
      return val;
    }
    const ans = fib(n);

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...memo],
      sortedIndices: memo.map((_, i) => i),
      codeLines: L(5),
      variables: { [`fib(${n})`]: ans, cacheHits: hits },
      explanation: `Memoization complete! fib(${n}) = ${ans} with ${hits} cache hit(s).`,
    });
    return builder.build(memo, ans);
  },
};

export const dpTabulationTopic: AlgorithmDefinition = {
  id: 'dp-tabulation',
  name: 'Tabulation (Bottom-Up DP)',
  category: 'dynamic-programming',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Fibonacci n (2..12)',
  shortDescription: 'Fills a DP table iteratively from base cases dp[0], dp[1] up to dp[n] with zero recursion.',
  shortDescriptionTe: 'రికర్షన్ లేకుండా dp[0], dp[1] నుండి dp[n] వరకు వరుసగా DP టేబుల్‌ను నింపుతుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [0, 1], target: 7 },
  code: code3(
    `dp[0] = 0, dp[1] = 1\nfor i = 2 to n:\n  dp[i] = dp[i - 1] + dp[i - 2]\nreturn dp[n]`,
    `dp = [0, 1]\nfor i in range(2, n + 1):\n    dp.append(dp[i - 1] + dp[i - 2])`,
    `const dp = [0, 1];\nfor (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];`
  ),
  learning: learn(
    'Bottom-up Tabulation eliminates recursion stack overhead by solving subproblems in topological order.',
    'Iterative DP filling a table from base cases.',
    ['Set dp[0] = 0, dp[1] = 1.', 'Loop i = 2..n computing dp[i] = dp[i-1] + dp[i-2].'],
    ['Fibonacci', 'Climbing Stairs', 'House Robber'],
    ['dp-memoization', 'dp-coin-change']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const n = Math.max(2, Math.min(12, Math.floor(input.target ?? 7)));
    const dp = new Array(n + 1).fill(0);
    dp[1] = 1;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...dp],
      activeIndices: [0, 1],
      codeLines: L(1),
      variables: { n, 'dp[0]': 0, 'dp[1]': 1 },
      explanation: `Initialized base cases dp[0] = 0, dp[1] = 1.`,
    });

    for (let i = 2; i <= n; i++) {
      dp[i] = dp[i - 1] + dp[i - 2];
      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: [...dp],
        comparedIndices: [i - 1, i - 2],
        modifiedIndices: [i],
        codeLines: L(3),
        variables: { i, 'dp[i-1]': dp[i - 1], 'dp[i-2]': dp[i - 2], 'dp[i]': dp[i] },
        explanation: `dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]}.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...dp],
      sortedIndices: dp.map((_, i) => i),
      codeLines: L(4),
      variables: { [`dp[${n}]`]: dp[n] },
      explanation: `Tabulation complete! dp[${n}] = ${dp[n]}.`,
    });
    return builder.build(dp);
  },
};

export const dpGridPathsTopic: AlgorithmDefinition = {
  id: 'dp-grid-paths',
  name: 'Grid Paths (Unique Paths)',
  category: 'dynamic-programming',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Counts unique paths from top-left to bottom-right in a 4×4 grid via dp[r][c] = dp[r-1][c] + dp[r][c-1].',
  shortDescriptionTe: 'dp[r][c] = dp[r-1][c] + dp[r][c-1] ద్వారా 4×4 గ్రిడ్‌లో మొత్తం మార్గాలను లెక్కిస్తుంది.',
  complexity: { best: 'O(R * C)', average: 'O(R * C)', worst: 'O(R * C)', space: 'O(R * C)' },
  defaultInput: { array: [4] },
  code: code3(
    `dp[0][*] = 1, dp[*][0] = 1\nfor r = 1 to R-1:\n  for c = 1 to C-1:\n    dp[r][c] = dp[r-1][c] + dp[r][c-1]`,
    `# Sum ways from top cell and left cell`,
    `// Each cell (r, c) is reachable from (r-1, c) or (r, c-1)`
  ),
  learning: learn(
    'Moving only right or down, the number of paths to (r, c) equals paths to above + paths to left.',
    '2D Grid Dynamic Programming.',
    ['Fill row 0 and col 0 with 1.', 'Fill interior cells top-to-bottom, left-to-right.'],
    ['Robot grid navigation', 'Minimum Path Sum'],
    ['dp-tabulation', 'dp-knapsack']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const R = 4, C = 4;
    const dp: number[][] = Array.from({ length: R }, (_, r) =>
      Array.from({ length: C }, (_, c) => (r === 0 || c === 0 ? 1 : 0))
    );
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      codeLines: L(1),
      variables: { rows: R, cols: C },
      explanation: 'Initialized top row and left column of 4×4 DP grid to 1.',
    });

    for (let r = 1; r < R; r++) {
      for (let c = 1; c < C; c++) {
        dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        builder.addStep({
          operation: 'update',
          visualMode: 'matrix',
          array: dp.flat(),
          matrix: dp,
          activeCell: [r, c],
          codeLines: L(4),
          variables: { r, c, top: dp[r - 1][c], left: dp[r][c - 1], paths: dp[r][c] },
          explanation: `dp[${r}][${c}] = ${dp[r - 1][c]} + ${dp[r][c - 1]} = ${dp[r][c]}.`,
          incrementWrite: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      activeCell: [R - 1, C - 1],
      foundIndex: R * C - 1,
      codeLines: L(4),
      variables: { uniquePaths: dp[R - 1][C - 1] },
      explanation: `Grid Paths complete! Total unique paths to (3,3) = ${dp[R - 1][C - 1]}.`,
    });
    return builder.build([dp[R - 1][C - 1]]);
  },
};

export const dpKnapsackTopic: AlgorithmDefinition = {
  id: 'dp-knapsack',
  name: '0/1 Knapsack',
  category: 'dynamic-programming',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Maximizes total value within capacity W=5 by deciding take vs skip for each item in a 2D DP table.',
  shortDescriptionTe: 'ప్రతి వస్తువును తీసుకోవాలా లేదా వదిలివేయాలా అని 2D DP టేబుల్‌తో గరిష్ట విలువను కనుగొంటుంది.',
  complexity: { best: 'O(n * W)', average: 'O(n * W)', worst: 'O(n * W)', space: 'O(n * W)' },
  defaultInput: { array: [1, 2, 3] },
  code: code3(
    `for i = 1 to n:\n  for w = 1 to W:\n    if wt[i] <= w: dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w-wt[i]])\n    else: dp[i][w] = dp[i-1][w]`,
    `# Classic 0/1 Knapsack recurrence`,
    `// Choice at each (item i, capacity w): skip vs take`
  ),
  learning: learn(
    '0/1 Knapsack cannot be solved greedily; DP evaluates taking or skipping each item across capacities 0..W.',
    'Pseudo-polynomial O(nW) subset optimization.',
    ['Items: (wt=1,val=6), (wt=2,val=10), (wt=3,val=12), W=5.', 'Fill DP table row by row.'],
    ['Resource budgeting', 'Cargo loading', 'Subset Sum'],
    ['dp-coin-change', 'dp-grid-paths']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const wt = [1, 2, 3];
    const val = [6, 10, 12];
    const W = 5;
    const dp = Array.from({ length: wt.length + 1 }, () => new Array(W + 1).fill(0));
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      codeLines: L(1),
      variables: { items: 3, capacity: W },
      explanation: 'Initialized 0/1 Knapsack DP table (rows = items, cols = capacity 0..5).',
    });

    for (let i = 1; i <= wt.length; i++) {
      for (let w = 1; w <= W; w++) {
        dp[i][w] =
          wt[i - 1] <= w
            ? Math.max(dp[i - 1][w], val[i - 1] + dp[i - 1][w - wt[i - 1]])
            : dp[i - 1][w];
        builder.addStep({
          operation: 'update',
          visualMode: 'matrix',
          array: dp.flat(),
          matrix: dp,
          activeCell: [i, w],
          codeLines: L(3),
          variables: { item: i, wt: wt[i - 1], val: val[i - 1], w, bestVal: dp[i][w] },
          explanation: `Item ${i} (w=${wt[i - 1]}, v=${val[i - 1]}) at cap ${w}: dp[${i}][${w}] = ${dp[i][w]}.`,
          incrementWrite: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      activeCell: [wt.length, W],
      foundIndex: (wt.length + 1) * (W + 1) - 1,
      codeLines: L(3),
      variables: { maxValue: dp[wt.length][W] },
      explanation: `0/1 Knapsack complete! Maximum value for W=${W} is ${dp[wt.length][W]}.`,
    });
    return builder.build([dp[wt.length][W]]);
  },
};

export const dpCoinChangeTopic: AlgorithmDefinition = {
  id: 'dp-coin-change',
  name: 'Coin Change (Min Coins)',
  category: 'dynamic-programming',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Amount (1..15)',
  shortDescription: 'Computes minimum coins for every amount 1..target using dp[a] = min(dp[a], 1 + dp[a - coin]).',
  shortDescriptionTe: 'dp[a] = min(dp[a], 1 + dp[a - coin]) ద్వారా కనీస నాణేల సంఖ్యను లెక్కిస్తుంది.',
  complexity: { best: 'O(A * k)', average: 'O(A * k)', worst: 'O(A * k)', space: 'O(A)' },
  defaultInput: { array: [1, 3, 4], target: 6 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 8 }),
  code: code3(
    `dp[0] = 0; dp[1..A] = inf\nfor a = 1 to A:\n  for c in coins:\n    if a >= c: dp[a] = min(dp[a], 1 + dp[a - c])`,
    `dp = [0] + [float('inf')] * amount\nfor a in range(1, amount + 1):\n    for c in coins:\n        if a >= c: dp[a] = min(dp[a], 1 + dp[a - c])`,
    `const dp = Array(amount + 1).fill(Infinity); dp[0] = 0;\nfor (let a = 1; a <= amount; a++)\n  for (const c of coins) if (a >= c) dp[a] = Math.min(dp[a], 1 + dp[a - c]);`
  ),
  learning: learn(
    'Unlike Greedy, Coin Change DP finds the exact minimum number of coins for ANY coin denomination set.',
    'Bottom-up 1D DP for minimum coin count.',
    ['Set dp[0] = 0.', 'For each amount a, try every coin c <= a and take min(1 + dp[a - c]).'],
    ['Making change', 'Minimum steps problems'],
    ['when-greedy-fails', 'dp-knapsack']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const coins = [...input.array].filter((c) => c > 0);
    const amount = Math.max(1, Math.min(15, Math.floor(input.target ?? 6)));
    const dp = new Array(amount + 1).fill(99);
    dp[0] = 0;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...dp],
      codeLines: L(1),
      variables: { coins: `[${coins.join(',')}]`, amount },
      explanation: `Initialized dp[0]=0, dp[1..${amount}]=99 (∞).`,
    });

    for (let a = 1; a <= amount; a++) {
      for (const c of coins) {
        if (a >= c && dp[a - c] + 1 < dp[a]) {
          dp[a] = dp[a - c] + 1;
          builder.addStep({
            operation: 'update',
            visualMode: 'cells',
            array: [...dp],
            modifiedIndices: [a],
            comparedIndices: [a - c],
            codeLines: L(4),
            variables: { amount: a, coin: c, minCoins: dp[a] },
            explanation: `Using coin ${c}: dp[${a}] = 1 + dp[${a - c}] = ${dp[a]}.`,
            incrementCompare: true,
            incrementWrite: true,
          });
        }
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...dp],
      foundIndex: amount,
      sortedIndices: dp.map((_, i) => i),
      codeLines: L(4),
      variables: { minCoinsForTarget: dp[amount] },
      explanation: `Coin Change complete! Minimum coins for ${amount} = ${dp[amount]}.`,
    });
    return builder.build(dp);
  },
};

export const dpLisTopic: AlgorithmDefinition = {
  id: 'dp-lis',
  name: 'Longest Increasing Subsequence',
  category: 'dynamic-programming',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Computes LIS length ending at each index i via dp[i] = max(dp[j] + 1) for j < i and arr[j] < arr[i].',
  shortDescriptionTe: 'ప్రతి సూచిక వద్ద ముగిసే పొడవైన పెరుగుతున్న ఉప-క్రమం (LIS) పొడవును లెక్కిస్తుంది.',
  complexity: { best: 'O(n log n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(n)' },
  defaultInput: { array: [10, 9, 2, 5, 3, 7, 101, 18] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 12 }),
  code: code3(
    `dp[0..n-1] = 1\nfor i = 1 to n - 1:\n  for j = 0 to i - 1:\n    if arr[j] < arr[i]: dp[i] = max(dp[i], dp[j] + 1)`,
    `dp = [1] * len(arr)\nfor i in range(1, len(arr)):\n    for j in range(i):\n        if arr[j] < arr[i]: dp[i] = max(dp[i], dp[j] + 1)`,
    `const dp = Array(arr.length).fill(1);\nfor (let i = 1; i < arr.length; i++)\n  for (let j = 0; j < i; j++)\n    if (arr[j] < arr[i]) dp[i] = Math.max(dp[i], dp[j] + 1);`
  ),
  learning: learn(
    'LIS finds the longest strictly increasing subsequence (not necessarily contiguous).',
    'O(n²) DP tracking longest increasing chain ending at each index.',
    ['Initialize dp[i] = 1.', 'Extend any earlier j < i where arr[j] < arr[i].'],
    ['Version diffing', 'Patience sorting'],
    ['dp-sequences', 'dp-tabulation']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const dp = new Array(arr.length).fill(1);
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...dp],
      codeLines: L(1),
      variables: { maxLIS: 1 },
      explanation: `Initialized dp[0..${arr.length - 1}] = 1.`,
    });

    for (let i = 1; i < arr.length && builder.canContinue(); i++) {
      for (let j = 0; j < i; j++) {
        if (arr[j] < arr[i] && dp[j] + 1 > dp[i]) {
          dp[i] = dp[j] + 1;
          builder.addStep({
            operation: 'update',
            visualMode: 'cells',
            array: arr,
            secondaryArray: [...dp],
            activeIndices: [i],
            comparedIndices: [j],
            codeLines: L(4),
            variables: { i, j, 'dp[i]': dp[i] },
            explanation: `arr[${j}] (${arr[j]}) < arr[${i}] (${arr[i]}) -> dp[${i}] = ${dp[i]}.`,
            incrementCompare: true,
            incrementWrite: true,
          });
        }
      }
    }

    const best = Math.max(...dp);
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...dp],
      sortedIndices: dp.map((v, i) => (v === best ? i : -1)).filter((i) => i !== -1),
      codeLines: L(4),
      variables: { lisLength: best },
      explanation: `Longest Increasing Subsequence length = ${best}.`,
    });
    return builder.build([best]);
  },
};

export const dpSequencesTopic: AlgorithmDefinition = {
  id: 'dp-sequences',
  name: 'Sequences (LCS)',
  category: 'dynamic-programming',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresText: true,
  requiresPattern: true,
  shortDescription: 'Finds Longest Common Subsequence length between two strings using a 2D DP table.',
  shortDescriptionTe: '2D DP టేబుల్‌తో రెండు స్ట్రింగ్‌ల మధ్య Longest Common Subsequence పొడవును కనుగొంటుంది.',
  complexity: { best: 'O(m * n)', average: 'O(m * n)', worst: 'O(m * n)', space: 'O(m * n)' },
  defaultInput: { array: [], text: 'ABCDE', pattern: 'ACE' },
  validateInput: (i) => (!i.text || !i.pattern ? { valid: false, error: 'Provide both strings.' } : { valid: true }),
  code: code3(
    `if s1[i-1] == s2[j-1]: dp[i][j] = 1 + dp[i-1][j-1]\nelse: dp[i][j] = max(dp[i-1][j], dp[i][j-1])`,
    `# 2D DP recurrence for Longest Common Subsequence`,
    `// Match -> diagonal + 1; Mismatch -> max(top, left)`
  ),
  learning: learn(
    'LCS compares two sequences character by character in an (m+1)×(n+1) DP matrix.',
    '2D sequence alignment DP.',
    ['Match: 1 + dp[i-1][j-1].', 'Mismatch: max(dp[i-1][j], dp[i][j-1]).'],
    ['git diff', 'DNA sequence alignment'],
    ['dp-edit-distance', 'dp-lis']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const s1 = (input.text ?? 'ABCDE').slice(0, 6);
    const s2 = (input.pattern ?? 'ACE').slice(0, 6);
    const dp = Array.from({ length: s1.length + 1 }, () => new Array(s2.length + 1).fill(0));
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      codeLines: L(1),
      variables: { s1, s2 },
      explanation: `Computing LCS of "${s1}" and "${s2}".`,
    });

    for (let i = 1; i <= s1.length; i++) {
      for (let j = 1; j <= s2.length; j++) {
        dp[i][j] =
          s1[i - 1] === s2[j - 1]
            ? 1 + dp[i - 1][j - 1]
            : Math.max(dp[i - 1][j], dp[i][j - 1]);
        builder.addStep({
          operation: 'update',
          visualMode: 'matrix',
          array: dp.flat(),
          matrix: dp,
          activeCell: [i, j],
          codeLines: L(s1[i - 1] === s2[j - 1] ? 1 : 2),
          variables: { c1: s1[i - 1], c2: s2[j - 1], lcs: dp[i][j] },
          explanation: s1[i - 1] === s2[j - 1] ? `'${s1[i - 1]}' == '${s2[j - 1]}' -> dp[${i}][${j}] = ${dp[i][j]}.` : `Mismatch -> dp[${i}][${j}] = ${dp[i][j]}.`,
          incrementCompare: true,
        });
      }
    }

    const ans = dp[s1.length][s2.length];
    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      activeCell: [s1.length, s2.length],
      foundIndex: (s1.length + 1) * (s2.length + 1) - 1,
      codeLines: L(2),
      variables: { lcsLength: ans },
      explanation: `LCS("${s1}", "${s2}") length = ${ans}.`,
    });
    return builder.build([ans]);
  },
};

export const dpEditDistanceTopic: AlgorithmDefinition = {
  id: 'dp-edit-distance',
  name: 'Edit Distance (Levenshtein)',
  category: 'dynamic-programming',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  requiresText: true,
  requiresPattern: true,
  shortDescription: 'Minimum insertions, deletions, and replacements to transform string A into string B.',
  shortDescriptionTe: 'స్ట్రింగ్ A ను B గా మార్చడానికి అవసరమైన కనీస మార్పులను (insert, delete, replace) లెక్కిస్తుంది.',
  complexity: { best: 'O(m * n)', average: 'O(m * n)', worst: 'O(m * n)', space: 'O(m * n)' },
  defaultInput: { array: [], text: 'CAT', pattern: 'CUT' },
  validateInput: (i) => (!i.text || !i.pattern ? { valid: false, error: 'Provide both strings.' } : { valid: true }),
  code: code3(
    `if s1[i-1] == s2[j-1]: dp[i][j] = dp[i-1][j-1]\nelse: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])`,
    `# Levenshtein Edit Distance DP`,
    `// 1 + min(delete, insert, replace)`
  ),
  learning: learn(
    'Edit Distance quantifies string similarity by finding the cheapest sequence of single-character edits.',
    'O(mn) DP computing Levenshtein distance.',
    ['Initialize row 0 and col 0 with prefix lengths.', 'Transition via match or 1 + min(insert, delete, replace).'],
    ['Spell correction', 'Fuzzy search', 'Bioinformatics'],
    ['dp-sequences']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const s1 = (input.text ?? 'CAT').slice(0, 5);
    const s2 = (input.pattern ?? 'CUT').slice(0, 5);
    const dp = Array.from({ length: s1.length + 1 }, (_, i) =>
      Array.from({ length: s2.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
    );
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      codeLines: L(1),
      variables: { from: s1, to: s2 },
      explanation: `Computing Edit Distance from "${s1}" to "${s2}".`,
    });

    for (let i = 1; i <= s1.length; i++) {
      for (let j = 1; j <= s2.length; j++) {
        dp[i][j] =
          s1[i - 1] === s2[j - 1]
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        builder.addStep({
          operation: 'update',
          visualMode: 'matrix',
          array: dp.flat(),
          matrix: dp,
          activeCell: [i, j],
          codeLines: L(s1[i - 1] === s2[j - 1] ? 1 : 2),
          variables: { c1: s1[i - 1], c2: s2[j - 1], dist: dp[i][j] },
          explanation: `dp[${i}][${j}] = ${dp[i][j]}.`,
          incrementWrite: true,
        });
      }
    }

    const ans = dp[s1.length][s2.length];
    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: dp.flat(),
      matrix: dp,
      activeCell: [s1.length, s2.length],
      foundIndex: (s1.length + 1) * (s2.length + 1) - 1,
      codeLines: L(2),
      variables: { editDistance: ans },
      explanation: `Edit Distance("${s1}", "${s2}") = ${ans}.`,
    });
    return builder.build([ans]);
  },
};

export const DP_ALGORITHMS: AlgorithmDefinition[] = [
  dpMemoizationTopic,
  dpTabulationTopic,
  dpGridPathsTopic,
  dpKnapsackTopic,
  dpCoinChangeTopic,
  dpLisTopic,
  dpSequencesTopic,
  dpEditDistanceTopic,
];
