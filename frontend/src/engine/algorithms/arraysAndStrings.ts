import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

function makeCode(pseudo: string, py: string, js: string): AlgorithmDefinition['code'] {
  return {
    pseudocode: pseudo,
    python: py,
    javascript: js,
    typescript: js,
    java: js,
    cpp: js,
    c: js,
  };
}

function makeLearning(
  intro: string,
  def: string,
  steps: string[],
  apps: string[],
  related: string[]
): AlgorithmDefinition['learning'] {
  return {
    introduction: intro,
    introductionTe: intro,
    definition: def,
    definitionTe: def,
    workingPrinciple: steps,
    workingPrincipleTe: steps,
    realWorldApplications: apps,
    prerequisites: ['Arrays & indexing'],
    advantages: ['O(1) random access and high CPU cache locality.'],
    disadvantages: ['Fixed capacity in static arrays; O(n) mid-array insertions.'],
    commonMistakes: ['Off-by-one index errors (`length` vs `length - 1`).'],
    interviewQuestions: [{ question: 'What is the time complexity of inserting at index 0 of an array?', answer: 'O(n) because all existing elements must shift right by one slot.' }],
    relatedAlgorithmIds: related,
  };
}

const L = (n: number) => ({
  pseudocode: n,
  python: n,
  javascript: n,
  typescript: n,
  java: n,
  cpp: n,
  c: n,
});

export const arraysTopic: AlgorithmDefinition = {
  id: 'arrays',
  name: 'Arrays (Static)',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Insert Value',
  shortDescription: 'Demonstrates O(1) indexed access, O(n) insertion with right-shifting, and capacity slots.',
  shortDescriptionTe: 'O(1) ఇండెక్స్ యాక్సెస్ మరియు కుడివైపుకు జరుపుతూ O(n) చొప్పించడాన్ని చూపుతుంది.',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [7, 12, 19, 25, 31], target: 15 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 12 }),
  code: makeCode(
    `// Access O(1)\nval = arr[2]\n// Insert at index 1: shift right O(n)\nfor i = len - 1 down to 1: arr[i + 1] = arr[i]\narr[1] = x`,
    `val = arr[2]\narr.insert(1, x)  # shifts elements right`,
    `const val = arr[2];\narr.splice(1, 0, x); // shifts elements right`
  ),
  learning: makeLearning(
    'An array stores elements in contiguous memory slots indexed from 0 to n - 1.',
    'A fixed-size, contiguous collection of same-type elements supporting O(1) random access.',
    ['Read arr[2] in O(1) via base + offset.', 'Shift elements from index 1..n-1 right by 1.', 'Write new value at index 1.'],
    ['Lookup tables', 'Buffers', 'Matrices'],
    ['dynamic-array', 'memory-pointers']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const x = input.target ?? 15;
    const capacity = arr.length + 2;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      capacity,
      codeLines: L(1),
      variables: { length: arr.length, capacity, insertVal: x },
      explanation: `Static array of length ${arr.length} inside capacity ${capacity} slots.`,
    });

    const readIdx = Math.min(2, arr.length - 1);
    builder.addStep({
      operation: 'visit',
      visualMode: 'cells',
      array: arr,
      capacity,
      activeIndices: [readIdx],
      pointers: { [readIdx]: ['read'] },
      codeLines: L(2),
      variables: { index: readIdx, value: arr[readIdx] },
      explanation: `O(1) random access: arr[${readIdx}] = ${arr[readIdx]}.`,
      incrementCompare: true,
    });

    const insertIdx = 1;
    const working = [...arr, 0];
    for (let i = arr.length - 1; i >= insertIdx; i--) {
      working[i + 1] = working[i];
      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: working.slice(0, arr.length + 1),
        capacity,
        modifiedIndices: [i + 1],
        pointers: { [i]: ['src'], [i + 1]: ['dst'] },
        codeLines: L(4),
        variables: { i, shifted: working[i + 1] },
        explanation: `Shifted arr[${i}] (${working[i + 1]}) right to index ${i + 1}.`,
        incrementWrite: true,
      });
    }

    working[insertIdx] = x;
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: working,
      capacity,
      foundIndex: insertIdx,
      sortedIndices: [insertIdx],
      codeLines: L(5),
      variables: { insertedAt: insertIdx, value: x, newLength: working.length },
      explanation: `Inserted ${x} at index ${insertIdx}. Array length is now ${working.length}.`,
      incrementWrite: true,
    });

    return builder.build(working);
  },
};

export const dynamicArrayTopic: AlgorithmDefinition = {
  id: 'dynamic-array',
  name: 'Dynamic Array',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Shows amortized O(1) push_back with automatic 2x capacity doubling when the buffer fills.',
  shortDescriptionTe: 'బఫర్ నిండినప్పుడు సామర్థ్యాన్ని 2x రెట్టింపు చేస్తూ amortized O(1) పుష్‌ను చూపుతుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30, 40, 50] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 10 }),
  code: makeCode(
    `if size == capacity:\n  capacity = capacity * 2\n  allocate new array and copy elements\narr[size] = x\nsize = size + 1`,
    `# Python list doubles capacity automatically\ndyn = []\nfor x in items: dyn.append(x)`,
    `// JS Array grows dynamically\nconst dyn = [];\nfor (const x of items) dyn.push(x);`
  ),
  learning: makeLearning(
    'Dynamic arrays (like C++ std::vector, Java ArrayList, Python list) resize automatically when full by allocating a 2x larger array.',
    'A resizable array achieving amortized O(1) append via geometric capacity doubling.',
    ['Start with capacity = 2.', 'Append elements while size < capacity.', 'When size == capacity, double capacity and copy elements.'],
    ['C++ std::vector', 'Java ArrayList', 'Python list'],
    ['arrays', 'memory-pointers']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const items = [...input.array];
    const builder = new StepBuilder(maxSteps);
    let capacity = 2;
    const dyn: number[] = [];

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [],
      capacity,
      codeLines: L(1),
      variables: { size: 0, capacity },
      explanation: 'Initialized Dynamic Array with capacity = 2.',
    });

    for (const val of items) {
      if (dyn.length === capacity) {
        capacity *= 2;
        builder.addStep({
          operation: 'update',
          visualMode: 'cells',
          array: [...dyn],
          capacity,
          activeIndices: dyn.map((_, idx) => idx),
          codeLines: L(2),
          variables: { size: dyn.length, newCapacity: capacity, copied: dyn.length },
          explanation: `Buffer full! Doubled capacity to ${capacity} and copied ${dyn.length} element(s).`,
          incrementWrite: true,
        });
      }
      dyn.push(val);
      builder.addStep({
        operation: 'insert',
        visualMode: 'cells',
        array: [...dyn],
        capacity,
        modifiedIndices: [dyn.length - 1],
        pointers: { [dyn.length - 1]: ['size-1'] },
        codeLines: L(4),
        variables: { pushed: val, size: dyn.length, capacity },
        explanation: `Appended ${val} at index ${dyn.length - 1} (size ${dyn.length}/${capacity}).`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...dyn],
      capacity,
      sortedIndices: dyn.map((_, i) => i),
      codeLines: L(5),
      variables: { finalSize: dyn.length, finalCapacity: capacity },
      explanation: `Dynamic Array complete: ${dyn.length} elements in capacity ${capacity}.`,
    });

    return builder.build(dyn);
  },
};

export const twoPointersTopic: AlgorithmDefinition = {
  id: 'two-pointers',
  name: 'Two Pointers',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  requiresSorted: true,
  targetLabel: 'Target Sum',
  shortDescription: 'Uses Left and Right pointers moving inward on a sorted array to find a pair summing to target in O(n).',
  shortDescriptionTe: 'సార్ట్ చేసిన జాబితాలో L మరియు R పాయింటర్లతో target మొత్తాన్ని O(n) లో కనుగొంటుంది.',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  defaultInput: { array: [2, 5, 8, 12, 16, 21, 27], target: 28 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 20, requireSorted: true }),
  code: makeCode(
    `L = 0, R = length(arr) - 1\nwhile L < R do\n  sum = arr[L] + arr[R]\n  if sum == target then return [L, R]\n  if sum < target then L = L + 1 else R = R - 1`,
    `l, r = 0, len(arr) - 1\nwhile l < r:\n    s = arr[l] + arr[r]\n    if s == target: return [l, r]\n    if s < target: l += 1\n    else: r -= 1`,
    `let l = 0, r = arr.length - 1;\nwhile (l < r) {\n  const s = arr[l] + arr[r];\n  if (s === target) return [l, r];\n  if (s < target) l++; else r--;\n}`
  ),
  learning: makeLearning(
    'Two Pointers eliminates nested O(n²) loops by walking two indices from opposite ends or at different speeds.',
    'A linear-time technique maintaining two index pointers to narrow a search space.',
    ['Set L = 0 and R = n - 1.', 'Compute sum = arr[L] + arr[R].', 'If sum < target increment L; if sum > target decrement R.'],
    ['Two Sum II (Sorted)', 'Container With Most Water', 'Palindrome check'],
    ['sliding-window', 'binary-search']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const target = input.target ?? arr[0] + arr[arr.length - 1];
    const builder = new StepBuilder(maxSteps);
    let l = 0;
    let r = arr.length - 1;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      pointers: { [l]: ['L'], [r]: ['R'] },
      codeLines: L(1),
      variables: { L: l, R: r, target },
      explanation: `Initialized L = 0 and R = ${r} to find pair summing to ${target}.`,
    });

    while (l < r && builder.canContinue()) {
      const sum = arr[l] + arr[r];
      builder.addStep({
        operation: 'compare',
        visualMode: 'cells',
        array: arr,
        comparedIndices: [l, r],
        pointers: { [l]: ['L'], [r]: ['R'] },
        codeLines: L(3),
        variables: { L: l, R: r, sum, target },
        explanation: `arr[${l}] (${arr[l]}) + arr[${r}] (${arr[r]}) = ${sum} (target ${target}).`,
        incrementCompare: true,
      });

      if (sum === target) {
        builder.addStep({
          operation: 'complete',
          visualMode: 'cells',
          array: arr,
          sortedIndices: [l, r],
          pointers: { [l]: ['L'], [r]: ['R'] },
          codeLines: L(4),
          variables: { L: l, R: r, sum, found: true },
          explanation: `Found pair! arr[${l}] + arr[${r}] = ${target}.`,
        });
        return builder.build(arr, l);
      }
      if (sum < target) l++;
      else r--;
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      codeLines: L(5),
      variables: { L: l, R: r, found: false },
      explanation: `No pair sums to ${target}.`,
    });
    return builder.build(arr, -1);
  },
};

export const slidingWindowTopic: AlgorithmDefinition = {
  id: 'sliding-window',
  name: 'Sliding Window',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Window Size k',
  shortDescription: 'Finds the maximum sum of any contiguous subarray of size k in O(n) by sliding the window.',
  shortDescriptionTe: 'k పరిమాణం గల ఉప-జాబితా గరిష్ట మొత్తాన్ని విండోను జరుపుతూ O(n) లో కనుగొంటుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  defaultInput: { array: [4, 2, 1, 7, 8, 1, 2, 8, 1, 0], target: 3 },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 2, maxLen: 20 });
    if (!base.valid) return base;
    const k = i.target ?? 3;
    if (k < 1 || k > i.array.length) return { valid: false, error: `Window k must be between 1 and ${i.array.length}.` };
    return { valid: true };
  },
  code: makeCode(
    `winSum = sum(arr[0..k-1]); maxSum = winSum\nfor r = k to n - 1 do\n  winSum = winSum + arr[r] - arr[r - k]\n  maxSum = max(maxSum, winSum)`,
    `win_sum = sum(arr[:k])\nmax_sum = win_sum\nfor r in range(k, len(arr)):\n    win_sum += arr[r] - arr[r - k]\n    max_sum = max(max_sum, win_sum)`,
    `let winSum = arr.slice(0, k).reduce((a, b) => a + b, 0);\nlet maxSum = winSum;\nfor (let r = k; r < arr.length; r++) {\n  winSum += arr[r] - arr[r - k];\n  maxSum = Math.max(maxSum, winSum);\n}`
  ),
  learning: makeLearning(
    'Sliding Window reuses the previous window’s computation by adding the entering element and subtracting the leaving element.',
    'An O(n) technique maintaining a contiguous [L..R] subarray window.',
    ['Compute initial sum of first k elements.', 'Slide right: add arr[r] and subtract arr[r - k].', 'Track maximum window sum.'],
    ['Moving averages', 'Longest substring without repeating chars', 'Rate limiters'],
    ['two-pointers', 'prefix-sums']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const k = Math.max(1, Math.min(arr.length, Math.floor(input.target ?? 3)));
    const builder = new StepBuilder(maxSteps);

    let winSum = 0;
    for (let i = 0; i < k; i++) winSum += arr[i];
    let maxSum = winSum;
    let bestStart = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      range: [0, k - 1],
      pointers: { 0: ['L'], [k - 1]: ['R'] },
      codeLines: L(1),
      variables: { k, winSum, maxSum },
      explanation: `Initial window [0..${k - 1}] sum = ${winSum}.`,
    });

    for (let r = k; r < arr.length && builder.canContinue(); r++) {
      const l = r - k + 1;
      winSum = winSum + arr[r] - arr[r - k];
      if (winSum > maxSum) {
        maxSum = winSum;
        bestStart = l;
      }
      builder.addStep({
        operation: 'traverse',
        visualMode: 'cells',
        array: arr,
        range: [l, r],
        activeIndices: [r],
        pointers: { [l]: ['L'], [r]: ['R'] },
        codeLines: L(3),
        variables: { L: l, R: r, added: arr[r], removed: arr[r - k], winSum, maxSum },
        explanation: `Slid window to [${l}..${r}]: +${arr[r]} -${arr[r - k]} -> winSum = ${winSum} (max = ${maxSum}).`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      range: [bestStart, bestStart + k - 1],
      sortedIndices: Array.from({ length: k }, (_, i) => bestStart + i),
      codeLines: L(4),
      variables: { maxSum, bestWindow: `[${bestStart}..${bestStart + k - 1}]` },
      explanation: `Maximum window sum of size ${k} is ${maxSum} at [${bestStart}..${bestStart + k - 1}].`,
    });

    return builder.build(arr);
  },
};

export const prefixSumsTopic: AlgorithmDefinition = {
  id: 'prefix-sums',
  name: 'Prefix Sums',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Precomputes cumulative sums so any range sum [L..R] is answered in O(1).',
  shortDescriptionTe: 'ఏదైనా [L..R] శ్రేణి మొత్తాన్ని O(1) లో కనుగొనడానికి సంచిత మొత్తాలను ముందే లెక్కిస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [3, 1, 4, 1, 5, 9, 2] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 15 }),
  code: makeCode(
    `prefix[0] = arr[0]\nfor i = 1 to n - 1 do\n  prefix[i] = prefix[i - 1] + arr[i]\n// RangeSum(L, R) = prefix[R] - prefix[L - 1]`,
    `prefix = [arr[0]]\nfor i in range(1, len(arr)):\n    prefix.append(prefix[-1] + arr[i])`,
    `const prefix = [arr[0]];\nfor (let i = 1; i < arr.length; i++)\n  prefix[i] = prefix[i - 1] + arr[i];`
  ),
  learning: makeLearning(
    'Prefix Sum transforms repeated O(n) range sum queries into O(1) lookups after an O(n) preprocessing pass.',
    'An array where prefix[i] stores the sum of arr[0..i].',
    ['Set prefix[0] = arr[0].', 'For each i, prefix[i] = prefix[i - 1] + arr[i].', 'Query sum(L, R) = prefix[R] - prefix[L - 1].'],
    ['Range Sum Queries', 'Subarray Sum Equals K', '2D Image Integral'],
    ['sliding-window', 'maximum-subarray']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const prefix: number[] = [arr[0]];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...prefix],
      activeIndices: [0],
      codeLines: L(1),
      variables: { 'prefix[0]': prefix[0] },
      explanation: `Initialized prefix[0] = arr[0] = ${arr[0]}.`,
      incrementWrite: true,
    });

    for (let i = 1; i < arr.length && builder.canContinue(); i++) {
      prefix.push(prefix[i - 1] + arr[i]);
      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: arr,
        secondaryArray: [...prefix],
        modifiedIndices: [i],
        pointers: { [i]: ['i'] },
        codeLines: L(3),
        variables: { i, 'arr[i]': arr[i], 'prefix[i]': prefix[i] },
        explanation: `prefix[${i}] = prefix[${i - 1}] (${prefix[i - 1]}) + arr[${i}] (${arr[i]}) = ${prefix[i]}.`,
        incrementWrite: true,
      });
    }

    const ql = 1;
    const qr = Math.min(arr.length - 1, 4);
    const rangeSum = prefix[qr] - prefix[ql - 1];
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...prefix],
      range: [ql, qr],
      sortedIndices: Array.from({ length: qr - ql + 1 }, (_, k) => ql + k),
      codeLines: L(4),
      variables: { queryL: ql, queryR: qr, rangeSum },
      explanation: `Prefix sum complete! O(1) query sum([${ql}..${qr}]) = prefix[${qr}] - prefix[${ql - 1}] = ${rangeSum}.`,
    });

    return builder.build(prefix);
  },
};

export const maximumSubarrayTopic: AlgorithmDefinition = {
  id: 'maximum-subarray',
  name: "Maximum Subarray (Kadane's)",
  category: 'arrays-strings',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Finds the contiguous subarray with the largest sum in O(n) time using Kadane’s algorithm.',
  shortDescriptionTe: 'కడేన్ అల్గోరిథం ఉపయోగించి గరిష్ట మొత్తం గల ఉప-జాబితాను O(n) లో కనుగొంటుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  defaultInput: { array: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 25 }),
  code: makeCode(
    `currSum = arr[0], maxSum = arr[0]\nfor i = 1 to n - 1 do\n  currSum = max(arr[i], currSum + arr[i])\n  maxSum = max(maxSum, currSum)`,
    `curr_sum = max_sum = arr[0]\nfor x in arr[1:]:\n    curr_sum = max(x, curr_sum + x)\n    max_sum = max(max_sum, curr_sum)`,
    `let curr = arr[0], best = arr[0];\nfor (let i = 1; i < arr.length; i++) {\n  curr = Math.max(arr[i], curr + arr[i]);\n  best = Math.max(best, curr);\n}`
  ),
  learning: makeLearning(
    'Kadane’s Algorithm decides at each index whether to extend the current subarray or start fresh at arr[i].',
    'Dynamic programming in O(1) space that finds the maximum contiguous subarray sum.',
    ['Initialize currSum = maxSum = arr[0].', 'At each index i, if currSum < 0 reset to arr[i], else add arr[i].', 'Update maxSum whenever currSum exceeds it.'],
    ['Stock profit analysis', 'Signal processing'],
    ['prefix-sums', 'sliding-window']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const builder = new StepBuilder(maxSteps);
    let curr = arr[0];
    let best = arr[0];
    let currStart = 0;
    let bestL = 0;
    let bestR = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      range: [0, 0],
      activeIndices: [0],
      codeLines: L(1),
      variables: { currSum: curr, maxSum: best },
      explanation: `Initialized currSum = ${curr}, maxSum = ${best}.`,
    });

    for (let i = 1; i < arr.length && builder.canContinue(); i++) {
      if (arr[i] > curr + arr[i]) {
        curr = arr[i];
        currStart = i;
      } else {
        curr += arr[i];
      }
      if (curr > best) {
        best = curr;
        bestL = currStart;
        bestR = i;
      }

      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: arr,
        range: [currStart, i],
        activeIndices: [i],
        pointers: { [currStart]: ['start'], [i]: ['i'] },
        codeLines: L(3),
        variables: { i, 'arr[i]': arr[i], currSum: curr, maxSum: best },
        explanation: `At i=${i} (${arr[i]}): currSum = ${curr}, maxSum = ${best}.`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      range: [bestL, bestR],
      sortedIndices: Array.from({ length: bestR - bestL + 1 }, (_, k) => bestL + k),
      codeLines: L(4),
      variables: { maxSum: best, subarray: `[${bestL}..${bestR}]` },
      explanation: `Maximum Subarray sum is ${best} on range [${bestL}..${bestR}].`,
    });

    return builder.build(arr);
  },
};

export const mergeIntervalsTopic: AlgorithmDefinition = {
  id: 'merge-intervals',
  name: 'Merge Intervals',
  category: 'arrays-strings',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Sorts [start, end] pairs and merges overlapping intervals into disjoint ranges.',
  shortDescriptionTe: '[start, end] విరామాలను సార్ట్ చేసి, కలుస్తున్న విరామాలను ఒకటిగా విలీనం చేస్తుంది.',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  defaultInput: { array: [1, 3, 2, 6, 8, 10, 15, 18] },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 2, maxLen: 16 });
    if (!base.valid) return base;
    if (i.array.length % 2 !== 0) return { valid: false, error: 'Provide pairs of numbers: start1, end1, start2, end2...' };
    return { valid: true };
  },
  code: makeCode(
    `sort(intervals by start)\nmerged = [intervals[0]]\nfor [s, e] in intervals[1..n-1]:\n  if s <= merged.last.end: merged.last.end = max(merged.last.end, e)\n  else: merged.push([s, e])`,
    `intervals.sort()\nmerged = [intervals[0]]\nfor s, e in intervals[1:]:\n    if s <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], e)\n    else: merged.append([s, e])`,
    `intervals.sort((a, b) => a[0] - b[0]);\nconst merged = [intervals[0]];\nfor (const [s, e] of intervals.slice(1)) {\n  const last = merged[merged.length - 1];\n  if (s <= last[1]) last[1] = Math.max(last[1], e); else merged.push([s, e]);\n}`
  ),
  learning: makeLearning(
    'Sorting intervals by start time ensures overlapping intervals are always adjacent.',
    'An O(n log n) greedy sweep that consolidates overlapping ranges.',
    ['Pair input into [start, end] intervals and sort by start.', 'Compare next start with previous end; merge if overlapping.'],
    ['Calendar scheduling', 'Memory range coalescing'],
    ['arrays', 'quick-sort']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const pairs: [number, number][] = [];
    for (let i = 0; i + 1 < input.array.length; i += 2) {
      const a = input.array[i];
      const b = input.array[i + 1];
      pairs.push([Math.min(a, b), Math.max(a, b)]);
    }
    const builder = new StepBuilder(maxSteps);
    builder.addStep({
      operation: 'init',
      visualMode: 'intervals',
      array: input.array,
      intervals: pairs,
      codeLines: L(1),
      variables: { count: pairs.length },
      explanation: `Parsed ${pairs.length} interval(s). Sorting by start time.`,
    });

    pairs.sort((x, y) => x[0] - y[0]);
    const merged: [number, number][] = [[pairs[0][0], pairs[0][1]]];
    builder.addStep({
      operation: 'mark',
      visualMode: 'intervals',
      array: merged.flat(),
      intervals: pairs,
      activeIndices: [0],
      codeLines: L(2),
      variables: { mergedCount: 1 },
      explanation: `Sorted intervals. Starting merged list with [${merged[0][0]}, ${merged[0][1]}].`,
    });

    for (let i = 1; i < pairs.length && builder.canContinue(); i++) {
      const [s, e] = pairs[i];
      const last = merged[merged.length - 1];
      if (s <= last[1]) {
        last[1] = Math.max(last[1], e);
        builder.addStep({
          operation: 'merge',
          visualMode: 'intervals',
          array: merged.flat(),
          intervals: [...merged],
          modifiedIndices: [merged.length - 1],
          codeLines: L(4),
          variables: { current: `[${s},${e}]`, mergedInto: `[${last[0]},${last[1]}]` },
          explanation: `[${s}, ${e}] overlaps -> merged into [${last[0]}, ${last[1]}].`,
          incrementCompare: true,
          incrementWrite: true,
        });
      } else {
        merged.push([s, e]);
        builder.addStep({
          operation: 'insert',
          visualMode: 'intervals',
          array: merged.flat(),
          intervals: [...merged],
          activeIndices: [merged.length - 1],
          codeLines: L(5),
          variables: { added: `[${s},${e}]`, mergedCount: merged.length },
          explanation: `No overlap -> appended [${s}, ${e}].`,
          incrementCompare: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'intervals',
      array: merged.flat(),
      intervals: [...merged],
      sortedIndices: merged.map((_, i) => i),
      codeLines: L(5),
      variables: { totalMerged: merged.length },
      explanation: `Merge Intervals complete! ${merged.length} disjoint interval(s) remain.`,
    });
    return builder.build(merged.flat());
  },
};

export const patternMatchingTopic: AlgorithmDefinition = {
  id: 'pattern-matching',
  name: 'Pattern Matching (Naive)',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresText: true,
  requiresPattern: true,
  shortDescription: 'Slides a pattern across a text string and compares character by character.',
  shortDescriptionTe: 'టెక్స్ట్ స్ట్రింగ్‌పై ప్యాటర్న్‌ను జరుపుతూ అక్షరం అక్షరం పోల్చుతుంది.',
  complexity: { best: 'O(n)', average: 'O(n + m)', worst: 'O(n * m)', space: 'O(1)' },
  defaultInput: { array: [], text: 'ABABDABACDABABCABAB', pattern: 'ABABC' },
  validateInput: (i) => {
    if (!i.text || !i.pattern) return { valid: false, error: 'Provide both Text and Pattern strings.' };
    if (i.pattern.length > i.text.length) return { valid: false, error: 'Pattern cannot be longer than Text.' };
    return { valid: true };
  },
  code: makeCode(
    `for i = 0 to n - m do\n  j = 0\n  while j < m and text[i + j] == pat[j]: j++\n  if j == m: return i`,
    `for i in range(len(text) - len(pat) + 1):\n    if text[i:i+len(pat)] == pat: return i`,
    `for (let i = 0; i <= text.length - pat.length; i++) {\n  let j = 0;\n  while (j < pat.length && text[i + j] === pat[j]) j++;\n  if (j === pat.length) return i;\n}`
  ),
  learning: makeLearning(
    'Naive Pattern Matching checks every starting alignment i from 0 to n - m.',
    'Brute-force substring search comparing pat[0..m-1] against text[i..i+m-1].',
    ['Align pattern at index i.', 'Compare characters while they match.', 'If mismatch occurs, shift pattern right by 1.'],
    ['Basic text search', 'Baseline for KMP'],
    ['kmp-search']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const text = (input.text ?? 'ABABDABACDABABCABAB').slice(0, 24);
    const pat = (input.pattern ?? 'ABABC').slice(0, 10);
    const labels = text.split('');
    const codes = labels.map((c) => c.charCodeAt(0));
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: codes,
      labels,
      codeLines: L(1),
      variables: { textLen: text.length, patLen: pat.length, pattern: pat },
      explanation: `Searching for "${pat}" in "${text}".`,
    });

    for (let i = 0; i <= text.length - pat.length && builder.canContinue(); i++) {
      let j = 0;
      while (j < pat.length && builder.canContinue()) {
        builder.addStep({
          operation: 'compare',
          visualMode: 'cells',
          array: codes,
          labels,
          range: [i, i + pat.length - 1],
          comparedIndices: [i + j],
          pointers: { [i]: ['i'], [i + j]: [`pat[${j}]=${pat[j]}`] },
          codeLines: L(3),
          variables: { i, j, textChar: text[i + j], patChar: pat[j] },
          explanation: `Comparing text[${i + j}] ('${text[i + j]}') with pat[${j}] ('${pat[j]}').`,
          incrementCompare: true,
        });
        if (text[i + j] !== pat[j]) break;
        j++;
      }
      if (j === pat.length) {
        builder.addStep({
          operation: 'complete',
          visualMode: 'cells',
          array: codes,
          labels,
          foundIndex: i,
          sortedIndices: Array.from({ length: pat.length }, (_, k) => i + k),
          codeLines: L(4),
          variables: { matchIndex: i },
          explanation: `Pattern "${pat}" found at index ${i}!`,
        });
        return builder.build(codes, i);
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: codes,
      labels,
      foundIndex: -1,
      codeLines: L(4),
      variables: { matchIndex: -1, pattern: pat },
      explanation: `Pattern "${pat}" not found in text.`,
    });
    return builder.build(codes, -1);
  },
};

export const kmpSearchTopic: AlgorithmDefinition = {
  id: 'kmp-search',
  name: 'KMP Search',
  category: 'arrays-strings',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  requiresText: true,
  requiresPattern: true,
  shortDescription: 'Uses an LPS (Longest Prefix Suffix) table to search substrings in O(n + m) without backtracking.',
  shortDescriptionTe: 'LPS పట్టికను ఉపయోగించి వెనక్కి వెళ్లకుండా O(n + m) సమయంలో స్ట్రింగ్‌ను శోధిస్తుంది.',
  complexity: { best: 'O(n + m)', average: 'O(n + m)', worst: 'O(n + m)', space: 'O(m)' },
  defaultInput: { array: [], text: 'ABABDABACDABABCABAB', pattern: 'ABABC' },
  validateInput: (i) => patternMatchingTopic.validateInput!(i),
  code: makeCode(
    `lps = buildLPS(pat)\ni = 0, j = 0\nwhile i < n:\n  if text[i] == pat[j]: i++, j++\n  if j == m: return i - j\n  else if mismatch: j = j > 0 ? lps[j-1] : (i++, 0)`,
    `# Build LPS table in O(m), then scan text once in O(n)\nwhile i < len(text):\n    if text[i] == pat[j]: i += 1; j += 1\n    if j == len(pat): return i - j\n    elif i < len(text) and text[i] != pat[j]:\n        j = lps[j - 1] if j != 0 else 0`,
    `// KMP O(n + m) using LPS failure function\nwhile (i < text.length) {\n  if (text[i] === pat[j]) { i++; j++; }\n  if (j === pat.length) return i - j;\n  else if (i < text.length && text[i] !== pat[j])\n    j !== 0 ? (j = lps[j - 1]) : i++;\n}`
  ),
  learning: makeLearning(
    'Knuth-Morris-Pratt (KMP) avoids redundant comparisons by precomputing how far the pattern can shift upon mismatch.',
    'Linear-time O(n + m) string matching using the Longest Proper Prefix which is also Suffix (LPS) table.',
    ['Build LPS array of length m.', 'Scan text[i] with pat[j].', 'On mismatch, jump j = lps[j - 1] instead of resetting i.'],
    ['Text editors', 'DNA motif search', 'Intrusion detection'],
    ['pattern-matching']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const text = (input.text ?? 'ABABDABACDABABCABAB').slice(0, 24);
    const pat = (input.pattern ?? 'ABABC').slice(0, 10);
    const labels = text.split('');
    const codes = labels.map((c) => c.charCodeAt(0));
    const builder = new StepBuilder(maxSteps);

    const lps = new Array(pat.length).fill(0);
    for (let i = 1, len = 0; i < pat.length; ) {
      if (pat[i] === pat[len]) {
        lps[i++] = ++len;
      } else if (len !== 0) {
        len = lps[len - 1];
      } else {
        lps[i++] = 0;
      }
    }

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: codes,
      labels,
      secondaryArray: lps,
      codeLines: L(1),
      variables: { pattern: pat, lps: `[${lps.join(',')}]` },
      explanation: `Built LPS table for "${pat}": [${lps.join(', ')}].`,
    });

    let i = 0;
    let j = 0;
    const matches: number[] = [];

    const allMatchedIndices = () =>
      matches.flatMap((m) => Array.from({ length: pat.length }, (_, k) => m + k));

    while (i < text.length && builder.canContinue()) {
      builder.addStep({
        operation: 'compare',
        visualMode: 'cells',
        array: codes,
        labels,
        secondaryArray: lps,
        comparedIndices: [i],
        sortedIndices: allMatchedIndices(),
        pointers: { [i]: [`i (j=${j})`] },
        codeLines: L(4),
        variables: {
          i,
          j,
          textChar: text[i],
          patChar: pat[j],
          pattern: pat,
          matchIndices: matches.join(','),
          matchCount: matches.length,
        },
        explanation: `Comparing text[${i}] ('${text[i]}') with pat[${j}] ('${pat[j]}').`,
        incrementCompare: true,
      });

      if (text[i] === pat[j]) {
        i++;
        j++;
        if (j === pat.length) {
          const matchIdx = i - j;
          matches.push(matchIdx);
          builder.addStep({
            operation: 'visit',
            visualMode: 'cells',
            array: codes,
            labels,
            secondaryArray: lps,
            foundIndex: matchIdx,
            sortedIndices: allMatchedIndices(),
            codeLines: L(5),
            variables: {
              matchIndex: matchIdx,
              matchIndices: matches.join(','),
              matchCount: matches.length,
              pattern: pat,
              i: Math.min(text.length - 1, i - 1),
              j: j - 1,
            },
            explanation: `Match #${matches.length} found at index ${matchIdx}! Shifting via LPS[${j - 1}] = ${lps[j - 1]} to check for more.`,
          });
          j = lps[j - 1];
        }
      } else if (j !== 0) {
        j = lps[j - 1];
      } else {
        i++;
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: codes,
      labels,
      secondaryArray: lps,
      foundIndex: matches.length > 0 ? matches[0] : -1,
      sortedIndices: allMatchedIndices(),
      codeLines: L(5),
      variables: {
        matchIndex: matches.length > 0 ? matches[0] : -1,
        matchIndices: matches.join(','),
        matchCount: matches.length,
        pattern: pat,
      },
      explanation:
        matches.length > 0
          ? `KMP Complete! Found ${matches.length} match${matches.length === 1 ? '' : 'es'} for "${pat}" at index [${matches.join(', ')}].`
          : `Pattern "${pat}" not found.`,
    });
    return builder.build(codes, matches.length > 0 ? matches[0] : -1);
  },
};

export const array2DTopic: AlgorithmDefinition = {
  id: 'array-2d',
  name: '2D Array (Matrix)',
  category: 'arrays-strings',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Search Value',
  shortDescription: 'Visualizes row-major traversal and cell lookup in a 2D grid matrix[row][col].',
  shortDescriptionTe: '2D గ్రిడ్ matrix[row][col] లో row-major traversal మరియు మూలకం శోధనను చూపుతుంది.',
  complexity: { best: 'O(1)', average: 'O(r * c)', worst: 'O(r * c)', space: 'O(r * c)' },
  defaultInput: { array: [1, 2, 3, 4, 5, 6, 7, 8, 9], target: 6 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 4, maxLen: 16 }),
  code: makeCode(
    `for r = 0 to rows - 1 do\n  for c = 0 to cols - 1 do\n    if matrix[r][c] == target then return (r, c)`,
    `for r in range(len(matrix)):\n    for c in range(len(matrix[0])):\n        if matrix[r][c] == target: return (r, c)`,
    `for (let r = 0; r < matrix.length; r++)\n  for (let c = 0; c < matrix[0].length; c++)\n    if (matrix[r][c] === target) return [r, c];`
  ),
  learning: makeLearning(
    'A 2D Array organizes elements in rows and columns, stored in row-major order in memory.',
    'A grid structure indexed by [row][col].',
    ['Determine grid dimensions.', 'Iterate rows outer loop, columns inner loop.', 'Inspect matrix[r][c].'],
    ['Images & pixels', 'Game boards', 'Dynamic Programming tables'],
    ['arrays', 'memory-pointers']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const flat = [...input.array];
    const cols = Math.ceil(Math.sqrt(flat.length));
    const matrix: number[][] = [];
    for (let i = 0; i < flat.length; i += cols) {
      matrix.push(flat.slice(i, i + cols));
    }
    const target = input.target ?? flat[Math.floor(flat.length / 2)];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: flat,
      matrix,
      codeLines: L(1),
      variables: { rows: matrix.length, cols, target },
      explanation: `Initialized ${matrix.length}×${cols} 2D matrix searching for ${target}.`,
    });

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        builder.addStep({
          operation: 'compare',
          visualMode: 'matrix',
          array: flat,
          matrix,
          activeCell: [r, c],
          codeLines: L(3),
          variables: { r, c, value: matrix[r][c], target },
          explanation: `Checking matrix[${r}][${c}] = ${matrix[r][c]}.`,
          incrementCompare: true,
        });
        if (matrix[r][c] === target) {
          builder.addStep({
            operation: 'complete',
            visualMode: 'matrix',
            array: flat,
            matrix,
            activeCell: [r, c],
            foundIndex: r * cols + c,
            codeLines: L(3),
            variables: { foundAt: `[${r}][${c}]`, value: target },
            explanation: `Found ${target} at matrix[${r}][${c}]!`,
          });
          return builder.build(flat, r * cols + c);
        }
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: flat,
      matrix,
      foundIndex: -1,
      codeLines: L(3),
      variables: { found: false },
      explanation: `${target} not found in matrix.`,
    });
    return builder.build(flat, -1);
  },
};

export const ARRAYS_STRINGS_ALGORITHMS: AlgorithmDefinition[] = [
  arraysTopic,
  dynamicArrayTopic,
  twoPointersTopic,
  slidingWindowTopic,
  prefixSumsTopic,
  maximumSubarrayTopic,
  mergeIntervalsTopic,
  patternMatchingTopic,
  kmpSearchTopic,
  array2DTopic,
];

