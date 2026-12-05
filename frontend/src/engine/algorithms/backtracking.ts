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
  name: 'N-Queens',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Place queens row by row and back up when one is attacked.',
  shortDescriptionTe: 'ఏ రెండు రాణులు ఒకే వరుస, నిలువు వరుస లేదా కర్ణంలో ఉండకుండా N×N బోర్డుపై ఉంచుతుంది.',
  complexity: { best: 'O(N!)', average: 'O(N!)', worst: 'O(N!)', space: 'O(N)' },
  defaultInput: { array: [4] },
  code: code3(
    `procedure solve(row):\n  if row == N: return true\n  for col = 0 to N - 1:\n    if isSafe(row, col):\n      board[row][col] = 1\n      if solve(row + 1): return true\n      board[row][col] = 0 // backtrack`,
    `def solve(row, n, board, cols, d1, d2):\n    if row == n: return True\n    for col in range(n):\n        if col not in cols and (row - col) not in d1 and (row + col) not in d2:\n            board[row][col] = 1; cols.add(col); d1.add(row - col); d2.add(row + col)\n            if solve(row + 1, n, board, cols, d1, d2): return True\n            board[row][col] = 0; cols.remove(col); d1.remove(row - col); d2.remove(row + col)\n    return False`,
    `function solve(row, n, board, cols, d1, d2) {\n  if (row === n) return true;\n  for (let col = 0; col < n; col++) {\n    if (!cols.has(col) && !d1.has(row - col) && !d2.has(row + col)) {\n      board[row][col] = 1; cols.add(col); d1.add(row - col); d2.add(row + col);\n      if (solve(row + 1, n, board, cols, d1, d2)) return true;\n      board[row][col] = 0; cols.delete(col); d1.delete(row - col); d2.delete(row + col);\n    }\n  }\n  return false;\n}`
  ),
  learning: learn(
    'N-Queens places one queen per row, pruning invalid columns/diagonals immediately and backtracking on dead ends.',
    'Constraint-satisfaction backtracking on an N×N grid.',
    ['Try each column in current row.', 'If safe, place queen (1) and recurse to row + 1.', 'If stuck, reset cell to 0 (backtrack).'],
    ['Constraint satisfaction', 'Scheduling & resource allocation'],
    ['sudoku-solver', 'maze-solver', 'tower-of-hanoi']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const N = 4;
    const board = Array.from({ length: N }, () => new Array(N).fill(0));
    const cols = new Set<number>();
    const diag1 = new Set<number>();
    const diag2 = new Set<number>();
    const builder = new StepBuilder(maxSteps);
    let tries = 0;
    let backtracks = 0;
    let placed = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: board.flat(),
      matrix: board.map((row) => [...row]),
      codeLines: L(1),
      variables: { N, row: 0, col: 0, placed: 0, tries: 0, backtracks: 0, conflict: '' },
      explanation: 'Initialized empty 4×4 chessboard for N-Queens.',
    });

    function findConflict(r: number, c: number): { reason: string; conflictCell: [number, number] | null } {
      for (let pr = 0; pr < r; pr++) {
        for (let pc = 0; pc < N; pc++) {
          if (board[pr][pc] === 1) {
            if (pc === c) return { reason: 'same column', conflictCell: [pr, pc] };
            if (pr - pc === r - c || pr + pc === r + c) {
              return { reason: 'same diagonal', conflictCell: [pr, pc] };
            }
          }
        }
      }
      return { reason: '', conflictCell: null };
    }

    function solve(r: number): boolean {
      if (r === N) return true;
      for (let c = 0; c < N; c++) {
        tries++;
        if (!cols.has(c) && !diag1.has(r - c) && !diag2.has(r + c)) {
          board[r][c] = 1;
          cols.add(c);
          diag1.add(r - c);
          diag2.add(r + c);
          placed++;
          builder.addStep({
            operation: 'insert',
            visualMode: 'matrix',
            array: board.flat(),
            matrix: board.map((row) => [...row]),
            activeCell: [r, c],
            codeLines: L(5),
            variables: { row: r, col: c, N, placed, tries, backtracks, action: 'place', conflict: '' },
            explanation: `Placed Queen at row ${r + 1}, column ${c + 1}.`,
            incrementWrite: true,
          });
          if (solve(r + 1)) return true;
          board[r][c] = 0;
          cols.delete(c);
          diag1.delete(r - c);
          diag2.delete(r + c);
          placed--;
          backtracks++;
          builder.addStep({
            operation: 'delete',
            visualMode: 'matrix',
            array: board.flat(),
            matrix: board.map((row) => [...row]),
            activeCell: [r, c],
            codeLines: L(7),
            variables: { row: r, col: c, N, placed, tries, backtracks, action: 'backtrack', conflict: 'dead end' },
            explanation: `Backtracked: removed Queen from row ${r + 1}, column ${c + 1}.`,
            incrementWrite: true,
          });
        } else {
          const { reason, conflictCell } = findConflict(r, c);
          builder.addStep({
            operation: 'compare',
            visualMode: 'matrix',
            array: board.flat(),
            matrix: board.map((row) => [...row]),
            activeCell: [r, c],
            codeLines: L(4),
            variables: {
              row: r,
              col: c,
              N,
              placed,
              tries,
              backtracks,
              action: 'attacked',
              conflict: reason,
              conflictRow: conflictCell ? conflictCell[0] : -1,
              conflictCol: conflictCell ? conflictCell[1] : -1,
            },
            explanation: `Row ${r + 1}, column ${c + 1}: attacked (${reason}).`,
            incrementCompare: true,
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
      matrix: board.map((row) => [...row]),
      codeLines: L(2),
      variables: { N, placed, tries, backtracks, solved: true, conflict: '' },
      explanation: `4-Queens solved in ${tries} tries and ${backtracks} backtracks!`,
    });
    return builder.build(board.flat());
  },
};

export const sudokuSolverTopic: AlgorithmDefinition = {
  id: 'sudoku-solver',
  name: 'Sudoku Solver',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Try a digit, move on, and undo it when the grid gets stuck.',
  shortDescriptionTe: 'ఒక అంకెను ప్రయత్నించి, ముందుకు వెళ్లి, గ్రిడ్ ఆగిపోయినప్పుడు వెనక్కి తీసుకుంటుంది.',
  complexity: { best: 'O(1)', average: 'O(9^B)', worst: 'O(9^B)', space: 'O(1)' },
  defaultInput: { array: [9] },
  code: code3(
    `procedure solveSudoku(board):\n  cell = findEmpty(board)\n  if not cell: return true\n  for d = 1 to 9:\n    if isValid(board, cell, d):\n      board[r][c] = d\n      if solveSudoku(board): return true\n      board[r][c] = 0 // undo`,
    `def solve_sudoku(board):\n    for r in range(9):\n        for c in range(9):\n            if board[r][c] == 0:\n                for d in range(1, 10):\n                    if is_valid(board, r, c, d):\n                        board[r][c] = d\n                        if solve_sudoku(board): return True\n                        board[r][c] = 0\n                return False\n    return True`,
    `function solveSudoku(board) {\n  for (let r = 0; r < 9; r++) {\n    for (let c = 0; c < 9; c++) {\n      if (board[r][c] === 0) {\n        for (let d = 1; d <= 9; d++) {\n          if (isValid(board, r, c, d)) {\n            board[r][c] = d;\n            if (solveSudoku(board)) return true;\n            board[r][c] = 0;\n          }\n        }\n        return false;\n      }\n    }\n  }\n  return true;\n}`
  ),
  learning: learn(
    'Sudoku Solver fills empty cells one by one with digits 1–9 that satisfy row, column, and 3×3 box constraints, undoing choices on dead ends.',
    'Backtracking search over empty cells B in a 9×9 Sudoku grid.',
    ['Find the next empty cell (0).', 'Try digits 1..9 that do not conflict with row, col, or 3×3 box.', 'Recurse; if stuck, reset to 0 and try the next digit.'],
    ['Constraint satisfaction', 'Puzzle solvers', 'SAT-style search'],
    ['n-queens', 'maze-solver']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const initial = [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ];
    // Carve 14 strategic blanks so backtracking demonstrates placements & undos within step limit
    const blanks: [number, number][] = [
      [0, 2], [0, 5], [1, 1], [1, 7],
      [2, 3], [3, 0], [3, 6], [4, 4],
      [5, 2], [5, 8], [6, 1], [7, 4],
      [8, 0], [8, 6],
    ];
    const board = initial.map((row) => [...row]);
    for (const [r, c] of blanks) {
      board[r][c] = 0;
    }

    const builder = new StepBuilder(maxSteps);
    let tries = 0;
    let backtracks = 0;
    let filled = 81 - blanks.length;

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: board.flat(),
      matrix: board.map((row) => [...row]),
      codeLines: L(1),
      variables: { filled, total: 81, tries: 0, backtracks: 0 },
      explanation: `Initialized 9×9 Sudoku with ${blanks.length} empty cells to solve.`,
    });

    function isValid(r: number, c: number, d: number): boolean {
      for (let k = 0; k < 9; k++) {
        if (board[r][k] === d || board[k][c] === d) return false;
      }
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let rr = 0; rr < 3; rr++) {
        for (let cc = 0; cc < 3; cc++) {
          if (board[br + rr][bc + cc] === d) return false;
        }
      }
      return true;
    }

    function solve(): boolean {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (board[r][c] === 0) {
            for (let d = 1; d <= 9; d++) {
              if (isValid(r, c, d)) {
                tries++;
                board[r][c] = d;
                filled++;
                builder.addStep({
                  operation: 'insert',
                  visualMode: 'matrix',
                  array: board.flat(),
                  matrix: board.map((row) => [...row]),
                  activeCell: [r, c],
                  codeLines: L(6),
                  variables: { r, c, digit: d, filled, tries, backtracks, action: 'place' },
                  explanation: `Placed ${d} at (${r + 1}, ${c + 1}).`,
                  incrementWrite: true,
                });
                if (solve()) return true;
                board[r][c] = 0;
                filled--;
                backtracks++;
                builder.addStep({
                  operation: 'delete',
                  visualMode: 'matrix',
                  array: board.flat(),
                  matrix: board.map((row) => [...row]),
                  activeCell: [r, c],
                  codeLines: L(8),
                  variables: { r, c, digit: d, filled, tries, backtracks, action: 'undo' },
                  explanation: `Stuck! Undid ${d} at (${r + 1}, ${c + 1}) and backtracked.`,
                  incrementWrite: true,
                });
              }
            }
            return false;
          }
        }
      }
      return true;
    }

    solve();

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: board.flat(),
      matrix: board.map((row) => [...row]),
      codeLines: L(3),
      variables: { filled: 81, tries, backtracks, solved: true },
      explanation: `Sudoku solved! 81/81 cells filled in ${tries} tries and ${backtracks} backtracks.`,
    });
    return builder.build(board.flat());
  },
};

export const mazeSolverTopic: AlgorithmDefinition = {
  id: 'maze-solver',
  name: 'Rat in a Maze',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Try every turn and back out of dead ends.',
  shortDescriptionTe: 'ప్రతి మలుపును ప్రయత్నించి, డెడ్ ఎండ్‌ల నుండి వెనక్కి వస్తుంది.',
  complexity: { best: 'O(R × C)', average: 'O(R × C)', worst: 'O(R × C)', space: 'O(R × C)' },
  defaultInput: { array: [6] },
  code: code3(
    `if (r, c) == goal: return true\nif blocked or visited: return false\npath[r][c] = 1\nif solve(r+1,c) or solve(r,c+1) or solve(r-1,c) or solve(r,c-1): return true\npath[r][c] = 0; return false`,
    `def solve_maze(grid, r, c):\n    if r == len(grid) - 1 and c == len(grid[0]) - 1: return True\n    if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]) or grid[r][c] != 0:\n        return False\n    grid[r][c] = 1\n    if solve_maze(grid, r + 1, c) or solve_maze(grid, r, c + 1) or solve_maze(grid, r - 1, c) or solve_maze(grid, r, c - 1):\n        return True\n    grid[r][c] = 0\n    return False`,
    `function solveMaze(grid, r, c) {\n  if (r === grid.length - 1 && c === grid[0].length - 1) return true;\n  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] !== 0) return false;\n  grid[r][c] = 1;\n  if (solveMaze(grid, r + 1, c) || solveMaze(grid, r, c + 1) || solveMaze(grid, r - 1, c) || solveMaze(grid, r, c - 1)) return true;\n  grid[r][c] = 0;\n  return false;\n}`
  ),
  learning: learn(
    'Rat in a Maze explores 4 directions (Down, Right, Up, Left), marking visited cells and unmarking dead ends when backtracking.',
    'Grid DFS backtracking from start to destination.',
    ['Start at (0, 0).', 'Avoid walls (-1) and visited cells (1).', 'Mark path to goal and back out of dead ends.'],
    ['Robot pathfinding', 'Puzzle solvers'],
    ['n-queens', 'sudoku-solver', 'tower-of-hanoi']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const grid = [
      [0, 0, -1, -1, -1, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, -1, -1, 0, 0],
      [0, 0, -1, 0, -1, -1],
      [-1, 0, 0, -1, -1, -1],
      [0, -1, 0, 0, 0, 0],
    ];
    const N = 6;
    const builder = new StepBuilder(maxSteps);
    let moves = 0;
    let backtracks = 0;
    const pathTrail: string[] = [];

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: grid.flat(),
      matrix: grid.map((row) => [...row]),
      activeCell: [0, 0],
      codeLines: L(1),
      variables: { ratRow: 0, ratCol: 0, moves: 0, backtracks: 0, pathLength: 0, trail: '', action: 'start' },
      explanation: 'Starting Rat in a Maze from (0,0) to (5,5).',
    });

    function dfs(r: number, c: number): boolean {
      if (r < 0 || c < 0 || r >= N || c >= N || grid[r][c] !== 0) return false;
      grid[r][c] = 1;
      moves++;
      pathTrail.push(`${r},${c}`);
      builder.addStep({
        operation: 'visit',
        visualMode: 'matrix',
        array: grid.flat(),
        matrix: grid.map((row) => [...row]),
        activeCell: [r, c],
        codeLines: L(3),
        variables: {
          ratRow: r,
          ratCol: c,
          moves,
          backtracks,
          pathLength: pathTrail.length,
          trail: pathTrail.join('|'),
          action: 'move',
        },
        explanation: `Moved to (${r}, ${c}).`,
        incrementWrite: true,
      });
      if (r === N - 1 && c === N - 1) return true;
      if (dfs(r + 1, c) || dfs(r, c + 1) || dfs(r - 1, c) || dfs(r, c - 1)) return true;
      grid[r][c] = -2; // taken back
      pathTrail.pop();
      backtracks++;
      builder.addStep({
        operation: 'delete',
        visualMode: 'matrix',
        array: grid.flat(),
        matrix: grid.map((row) => [...row]),
        activeCell: [r, c],
        codeLines: L(5),
        variables: {
          ratRow: r,
          ratCol: c,
          moves,
          backtracks,
          pathLength: pathTrail.length,
          trail: pathTrail.join('|'),
          action: 'backtrack',
        },
        explanation: `Dead end at (${r}, ${c}) -> backing out.`,
      });
      return false;
    }
    dfs(0, 0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: grid.flat(),
      matrix: grid.map((row) => [...row]),
      activeCell: [N - 1, N - 1],
      foundIndex: N * N - 1,
      codeLines: L(1),
      variables: {
        ratRow: N - 1,
        ratCol: N - 1,
        moves,
        backtracks,
        pathLength: pathTrail.length,
        trail: pathTrail.join('|'),
        action: 'solved',
      },
      explanation: `Reached the cheese! ${pathTrail.length - 1}-step route with ${backtracks} backtrack(s).`,
    });
    return builder.build(grid.flat());
  },
};

export const towerOfHanoiTopic: AlgorithmDefinition = {
  id: 'tower-of-hanoi',
  name: 'Tower of Hanoi',
  category: 'backtracking',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Disks (2–5)',
  shortDescription: 'Move the tower one disk at a time, never big on small.',
  shortDescriptionTe: 'పెద్ద డిస్క్‌ను చిన్నదానిపై పెట్టకుండా ఒకేసారి ఒక డిస్క్‌ను కదిలిస్తుంది.',
  complexity: { best: 'O(2^n)', average: 'O(2^n)', worst: 'O(2^n)', space: 'O(n)' },
  defaultInput: { array: [3], target: 3 },
  validateInput: (i) => {
    const n = i.target ?? i.array[0] ?? 3;
    if (n < 2 || n > 5) return { valid: false, error: 'Choose between 2 and 5 disks.' };
    return { valid: true };
  },
  code: code3(
    `procedure hanoi(n, from, to, aux):\n  if n == 0: return\n  hanoi(n - 1, from, aux, to)\n  move disk n from -> to\n  hanoi(n - 1, aux, to, from)`,
    `def hanoi(n, src, dst, aux):\n    if n == 0: return\n    hanoi(n - 1, src, aux, dst)\n    print(f"Move disk {n}: {src} -> {dst}")\n    hanoi(n - 1, aux, dst, src)`,
    `function hanoi(n, from, to, aux) {\n  if (n === 0) return;\n  hanoi(n - 1, from, aux, to);\n  moveDisk(n, from, to);\n  hanoi(n - 1, aux, to, from);\n}`
  ),
  learning: learn(
    'Tower of Hanoi solves moving N disks from peg A to peg C by recursively moving N-1 disks to auxiliary peg B, moving disk N to C, then moving N-1 disks from B to C.',
    'Classic recursive problem requiring 2ⁿ - 1 optimal moves.',
    ['Move top n - 1 disks from A to B.', 'Move largest disk n from A to C.', 'Move n - 1 disks from B to C.'],
    ['Recursive call stacks', 'Divide and conquer', 'Backup rotation schemes'],
    ['recursion', 'n-queens', 'maze-solver']
  ),
  execute: (input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const n = Math.max(2, Math.min(5, input.target ?? input.array[0] ?? 3));
    const pegs: Record<'A' | 'B' | 'C', number[]> = {
      A: Array.from({ length: n }, (_, i) => n - i), // bottom is n, top is 1
      B: [],
      C: [],
    };
    const totalMoves = Math.pow(2, n) - 1;
    let moveCount = 0;
    const builder = new StepBuilder(maxSteps);

    const serializePegs = () => `${pegs.A.join(',')}|${pegs.B.join(',')}|${pegs.C.join(',')}`;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...pegs.A],
      codeLines: L(1),
      variables: { n, move: 0, totalMoves, from: 'A', to: 'C', disk: 0, pegs: serializePegs() },
      explanation: `Goal: Move ${n} disks from A to C in ${totalMoves} moves.`,
    });

    function hanoi(k: number, from: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C', aux: 'A' | 'B' | 'C') {
      if (k === 0 || !builder.canContinue()) return;
      hanoi(k - 1, from, aux, to);
      const disk = pegs[from].pop()!;
      pegs[to].push(disk);
      moveCount++;
      builder.addStep({
        operation: 'swap',
        visualMode: 'cells',
        array: [...pegs.A, ...pegs.B, ...pegs.C],
        codeLines: L(4),
        variables: {
          n,
          move: moveCount,
          totalMoves,
          from,
          to,
          aux,
          disk,
          pegs: serializePegs(),
        },
        explanation: `Move ${moveCount}/${totalMoves}: Disk ${disk} from ${from} → ${to}.`,
        incrementWrite: true,
      });
      hanoi(k - 1, aux, to, from);
    }

    hanoi(n, 'A', 'C', 'B');

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...pegs.C],
      sortedIndices: pegs.C.map((_, i) => i),
      codeLines: L(2),
      variables: {
        n,
        move: moveCount,
        totalMoves,
        from: 'C',
        to: 'C',
        disk: 0,
        pegs: serializePegs(),
      },
      explanation: `Solved! All ${n} disks moved from A → C in ${moveCount} moves.`,
    });
    return builder.build(pegs.C);
  },
};

export const BACKTRACKING_ALGORITHMS: AlgorithmDefinition[] = [
  subsetsTopic,
  permutationsTopic,
  nQueensTopic,
  sudokuSolverTopic,
  mazeSolverTopic,
  towerOfHanoiTopic,
];

