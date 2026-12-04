import { DEFAULT_MAX_STEPS, StepBuilder } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, code3, learn } from './helpers';

const toBits8 = (n: number) =>
  Array.from({ length: 8 }, (_, idx) => ((n >> (7 - idx)) & 1));

export const bitsAndMasksTopic: AlgorithmDefinition = {
  id: 'bits-and-masks',
  name: 'Bits & Masks',
  category: 'bit-manipulation',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Value (0..255)',
  shortDescription: 'Visualizes 8-bit binary representation and O(1) bitmask operations (check, set, toggle bit k).',
  shortDescriptionTe: '8-బిట్ బైనరీ ప్రాతినిధ్యం మరియు O(1) బిట్‌మాస్క్ ఆపరేషన్లను (check, set, toggle) చూపుతుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  defaultInput: { array: [42], target: 42 },
  code: code3(
    `isSet = (x >> k) & 1\nx = x | (1 << k)    // set bit k\nx = x ^ (1 << k)    // toggle bit k`,
    `is_set = (x >> k) & 1\nx |= (1 << k)\nx ^= (1 << k)`,
    `const isSet = (x >> k) & 1;\nx |= (1 << k);\nx ^= (1 << k);`
  ),
  learning: learn(
    'Bitmasks pack boolean flags into a single integer and manipulate individual bits in 1 CPU cycle.',
    'O(1) bitwise masking using shifts (`<<`, `>>`), AND (`&`), OR (`|`), and XOR (`^`).',
    ['Convert integer to 8-bit binary.', 'Set bit 0 with `x | 1`.', 'Toggle bit 2 with `x ^ (1 << 2)`.'],
    ['Permissions (chmod)', 'Subset DP bitmasks', 'Hardware registers'],
    ['bit-tricks', 'bitsets']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    let x = Math.max(0, Math.min(255, Math.floor(input.target ?? 42)));
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: toBits8(x),
      codeLines: L(1),
      variables: { decimal: x, binary: x.toString(2).padStart(8, '0') },
      explanation: `8-bit representation of ${x} = ${x.toString(2).padStart(8, '0')}.`,
    });

    x = x | (1 << 0);
    builder.addStep({
      operation: 'update',
      visualMode: 'cells',
      array: toBits8(x),
      modifiedIndices: [7],
      pointers: { 7: ['set b0'] },
      codeLines: L(2),
      variables: { decimal: x, op: 'x | (1 << 0)' },
      explanation: `Set bit 0: x |= (1 << 0) -> ${x} (${x.toString(2).padStart(8, '0')}).`,
      incrementWrite: true,
    });

    x = x ^ (1 << 2);
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: toBits8(x),
      modifiedIndices: [5],
      sortedIndices: [5, 7],
      pointers: { 5: ['toggle b2'] },
      codeLines: L(3),
      variables: { finalDecimal: x, binary: x.toString(2).padStart(8, '0') },
      explanation: `Toggled bit 2: x ^= (1 << 2) -> ${x} (${x.toString(2).padStart(8, '0')}).`,
    });
    return builder.build([x]);
  },
};

export const bitTricksTopic: AlgorithmDefinition = {
  id: 'bit-tricks',
  name: 'Bit Tricks (Kernighan Popcount)',
  category: 'bit-manipulation',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Number n (1..255)',
  shortDescription: 'Clears the lowest set bit with `n & (n - 1)` in each step to count 1-bits in O(popcount).',
  shortDescriptionTe: 'ప్రతి దశలో `n & (n - 1)` తో అతి తక్కువ 1-బిట్‌ను క్లియర్ చేస్తూ సెట్ బిట్‌లను లెక్కిస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(set bits)', worst: 'O(log n)', space: 'O(1)' },
  defaultInput: { array: [45], target: 45 },
  code: code3(
    `count = 0\nwhile n > 0:\n  n = n & (n - 1)  // clears lowest set bit\n  count++`,
    `count = 0\nwhile n:\n    n &= n - 1\n    count += 1`,
    `let count = 0;\nwhile (n > 0) { n &= n - 1; count++; }`
  ),
  learning: learn(
    'Brian Kernighan’s trick `n & (n - 1)` clears only the rightmost 1-bit, looping exactly as many times as there are 1-bits.',
    'O(set bits) popcount and O(1) power-of-two test (`(n & (n-1)) == 0`).',
    ['While n > 0, compute n &= (n - 1).', 'Increment set-bit counter.'],
    ['Popcount', 'Power of 2 check', 'Fenwick Tree `i & -i`'],
    ['bits-and-masks', 'bitsets']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    let n = Math.max(1, Math.min(255, Math.floor(input.target ?? 45)));
    const builder = new StepBuilder(maxSteps);
    let count = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: toBits8(n),
      codeLines: L(1),
      variables: { n, binary: n.toString(2).padStart(8, '0'), setBits: 0 },
      explanation: `Counting set bits in ${n} (${n.toString(2).padStart(8, '0')}).`,
    });

    while (n > 0 && builder.canContinue()) {
      n = n & (n - 1);
      count++;
      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: toBits8(n),
        codeLines: L(3),
        variables: { n, binary: n.toString(2).padStart(8, '0'), setBits: count },
        explanation: `n &= (n - 1) -> n = ${n} (${n.toString(2).padStart(8, '0')}), count = ${count}.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: toBits8(0),
      sortedIndices: [0, 1, 2, 3, 4, 5, 6, 7],
      codeLines: L(4),
      variables: { totalSetBits: count },
      explanation: `Brian Kernighan’s algorithm complete: ${count} set bit(s)!`,
    });
    return builder.build([count]);
  },
};

export const bitsetsTopic: AlgorithmDefinition = {
  id: 'bitsets',
  name: 'Bitsets (Set Operations)',
  category: 'bit-manipulation',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Performs O(1) word-level Set Union (A | B) and Intersection (A & B) using 8-bit bitsets.',
  shortDescriptionTe: '8-బిట్ బిట్‌సెట్‌లతో O(1) లో సెట్ యూనియన్ (A | B) మరియు ఇంటర్‌సెక్షన్ (A & B) నిర్వహిస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' },
  defaultInput: { array: [1, 3, 5] },
  code: code3(
    `union = A | B\nintersection = A & B\ndifference = A & ~B`,
    `union_mask = A | B\ninter_mask = A & B`,
    `const unionMask = A | B;\nconst interMask = A & B;`
  ),
  learning: learn(
    'A Bitset represents a subset of {0..7} as an 8-bit integer, making Union and Intersection a single bitwise instruction.',
    'Compact bit-packed set operations.',
    ['Encode Set A and Set B as 8-bit masks.', 'Compute Union (A | B) and Intersection (A & B).'],
    ['DP over subsets', 'Sieve optimization', 'Database bitmap indexes'],
    ['bits-and-masks', 'sets-maps']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const A = 0b00101010; // {1,3,5}
    const B = 0b00011100; // {2,3,4}
    const union = A | B;
    const inter = A & B;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: toBits8(A),
      secondaryArray: toBits8(B),
      codeLines: L(1),
      variables: { A: A.toString(2).padStart(8, '0'), B: B.toString(2).padStart(8, '0') },
      explanation: 'Encoded Set A and Set B as 8-bit bitsets.',
    });

    builder.addStep({
      operation: 'merge',
      visualMode: 'cells',
      array: toBits8(union),
      codeLines: L(1),
      variables: { 'A | B (Union)': union.toString(2).padStart(8, '0') },
      explanation: `Set Union (A | B) = ${union.toString(2).padStart(8, '0')}.`,
      incrementWrite: true,
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: toBits8(inter),
      sortedIndices: toBits8(inter).map((b, i) => (b === 1 ? i : -1)).filter((i) => i !== -1),
      codeLines: L(2),
      variables: { 'A & B (Intersection)': inter.toString(2).padStart(8, '0') },
      explanation: `Set Intersection (A & B) = ${inter.toString(2).padStart(8, '0')}.`,
    });
    return builder.build([inter]);
  },
};

export const pVsNpTopic: AlgorithmDefinition = {
  id: 'p-vs-np',
  name: 'P vs NP (Verification vs Search)',
  category: 'hard-problems',
  difficulty: 'Advanced',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Input Size n (4..16)',
  shortDescription: 'Compares polynomial P-time verification O(n²) against exponential NP brute-force search O(2^n).',
  shortDescriptionTe: 'బహుపది P-సమయం O(n²) ధృవీకరణను ఘాతాంక NP శోధన O(2^n) తో పోలుస్తుంది.',
  complexity: { best: 'O(n²)', average: 'O(2^n)', worst: 'O(2^n)', space: 'O(n)' },
  defaultInput: { array: [10], target: 10 },
  code: code3(
    `// P (Verify Subset Sum): O(n) -> check sum(candidate) == target\n// NP-Complete (Find Subset): O(2^n) -> try all subsets\n// Open question: Does P == NP?`,
    `# Verifying a certificate is polynomial; finding it may be exponential`,
    `// P: polynomial-time solvable; NP: polynomial-time verifiable`
  ),
  learning: learn(
    'Problems in P are solvable in polynomial time. Problems in NP have solutions verifiable in polynomial time—whether P = NP is the deepest open problem in CS.',
    'Complexity classes P, NP, and NP-Complete.',
    ['Compare O(1), O(n), O(n²) polynomial growth against O(2^n) exponential blowup for input size n.'],
    ['3-SAT', 'Traveling Salesperson (TSP)', 'Cryptography & RSA'],
    ['big-o-notation', 'subsets-backtracking']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const n = Math.max(4, Math.min(16, Math.floor(input.target ?? 10)));
    const o1 = 1;
    const on = n;
    const on2 = n * n;
    const o2n = Math.pow(2, n);
    const labels = ['O(1)', 'O(n)', 'Verify O(n²)', 'Search O(2^n)'];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'complexity',
      array: [o1, on, on2, 0],
      labels,
      activeIndices: [2],
      codeLines: L(1),
      variables: { n, verifySteps: on2 },
      explanation: `For n = ${n}, polynomial verification (P) takes ${on2} steps.`,
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'complexity',
      array: [o1, on, on2, o2n],
      labels,
      activeIndices: [3],
      sortedIndices: [0, 1, 2],
      codeLines: L(2),
      variables: { n, verifySteps: on2, bruteForceSteps: o2n },
      explanation: `For n = ${n}, brute-force NP search takes 2^${n} = ${o2n} steps vs ${on2} to verify!`,
    });
    return builder.build([o1, on, on2, o2n]);
  },
};

export const BIT_AND_HARD_ALGORITHMS: AlgorithmDefinition[] = [
  bitsAndMasksTopic,
  bitTricksTopic,
  bitsetsTopic,
  pVsNpTopic,
];

