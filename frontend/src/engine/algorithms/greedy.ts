import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, buildBinaryTreeLayout, code3, learn } from './helpers';

export const intervalSchedulingTopic: AlgorithmDefinition = {
  id: 'interval-scheduling',
  name: 'Interval Scheduling',
  category: 'greedy',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Sorts intervals by earliest finish time and greedily selects non-overlapping tasks.',
  shortDescriptionTe: 'ముగింపు సమయం ప్రకారం సార్ట్ చేసి, కలవని గరిష్ట విరామాలను ఎంచుకుంటుంది.',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  defaultInput: { array: [1, 4, 3, 5, 0, 6, 5, 7, 8, 9] },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 2, maxLen: 16 });
    if (!base.valid) return base;
    if (i.array.length % 2 !== 0) return { valid: false, error: 'Provide pairs: start1, end1, start2, end2...' };
    return { valid: true };
  },
  code: code3(
    `sort intervals by end time\nlastEnd = -inf\nfor [s, e] in intervals:\n  if s >= lastEnd: select([s, e]); lastEnd = e`,
    `intervals.sort(key=lambda x: x[1])\nlast_end = -1\nfor s, e in intervals:\n    if s >= last_end: picked.append((s, e)); last_end = e`,
    `intervals.sort((a, b) => a[1] - b[1]);\nlet lastEnd = -Infinity;\nfor (const [s, e] of intervals) if (s >= lastEnd) { picked.push([s, e]); lastEnd = e; }`
  ),
  learning: learn(
    'Greedy Interval Scheduling maximizes the number of non-overlapping intervals by always picking the interval that finishes earliest.',
    'Earliest-Finish-Time greedy scheduling in O(n log n).',
    ['Sort pairs by end time.', 'Pick interval if start >= lastEnd.'],
    ['Meeting room scheduling', 'CPU job scheduling'],
    ['when-greedy-fails', 'merge-intervals']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const pairs: [number, number][] = [];
    for (let i = 0; i + 1 < input.array.length; i += 2) {
      pairs.push([Math.min(input.array[i], input.array[i + 1]), Math.max(input.array[i], input.array[i + 1])]);
    }
    pairs.sort((a, b) => a[1] - b[1]);
    const builder = new StepBuilder(maxSteps);
    const picked: [number, number][] = [];
    let lastEnd = -Infinity;

    builder.addStep({
      operation: 'init',
      visualMode: 'intervals',
      array: pairs.flat(),
      intervals: pairs,
      codeLines: L(1),
      variables: { intervals: pairs.length },
      explanation: `Sorted ${pairs.length} interval(s) by earliest finish time.`,
    });

    pairs.forEach(([s, e], idx) => {
      const ok = s >= lastEnd;
      if (ok) {
        picked.push([s, e]);
        lastEnd = e;
      }
      builder.addStep({
        operation: ok ? 'insert' : 'compare',
        visualMode: 'intervals',
        array: picked.flat(),
        intervals: pairs,
        activeIndices: ok ? [idx] : [],
        codeLines: L(4),
        variables: { interval: `[${s},${e}]`, lastEnd, selected: ok, totalPicked: picked.length },
        explanation: ok ? `Selected [${s}, ${e}] (start ${s} >= ${lastEnd === e ? 'prevEnd' : lastEnd}).` : `Skipped [${s}, ${e}] (overlaps with lastEnd ${lastEnd}).`,
        incrementCompare: true,
        incrementWrite: ok,
      });
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'intervals',
      array: picked.flat(),
      intervals: picked,
      sortedIndices: picked.map((_, i) => i),
      codeLines: L(4),
      variables: { maxNonOverlapping: picked.length },
      explanation: `Scheduled ${picked.length} non-overlapping interval(s).`,
    });
    return builder.build(picked.flat());
  },
};

export const huffmanCodingTopic: AlgorithmDefinition = {
  id: 'huffman-coding',
  name: 'Huffman Coding',
  category: 'greedy',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Builds an optimal prefix-free binary code tree by repeatedly merging the two lowest frequencies.',
  shortDescriptionTe: 'రెండు అతి తక్కువ పౌనఃపున్యాలను కలుపుతూ సరైన ప్రిఫిక్స్-రహిత బైనరీ ట్రీని నిర్మిస్తుంది.',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  defaultInput: { array: [5, 9, 12, 13, 16, 45] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 8 }),
  code: code3(
    `pq = MinHeap(frequencies)\nwhile pq.size > 1:\n  a = pq.popMin(); b = pq.popMin()\n  pq.push(a + b)`,
    `import heapq\nwhile len(pq) > 1:\n    a, b = heapq.heappop(pq), heapq.heappop(pq)\n    heapq.heappush(pq, a + b)`,
    `// Merge two smallest frequency nodes until 1 root remains`
  ),
  learning: learn(
    'Huffman Coding assigns shorter bit codes to frequent symbols and longer codes to rare symbols.',
    'Greedy O(n log n) optimal prefix-free compression tree.',
    ['Push all frequencies into a Min-Heap.', 'Repeatedly merge the two smallest nodes into a parent sum node.'],
    ['ZIP / GZIP DEFLATE', 'JPEG & MP3 entropy coding'],
    ['priority-queues', 'binary-trees']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const pq = [...input.array].sort((a, b) => a - b);
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...pq],
      codeLines: L(1),
      variables: { symbols: pq.length },
      explanation: `Initialized Huffman Min-Heap with frequencies [${pq.join(', ')}].`,
    });

    while (pq.length > 1 && builder.canContinue()) {
      const a = pq.shift()!;
      const b = pq.shift()!;
      const sum = a + b;
      pq.push(sum);
      pq.sort((x, y) => x - y);
      builder.addStep({
        operation: 'merge',
        visualMode: 'cells',
        array: [...pq],
        modifiedIndices: [pq.indexOf(sum)],
        codeLines: L(4),
        variables: { left: a, right: b, merged: sum, remaining: pq.length },
        explanation: `Merged two smallest (${a} + ${b} = ${sum}) -> heap: [${pq.join(', ')}].`,
        incrementCompare: true,
        incrementWrite: true,
      });
    }

    const layout = buildBinaryTreeLayout([pq[0]]);
    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: [...pq],
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      sortedIndices: [0],
      codeLines: L(4),
      variables: { rootFrequency: pq[0] },
      explanation: `Huffman tree root built with total frequency ${pq[0]}.`,
    });
    return builder.build(pq);
  },
};

export const whenGreedyFailsTopic: AlgorithmDefinition = {
  id: 'when-greedy-fails',
  name: 'When Greedy Fails',
  category: 'greedy',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Target Amount',
  shortDescription: 'Shows a counterexample (coins [1, 3, 4], amount 6) where Greedy (4+1+1=3) is suboptimal vs DP (3+3=2).',
  shortDescriptionTe: 'నాణేలు [1, 3, 4] తో మొత్తం 6 కోసం Greedy (4+1+1) కంటే DP (3+3) ఎలా మెరుగైనదో చూపుతుంది.',
  complexity: { best: 'O(k)', average: 'O(k)', worst: 'O(k)', space: 'O(1)' },
  defaultInput: { array: [1, 3, 4], target: 6 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 8 }),
  code: code3(
    `// Coins = [1, 3, 4], Target = 6\n// Greedy picks largest <= rem: 4 + 1 + 1 (3 coins)\n// Optimal DP picks: 3 + 3 (2 coins)!`,
    `# Greedy fails when local optimum != global optimum`,
    `// Use Dynamic Programming when greedy choice property does not hold`
  ),
  learning: learn(
    'Greedy works only when the Greedy Choice Property holds. For non-canonical coin systems like [1, 3, 4], taking 4 forces 1+1 instead of 3+3.',
    'Counterexample demonstrating why Dynamic Programming is needed when local choices trap the global optimum.',
    ['Sort coins descending.', 'Greedily subtract largest coin <= remaining.', 'Compare greedy coin count against optimal DP count.'],
    ['Recognizing when to switch from Greedy to DP'],
    ['dp-coin-change', 'interval-scheduling']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const coins = [...input.array].filter((c) => c > 0).sort((a, b) => b - a);
    const amount = Math.max(1, Math.min(30, Math.floor(input.target ?? 6)));
    const builder = new StepBuilder(maxSteps);
    const greedyPicked: number[] = [];
    let rem = amount;

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: coins,
      codeLines: L(1),
      variables: { coins: `[${coins.join(',')}]`, target: amount },
      explanation: `Testing Greedy Coin Change on [${coins.join(', ')}] for amount = ${amount}.`,
    });

    for (const c of coins) {
      while (rem >= c && builder.canContinue()) {
        rem -= c;
        greedyPicked.push(c);
        builder.addStep({
          operation: 'insert',
          visualMode: 'cells',
          array: [...greedyPicked],
          modifiedIndices: [greedyPicked.length - 1],
          codeLines: L(2),
          variables: { pickedCoin: c, remaining: rem, greedyCount: greedyPicked.length },
          explanation: `Greedy picked ${c} -> remaining = ${rem}.`,
          incrementWrite: true,
        });
      }
    }

    // Compute exact optimal DP count for comparison
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    for (let a = 1; a <= amount; a++) {
      for (const c of coins) if (a >= c) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...greedyPicked],
      modifiedIndices: greedyPicked.length > dp[amount] ? greedyPicked.map((_, i) => i) : [],
      codeLines: L(3),
      variables: { greedyCoins: greedyPicked.length, optimalDpCoins: dp[amount], greedyFailed: greedyPicked.length > dp[amount] },
      explanation: greedyPicked.length > dp[amount]
        ? `Greedy failed! Used ${greedyPicked.length} coins [${greedyPicked.join('+')}], whereas optimal DP uses only ${dp[amount]}!`
        : `Greedy matched optimal (${dp[amount]} coins). Try coins [1, 3, 4] with target 6 to see Greedy fail!`,
    });
    return builder.build(greedyPicked);
  },
};

export const GREEDY_ALGORITHMS: AlgorithmDefinition[] = [
  intervalSchedulingTopic,
  huffmanCodingTopic,
  whenGreedyFailsTopic,
];

