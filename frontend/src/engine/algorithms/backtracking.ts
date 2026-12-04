import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, code3, learn } from './helpers';

export const subsetsTopic: AlgorithmDefinition = {
  id: 'subsets-backtracking',
  name: 'Subsets (Power Set)',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Generates all 2^n subsets by branching include/exclude at each element.',
  shortDescriptionTe: 'ప్రతి మూలకాన్ని చేర్చు/వదిలివేయు శాఖలుగా విభజిస్తూ 2^n ఉప-సెట్లను ఉత్పత్తి చేస్తుంది.',
  complexity: { best: 'O(n * 2^n)', average: 'O(n * 2^n)', worst: 'O(n * 2^n)', space: 'O(n)' },
  defaultInput: { array: [1, 2, 3] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 4 }),
  code: code3(
    `procedure backtrack(i, curr):\n  if i == n: result.append(copy(curr)); return\n  curr.push(nums[i]); backtrack(i + 1, curr)\n  curr.pop(); backtrack(i + 1, curr)`,
    `def backtrack(i, curr):\n    if i == len(nums): res.append(curr[:]); return\n    backtrack(i + 1, curr + [nums[i]])\n    backtrack(i + 1, curr)`,
    `function dfs(i, curr) {\n  if (i === nums.length) return res.push([...curr]);\n  curr.push(nums[i]); dfs(i + 1, curr);\n  curr.pop(); dfs(i + 1, curr);\n}`
  ),
  learning: learn(
    'Backtracking explores a binary choice tree (include or exclude) and undoes each choice on return.',
    'O(n * 2^n) exhaustive subset enumeration via choose/explore/unchoose.',
    ['Include nums[i] and recurse.', 'Pop nums[i] (backtrack) and recurse excluding it.'],
    ['Combinatorial search', 'Feature subset selection'],
    ['permutations-backtracking', 'n-queens']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const nums = [...input.array].slice(0, 4);
    const curr: number[] = [];
    const builder = new StepBuilder(maxSteps);
    let count = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [],
      codeLines: L(1),
      variables: { input: `[${nums.join(',')}]`, subsetsFound: 0 },
      explanation: `Generating all ${Math.pow(2, nums.length)} subsets of [${nums.join(', ')}].`,
    });

    function dfs(i: number) {
      if (!builder.canContinue()) return;
      if (i === nums.length) {
        count++;
        builder.addStep({
          operation: 'mark',
          visualMode: 'cells',
          array: [...curr],
          sortedIndices: curr.map((_, idx) => idx),
          codeLines: L(2),
          variables: { subset: `[${curr.join(',')}]`, subsetsFound: count },
          explanation: `Recorded subset #${count}: [${curr.join(', ')}].`,
        });
        return;
      }
      curr.push(nums[i]);
      builder.addStep({
        operation: 'push',
        visualMode: 'cells',
        array: [...curr],
        activeIndices: [curr.length - 1],
        codeLines: L(3),
        variables: { included: nums[i], depth: i + 1 },
        explanation: `Choose: included ${nums[i]} -> [${curr.join(', ')}].`,
        incrementWrite: true,
      });
      dfs(i + 1);
      const popped = curr.pop()!;
      builder.addStep({
        operation: 'pop',
        visualMode: 'cells',
        array: [...curr],
        codeLines: L(4),
        variables: { excluded: popped, depth: i + 1 },
        explanation: `Backtrack: popped ${popped} -> [${curr.join(', ')}].`,
      });
      dfs(i + 1);
    }
    dfs(0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: nums,
      sortedIndices: nums.map((_, idx) => idx),
      codeLines: L(2),
      variables: { totalSubsets: count },
      explanation: `Generated all ${count} subsets!`,
    });
    return builder.build([count]);
  },
};

export const permutationsTopic: AlgorithmDefinition = {
  id: 'permutations-backtracking',
  name: 'Permutations',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Generates all n! orderings by swapping each element into position i and backtracking.',
  shortDescriptionTe: 'ప్రతి మూలకాన్ని i స్థానంలోకి మార్చుతూ, వెనక్కి వస్తూ అన్ని n! క్రమాలను ఉత్పత్తి చేస్తుంది.',
  complexity: { best: 'O(n * n!)', average: 'O(n * n!)', worst: 'O(n * n!)', space: 'O(n)' },
  defaultInput: { array: [1, 2, 3] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 4 }),
  code: code3(
    `procedure permute(i):\n  if i == n: res.append(copy(arr)); return\n  for j = i to n - 1:\n    swap(arr[i], arr[j]); permute(i + 1); swap(arr[i], arr[j])`,
    `def permute(i):\n    if i == len(arr): res.append(arr[:]); return\n    for j in range(i, len(arr)):\n        arr[i], arr[j] = arr[j], arr[i]; permute(i+1); arr[i], arr[j] = arr[j], arr[i]`,
    `// In-place swap backtracking generates n! permutations`
  ),
  learning: learn(
    'In-place swap backtracking fixes index i with every candidate j >= i, recurses on i + 1, then swaps back.',
    'O(n * n!) permutation generator.',
    ['Fix element at index i by swapping with j.', 'Recurse for i + 1.', 'Undo swap to restore state.'],
    ['TSP brute-force', 'Anagram generation'],
    ['subsets-backtracking', 'n-queens']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array].slice(0, 3);
    const builder = new StepBuilder(maxSteps);
    let count = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...arr],
      codeLines: L(1),
      variables: { n: arr.length },
      explanation: `Generating all ${arr.length}! permutations of [${arr.join(', ')}].`,
    });

    function permute(i: number) {
      if (!builder.canContinue()) return;
      if (i === arr.length) {
        count++;
        builder.addStep({
          operation: 'mark',
          visualMode: 'cells',
          array: [...arr],
          sortedIndices: arr.map((_, idx) => idx),
          codeLines: L(2),
          variables: { permutation: `[${arr.join(',')}]`, count },
          explanation: `Permutation #${count}: [${arr.join(', ')}].`,
        });
        return;
      }
      for (let j = i; j < arr.length; j++) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        if (i !== j) {
          builder.addStep({
            operation: 'swap',
            visualMode: 'cells',
            array: [...arr],
            modifiedIndices: [i, j],
            codeLines: L(4),
            variables: { i, j, swapped: `${arr[i]}<->${arr[j]}` },
            explanation: `Swapped index ${i} and ${j} -> [${arr.join(', ')}].`,
            incrementSwap: true,
          });
        }
        permute(i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    permute(0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...arr],
      sortedIndices: arr.map((_, idx) => idx),
      codeLines: L(2),
      variables: { totalPermutations: count },
      explanation: `Generated all ${count} permutations!`,
    });
    return builder.build([count]);
  },
};

export const nQueensTopic: AlgorithmDefinition = {
  id: 'n-queens',
  name: 'N-Queens (4×4)',
  category: 'backtracking',
  difficulty: 'Advanced',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Places N queens on an N×N chessboard so no two queens share a row, column, or diagonal.',
  shortDescriptionTe: 'ఏ రెండు రాణులు ఒకే వరుస, నిలువు వరుస లేదా కర్ణంలో ఉండకుండా N×N బోర్డుపై ఉంచుతుంది.',
  complexity: { best: 'O(N!)', average: 'O(N!)', worst: 'O(N!)', space: 'O(N²)' },
  defaultInput: { array: [4] },
  code: code3(
    `procedure solve(row):\n  if row == N: return true\n  for col = 0 to N - 1:\n    if isSafe(row, col):\n      board[row][col] = 1\n      if solve(row + 1): return true\n      board[row][col] = 0 // backtrack`,
    `# Backtrack whenever column or diagonal is attacked`,
    `// Classic constraint-satisfaction backtracking on 4x4 board`
  ),
  learning: learn(
    'N-Queens places one queen per row, pruning invalid columns/diagonals immediately and backtracking on dead ends.',
    'Constraint-satisfaction backtracking on an N×N grid.',
    ['Try each column in current row.', 'If safe, place queen (1) and recurse to row + 1.', 'If stuck, reset cell to 0 (backtrack).'],
    ['Constraint satisfaction', 'Scheduling & resource allocation'],
    ['maze-solver', 'subsets-backtracking']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const N = 4;
    const board = Array.from({ length: N }, () => new Array(N).fill(0));
    const cols = new Set<number>();
    const diag1 = new Set<number>();
    const diag2 = new Set<number>();
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: board.flat(),
      matrix: board,
      codeLines: L(1),
      variables: { N, queensPlaced: 0 },
      explanation: 'Initialized empty 4×4 chessboard for N-Queens.',
    });

    function solve(r: number): boolean {
      if (r === N) return true;
      for (let c = 0; c < N; c++) {
        if (!cols.has(c) && !diag1.has(r - c) && !diag2.has(r + c)) {
          board[r][c] = 1;
          cols.add(c);
          diag1.add(r - c);
          diag2.add(r + c);
          builder.addStep({
            operation: 'insert',
            visualMode: 'matrix',
            array: board.flat(),
            matrix: board,
            activeCell: [r, c],
            codeLines: L(5),
            variables: { row: r, col: c, action: 'place' },
            explanation: `Placed Queen at (${r}, ${c}).`,
            incrementWrite: true,
          });
          if (solve(r + 1)) return true;
          board[r][c] = 0;
          cols.delete(c);
          diag1.delete(r - c);
          diag2.delete(r + c);
          builder.addStep({
            operation: 'delete',
            visualMode: 'matrix',
            array: board.flat(),
            matrix: board,
            activeCell: [r, c],
            codeLines: L(7),
            variables: { row: r, col: c, action: 'backtrack' },
            explanation: `Backtracked: removed Queen from (${r}, ${c}).`,
            incrementWrite: true,
          });
        }
      }
      return false;
    }
    solve(0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: board.flat(),
      matrix: board,
      codeLines: L(2),
      variables: { solved: true },
      explanation: '4-Queens solution found! No two queens attack each other.',
    });
    return builder.build(board.flat());
  },
};

export const mazeSolverTopic: AlgorithmDefinition = {
  id: 'maze-solver',
  name: 'Solving a Maze',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Finds a path from (0,0) to (3,3) in a 4×4 grid avoiding walls (-1) via DFS backtracking.',
  shortDescriptionTe: 'గోడలను (-1) తప్పిస్తూ DFS బ్యాక్‌ట్రాకింగ్ ద్వారా (0,0) నుండి (3,3) కి మార్గాన్ని కనుగొంటుంది.',
  complexity: { best: 'O(N²)', average: 'O(N²)', worst: 'O(4^(N²))', space: 'O(N²)' },
  defaultInput: { array: [0] },
  code: code3(
    `if (r, c) == goal: return true\nif blocked or visited: return false\npath[r][c] = 1\nif solve(r+1,c) or solve(r,c+1) or solve(r-1,c) or solve(r,c-1): return true\npath[r][c] = 0; return false`,
    `# Rat in a Maze DFS with backtracking`,
    `// Marks visited path (1) and clears dead-ends (0) on backtrack`
  ),
  learning: learn(
    'Maze Solving explores 4 directions (Down, Right, Up, Left), marking visited cells and unmarking dead ends when backtracking.',
    'Grid DFS backtracking from start to destination.',
    ['Start at (0, 0).', 'Avoid walls (-1) and visited cells (1).', 'Mark path to (3, 3).'],
    ['Robot pathfinding', 'Puzzle solvers'],
    ['n-queens', 'dfs']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const grid = [
      [0, -1, 0, 0],
      [0, 0, 0, -1],
      [-1, 0, -1, 0],
      [0, 0, 0, 0],
    ];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: grid.flat(),
      matrix: grid,
      activeCell: [0, 0],
      codeLines: L(1),
      variables: { start: '(0,0)', goal: '(3,3)', wall: -1 },
      explanation: 'Starting Maze Solver from (0,0) to (3,3). Walls are -1.',
    });

    function dfs(r: number, c: number): boolean {
      if (r < 0 || c < 0 || r >= 4 || c >= 4 || grid[r][c] !== 0) return false;
      grid[r][c] = 1;
      builder.addStep({
        operation: 'visit',
        visualMode: 'matrix',
        array: grid.flat(),
        matrix: grid,
        activeCell: [r, c],
        codeLines: L(3),
        variables: { r, c, status: 'step' },
        explanation: `Moved to (${r}, ${c}).`,
        incrementWrite: true,
      });
      if (r === 3 && c === 3) return true;
      if (dfs(r + 1, c) || dfs(r, c + 1) || dfs(r - 1, c) || dfs(r, c - 1)) return true;
      grid[r][c] = 0;
      builder.addStep({
        operation: 'delete',
        visualMode: 'matrix',
        array: grid.flat(),
        matrix: grid,
        activeCell: [r, c],
        codeLines: L(5),
        variables: { r, c, status: 'backtrack' },
        explanation: `Dead end at (${r}, ${c}) -> backtracking.`,
      });
      return false;
    }
    dfs(0, 0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: grid.flat(),
      matrix: grid,
      activeCell: [3, 3],
      foundIndex: 15,
      codeLines: L(1),
      variables: { reachedGoal: true },
      explanation: 'Maze solved! Path of 1s connects (0,0) to (3,3).',
    });
    return builder.build(grid.flat());
  },
};

export const BACKTRACKING_ALGORITHMS: AlgorithmDefinition[] = [
  subsetsTopic,
  permutationsTopic,
  nQueensTopic,
  mazeSolverTopic,
];

