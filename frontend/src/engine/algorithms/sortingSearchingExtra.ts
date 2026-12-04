import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, code3, learn } from './helpers';

export const binarySearchOnAnswerTopic: AlgorithmDefinition = {
  id: 'binary-search-answer',
  name: 'Binary Search on the Answer',
  category: 'sorting-searching',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Max Hours H',
  shortDescription: 'Applies Binary Search over a monotonic answer space [1..max(piles)] to find minimum feasible speed.',
  shortDescriptionTe: 'కనీస వేగాన్ని కనుగొనడానికి ఏకరీతి జవాబు పరిధి [1..max] పై బైనరీ సెర్చ్ వర్తింపజేస్తుంది.',
  complexity: { best: 'O(n log M)', average: 'O(n log M)', worst: 'O(n log M)', space: 'O(1)' },
  defaultInput: { array: [3, 6, 7, 11], target: 8 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 12 }),
  code: code3(
    `low = 1, high = max(piles)\nwhile low < high:\n  mid = (low + high) / 2\n  if canFinish(piles, mid, H): high = mid else low = mid + 1\nreturn low`,
    `low, high = 1, max(piles)\nwhile low < high:\n    mid = (low + high) // 2\n    if sum((p + mid - 1) // mid for p in piles) <= H: high = mid\n    else: low = mid + 1`,
    `// Classic Koko Eating Bananas / Capacity to Ship Packages pattern`
  ),
  learning: learn(
    'Whenever a feasibility predicate `canFinish(x)` is monotonic (false...false, true...true), Binary Search finds the minimum valid x.',
    'Parametric search over a monotonic solution space.',
    ['Set [low..high] = [1..max(arr)].', 'Test midpoint speed mid.', 'Narrow toward smallest feasible speed.'],
    ['Koko Eating Bananas', 'Ship Packages Within D Days', 'Allocate Minimum Pages'],
    ['binary-search']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const piles = [...input.array].map((v) => Math.max(1, Math.abs(v)));
    const H = Math.max(piles.length, Math.floor(input.target ?? 8));
    let low = 1;
    let high = Math.max(...piles);
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: piles,
      codeLines: L(1),
      variables: { low, high, H },
      explanation: `Searching minimum speed in [1..${high}] to finish piles in <= ${H} hours.`,
    });

    while (low < high && builder.canContinue()) {
      const mid = Math.floor((low + high) / 2);
      const hours = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
      const ok = hours <= H;
      builder.addStep({
        operation: 'compare',
        visualMode: 'cells',
        array: piles,
        codeLines: L(4),
        variables: { low, high, midSpeed: mid, hoursNeeded: hours, feasible: ok },
        explanation: `Speed ${mid}: takes ${hours}h (limit ${H}h) -> ${ok ? 'feasible, try smaller' : 'too slow, increase'}.`,
        incrementCompare: true,
      });
      if (ok) high = mid;
      else low = mid + 1;
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: piles,
      sortedIndices: piles.map((_, i) => i),
      codeLines: L(5),
      variables: { minFeasibleSpeed: low },
      explanation: `Minimum feasible speed is ${low}.`,
    });
    return builder.build([low]);
  },
};

export const quickselectTopic: AlgorithmDefinition = {
  id: 'quickselect',
  name: 'Quickselect (K-th Smallest)',
  category: 'sorting-searching',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'K (1-indexed)',
  shortDescription: 'Finds the K-th smallest element in O(n) average time by recursing into only one partition.',
  shortDescriptionTe: 'ఒకే విభజనలో పునరావృతం చేస్తూ O(n) సగటు సమయంలో K-వ చిన్న మూలకాన్ని కనుగొంటుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n²)', space: 'O(1)' },
  defaultInput: { array: [7, 10, 4, 3, 20, 15], target: 3 },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 1, maxLen: 25 });
    if (!base.valid) return base;
    const k = i.target ?? 3;
    if (k < 1 || k > i.array.length) return { valid: false, error: `K must be between 1 and ${i.array.length}.` };
    return { valid: true };
  },
  code: code3(
    `p = partition(arr, l, r)\nif p == k - 1: return arr[p]\nif p > k - 1: recurse(l, p - 1) else recurse(p + 1, r)`,
    `# Hoare/Lomuto Quickselect in O(n) average time`,
    `// Unlike Quick Sort, only recurses on the side containing index k - 1`
  ),
  learning: learn(
    'Quickselect uses Quick Sort’s partition step but discards the half that cannot contain index k - 1.',
    'O(n) average selection algorithm for order statistics.',
    ['Partition around pivot.', 'If pivot index == k - 1, return it.', 'Recurse on only one side.'],
    ['Finding medians', 'Percentile estimation'],
    ['quick-sort', 'top-k-problems']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const kIdx = Math.max(0, Math.min(arr.length - 1, Math.floor(input.target ?? 3) - 1));
    const builder = new StepBuilder(maxSteps);
    let l = 0;
    let r = arr.length - 1;

    builder.addStep({
      operation: 'init',
      visualMode: 'bars',
      array: arr,
      codeLines: L(1),
      variables: { targetIndex: kIdx, k: kIdx + 1 },
      explanation: `Quickselect searching for ${kIdx + 1}-th smallest element (index ${kIdx}).`,
    });

    while (l <= r && builder.canContinue()) {
      const pivot = arr[r];
      let i = l;
      for (let j = l; j < r; j++) {
        if (arr[j] <= pivot) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          i++;
        }
      }
      [arr[i], arr[r]] = [arr[r], arr[i]];
      builder.addStep({
        operation: 'partition',
        visualMode: 'bars',
        array: arr,
        range: [l, r],
        pivotIndex: i,
        codeLines: L(1),
        variables: { pivotPos: i, pivotVal: arr[i], targetIndex: kIdx },
        explanation: `Partitioned [${l}..${r}]: pivot ${arr[i]} landed at index ${i}.`,
        incrementCompare: true,
        incrementSwap: true,
      });
      if (i === kIdx) break;
      if (i > kIdx) r = i - 1;
      else l = i + 1;
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'bars',
      array: arr,
      foundIndex: kIdx,
      sortedIndices: [kIdx],
      codeLines: L(2),
      variables: { kthSmallest: arr[kIdx] },
      explanation: `Found ${kIdx + 1}-th smallest element: ${arr[kIdx]}.`,
    });
    return builder.build(arr, kIdx);
  },
};

export const countingRadixSortTopic: AlgorithmDefinition = {
  id: 'counting-radix-sort',
  name: 'Counting & Radix Sort',
  category: 'sorting-searching',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Non-comparison O(n + k) sorting by counting digit/value frequencies instead of comparing pairs.',
  shortDescriptionTe: 'జతలను పోల్చకుండా విలువ/అంకెల పౌనఃపున్యాలను లెక్కించి O(n + k) లో సార్ట్ చేస్తుంది.',
  complexity: { best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n + k)', space: 'O(n + k)', stable: true },
  defaultInput: { array: [4, 2, 2, 8, 3, 3, 1] },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 1, maxLen: 25 });
    if (!base.valid) return base;
    if (i.array.some((x) => x < 0 || x > 99 || !Number.isInteger(x))) {
      return { valid: false, error: 'Counting Sort requires non-negative integers between 0 and 99.' };
    }
    return { valid: true };
  },
  code: code3(
    `for x in arr: count[x]++\nfor v = 0 to maxVal:\n  while count[v] > 0: output.append(v); count[v]--`,
    `# Beats the Omega(n log n) comparison lower bound for small integers`,
    `// Stable Counting Sort forms the digit pass of Radix Sort`
  ),
  learning: learn(
    'Counting Sort bypasses the Ω(n log n) comparison lower bound by indexing directly into a frequency array.',
    'Linear-time O(n + k) non-comparison integer sort.',
    ['Count occurrences of each integer.', 'Emit each integer `count[v]` times in ascending order.'],
    ['Radix Sort digit passes', 'Suffix array construction', 'Histogram sorting'],
    ['merge-sort', 'stability-sorting-limit']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const maxV = Math.max(...arr, 0);
    const count = new Array(maxV + 1).fill(0);
    const builder = new StepBuilder(maxSteps);

    for (const x of arr) count[x]++;
    builder.addStep({
      operation: 'init',
      visualMode: 'bars',
      array: arr,
      secondaryArray: count,
      codeLines: L(1),
      variables: { maxVal: maxV, buckets: maxV + 1 },
      explanation: `Counted frequencies across buckets [0..${maxV}].`,
      incrementWrite: true,
    });

    const out: number[] = [];
    for (let v = 0; v <= maxV; v++) {
      while (count[v] > 0) {
        out.push(v);
        count[v]--;
        builder.addStep({
          operation: 'insert',
          visualMode: 'bars',
          array: [...out, ...arr.slice(out.length)],
          sortedIndices: out.map((_, idx) => idx),
          codeLines: L(3),
          variables: { placed: v, remainingCount: count[v] },
          explanation: `Placed ${v} into sorted output at index ${out.length - 1}.`,
          incrementWrite: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'bars',
      array: out,
      sortedIndices: out.map((_, idx) => idx),
      codeLines: L(3),
      variables: { sorted: `[${out.join(',')}]` },
      explanation: 'Counting Sort complete in O(n + k)!',
    });
    return builder.build(out);
  },
};

export const stabilitySortingLimitTopic: AlgorithmDefinition = {
  id: 'stability-sorting-limit',
  name: 'Stability & the Sorting Limit',
  category: 'sorting-searching',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Demonstrates why comparison sorts require Ω(n log n) comparisons and how stability preserves equal-key order.',
  shortDescriptionTe: 'పోలిక సార్ట్‌లకు Ω(n log n) ఎందుకు అవసరమో మరియు స్థిరత్వం సమాన కీల క్రమాన్ని ఎలా కాపాడుతుందో చూపుతుంది.',
  complexity: { best: 'Ω(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
  defaultInput: { array: [4, 2, 4, 1, 2] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 15 }),
  code: code3(
    `// Decision tree has n! leaves -> height >= log2(n!) = Omega(n log n)\n// Stable sort keeps (4_a, 4_b) in original order`,
    `# Python's Timsort is stable: equal keys keep original relative order`,
    `// Array.prototype.sort in modern JS (ES2019+) is guaranteed stable`
  ),
  learning: learn(
    'Any comparison-based sort can be modeled as a binary decision tree with n! leaves, proving an Ω(n log n) lower bound.',
    'Information-theoretic Ω(n log n) lower bound + relative-order preservation for equal keys.',
    ['Tag duplicate values with original indices.', 'Observe stable ordering preserving original tie-break order.'],
    ['Multi-key table sorting (sort by name, then by grade)'],
    ['merge-sort', 'counting-radix-sort']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const tagged = input.array.map((val, idx) => ({ val, orig: idx }));
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: tagged.map((t) => t.val),
      labels: tagged.map((t) => `${t.val}#${t.orig}`),
      codeLines: L(1),
      variables: { leaves: `${tagged.length}!`, lowerBound: 'Ω(n log n)' },
      explanation: `Tagged elements with original indices to track stability.`,
    });

    const sorted = [...tagged].sort((a, b) => a.val - b.val || a.orig - b.orig);
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: sorted.map((t) => t.val),
      labels: sorted.map((t) => `${t.val}#${t.orig}`),
      sortedIndices: sorted.map((_, i) => i),
      codeLines: L(2),
      variables: { stableOrder: sorted.map((t) => `${t.val}#${t.orig}`).join(', ') },
      explanation: 'Stable sort complete! Equal values kept their original #index order.',
    });
    return builder.build(sorted.map((t) => t.val));
  },
};

export const SORTING_SEARCHING_EXTRA: AlgorithmDefinition[] = [
  binarySearchOnAnswerTopic,
  quickselectTopic,
  countingRadixSortTopic,
  stabilitySortingLimitTopic,
];

