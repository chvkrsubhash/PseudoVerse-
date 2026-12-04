import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';
import { L, buildBinaryTreeLayout, code3, learn } from './helpers';

export const binaryHeapsTopic: AlgorithmDefinition = {
  id: 'binary-heaps',
  name: 'Binary Heaps (Min-Heap)',
  category: 'heaps',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Push Value',
  shortDescription: 'Complete binary tree stored in an array where every parent <= children, supporting O(log n) sift-up.',
  shortDescriptionTe: 'ప్రతి తల్లి నోడ్ పిల్లల కంటే చిన్నదిగా ఉంటూ O(log n) లో sift-up చేసే కంప్లీట్ బైనరీ ట్రీ.',
  complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30, 40, 50], target: 5 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 14 }),
  code: code3(
    `heap.append(x)\ni = len(heap) - 1\nwhile i > 0 and heap[i] < heap[(i - 1) // 2]:\n  swap(heap[i], heap[(i - 1) // 2])\n  i = (i - 1) // 2`,
    `heap.append(x)\ni = len(heap) - 1\nwhile i > 0 and heap[i] < heap[(i - 1) // 2]:\n    heap[i], heap[(i - 1) // 2] = heap[(i - 1) // 2], heap[i]\n    i = (i - 1) // 2`,
    `heap.push(x);\nlet i = heap.length - 1;\nwhile (i > 0 && heap[i] < heap[(i - 1) >> 1]) {\n  [heap[i], heap[(i - 1) >> 1]] = [heap[(i - 1) >> 1], heap[i]];\n  i = (i - 1) >> 1;\n}`
  ),
  learning: learn(
    'A Binary Min-Heap maintains the smallest element at index 0 using compact array indexing: parent = (i - 1) // 2.',
    'A complete binary tree satisfying the heap-order property.',
    ['Append new element at the end.', 'Sift up while smaller than parent.'],
    ['Priority Queues', "Dijkstra's Algorithm", 'Task schedulers'],
    ['building-heap', 'priority-queues', 'heap-sort']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const heap = [...input.array].sort((a, b) => a - b);
    const x = input.target ?? 5;
    const builder = new StepBuilder(maxSteps);

    const initLayout = buildBinaryTreeLayout(heap);
    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: [...heap],
      graphNodes: initLayout.nodes,
      graphEdges: initLayout.edges,
      codeLines: L(1),
      variables: { min: heap[0], pushValue: x },
      explanation: `Initialized Min-Heap [${heap.join(', ')}]. Pushing ${x}.`,
    });

    heap.push(x);
    let i = heap.length - 1;
    let layout = buildBinaryTreeLayout(heap);
    builder.addStep({
      operation: 'insert',
      visualMode: 'tree',
      array: [...heap],
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      modifiedIndices: [i],
      codeLines: L(1),
      variables: { insertedAt: i, val: x },
      explanation: `Appended ${x} at index ${i}.`,
      incrementWrite: true,
    });

    while (i > 0 && builder.canContinue()) {
      const p = Math.floor((i - 1) / 2);
      if (heap[i] < heap[p]) {
        [heap[i], heap[p]] = [heap[p], heap[i]];
        layout = buildBinaryTreeLayout(heap);
        builder.addStep({
          operation: 'swap',
          visualMode: 'tree',
          array: [...heap],
          graphNodes: layout.nodes,
          graphEdges: layout.edges,
          modifiedIndices: [i, p],
          codeLines: L(4),
          variables: { siftedTo: p, val: heap[p], swappedWith: heap[i] },
          explanation: `Sifted ${heap[p]} up: swapped index ${i} with parent ${p}.`,
          incrementCompare: true,
          incrementSwap: true,
        });
        i = p;
      } else break;
    }

    layout = buildBinaryTreeLayout(heap);
    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: [...heap],
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      sortedIndices: [0],
      codeLines: L(5),
      variables: { newMin: heap[0] },
      explanation: `Min-Heap property restored! Minimum is ${heap[0]}.`,
    });
    return builder.build(heap);
  },
};

export const buildingHeapTopic: AlgorithmDefinition = {
  id: 'building-heap',
  name: 'Building a Heap (Heapify)',
  category: 'heaps',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Converts an arbitrary array into a valid Max-Heap in O(n) time via bottom-up sift-down.',
  shortDescriptionTe: 'bottom-up sift-down ద్వారా సాధారణ జాబితాను O(n) సమయంలో Max-Heap గా మారుస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  defaultInput: { array: [4, 10, 3, 5, 1, 8, 7] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 15 }),
  code: code3(
    `for i = floor(n/2) - 1 down to 0:\n  siftDown(arr, n, i)`,
    `for i in range(len(arr) // 2 - 1, -1, -1):\n    sift_down(arr, len(arr), i)`,
    `for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--)\n  siftDown(arr, arr.length, i);`
  ),
  learning: learn(
    'Floyd’s bottom-up heapify builds a heap in linear O(n) time rather than O(n log n) because most nodes are near the leaves.',
    'O(n) bottom-up heap construction.',
    ['Skip leaf nodes (indices >= n/2).', 'Sift down each internal node from n/2 - 1 down to 0.'],
    ['Heap Sort Phase 1', 'Batch priority queue initialization'],
    ['binary-heaps', 'heap-sort']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const n = arr.length;
    const builder = new StepBuilder(maxSteps);

    let layout = buildBinaryTreeLayout(arr);
    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: [...arr],
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      codeLines: L(1),
      variables: { n, firstInternal: Math.floor(n / 2) - 1 },
      explanation: `Building Max-Heap bottom-up from [${arr.join(', ')}].`,
    });

    function siftDown(i: number) {
      let largest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && arr[l] > arr[largest]) largest = l;
      if (r < n && arr[r] > arr[largest]) largest = r;
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        layout = buildBinaryTreeLayout(arr);
        builder.addStep({
          operation: 'swap',
          visualMode: 'tree',
          array: [...arr],
          graphNodes: layout.nodes,
          graphEdges: layout.edges,
          modifiedIndices: [i, largest],
          codeLines: L(2),
          variables: { sifted: i, swappedWith: largest },
          explanation: `Sifted down: swapped index ${i} and ${largest}.`,
          incrementCompare: true,
          incrementSwap: true,
        });
        siftDown(largest);
      }
    }

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(i);

    layout = buildBinaryTreeLayout(arr);
    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: [...arr],
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      sortedIndices: [0],
      codeLines: L(2),
      variables: { maxRoot: arr[0] },
      explanation: `Max-Heap built in O(n)! Root = ${arr[0]}.`,
    });
    return builder.build(arr);
  },
};

export const priorityQueuesTopic: AlgorithmDefinition = {
  id: 'priority-queues',
  name: 'Priority Queues',
  category: 'heaps',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Abstract data type always dequeuing the highest-priority (min or max) element first.',
  shortDescriptionTe: 'ఎల్లప్పుడూ అత్యధిక ప్రాధాన్యత గల మూలకాన్ని ముందుగా బయటకు తీసే ప్రయారిటీ క్యూ.',
  complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' },
  defaultInput: { array: [30, 10, 50, 20, 40] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 12 }),
  code: code3(
    `pq.push(x) // O(log n)\npq.popMin() // O(log n)`,
    `import heapq\nfor x in arr: heapq.heappush(pq, x)\nwhile pq: out.append(heapq.heappop(pq))`,
    `// Min-Priority Queue extracts smallest priority first`
  ),
  learning: learn(
    'Unlike FIFO queues, a Priority Queue orders elements by priority key using a binary heap.',
    'Heap-backed queue always serving the highest-priority item in O(log n).',
    ['Enqueue all elements into Min-Priority Queue.', 'Extract elements in ascending priority order.'],
    ['OS process scheduling', 'Dijkstra shortest paths', 'Event-driven simulation'],
    ['binary-heaps', 'top-k-problems']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const pq: number[] = [];
    const out: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [],
      codeLines: L(1),
      variables: { size: 0 },
      explanation: 'Initialized empty Min-Priority Queue.',
    });

    for (const x of input.array) {
      pq.push(x);
      pq.sort((a, b) => a - b);
      builder.addStep({
        operation: 'enqueue',
        visualMode: 'cells',
        array: [...pq],
        pointers: { 0: ['min'] },
        codeLines: L(1),
        variables: { pushed: x, topPriority: pq[0] },
        explanation: `Enqueued ${x} -> highest priority (min) is ${pq[0]}.`,
        incrementWrite: true,
      });
    }

    while (pq.length > 0 && builder.canContinue()) {
      const popped = pq.shift()!;
      out.push(popped);
      builder.addStep({
        operation: 'dequeue',
        visualMode: 'cells',
        array: [...pq],
        secondaryArray: [...out],
        codeLines: L(2),
        variables: { dequeued: popped, extracted: `[${out.join(',')}]` },
        explanation: `Dequeued ${popped}. Extracted order: [${out.join(', ')}].`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...out],
      sortedIndices: out.map((_, i) => i),
      codeLines: L(2),
      variables: { sortedOrder: `[${out.join(',')}]` },
      explanation: `Priority Queue drained in order: [${out.join(', ')}].`,
    });
    return builder.build(out);
  },
};

export const topKTopic: AlgorithmDefinition = {
  id: 'top-k-problems',
  name: 'Top-K Elements',
  category: 'heaps',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'K (1..6)',
  shortDescription: 'Finds the K largest elements in O(n log k) by maintaining a size-K Min-Heap.',
  shortDescriptionTe: 'పరిమాణం K గల Min-Heap తో O(n log k) సమయంలో అతిపెద్ద K మూలకాలను కనుగొంటుంది.',
  complexity: { best: 'O(n log k)', average: 'O(n log k)', worst: 'O(n log k)', space: 'O(k)' },
  defaultInput: { array: [3, 1, 5, 12, 2, 11, 7], target: 3 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 15 }),
  code: code3(
    `for x in arr:\n  minHeap.push(x)\n  if minHeap.size > k: minHeap.popMin()`,
    `import heapq\nh = []\nfor x in arr:\n    heapq.heappush(h, x)\n    if len(h) > k: heapq.heappop(h)`,
    `// Maintain size-K Min-Heap: root is the K-th largest!`
  ),
  learning: learn(
    'Maintaining a Min-Heap of size K evicts the smallest element whenever size exceeds K, leaving the K largest items.',
    'O(n log k) streaming Top-K selection.',
    ['Push each element into Min-Heap.', 'If size > K, pop minimum.', 'Remaining K elements are the Top-K largest.'],
    ['Leaderboards', 'Trending search queries', 'K-th Largest Element'],
    ['binary-heaps', 'priority-queues']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const k = Math.max(1, Math.min(6, Math.floor(input.target ?? 3)));
    const heap: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [],
      capacity: k,
      codeLines: L(1),
      variables: { k },
      explanation: `Finding Top-${k} largest elements using a size-${k} Min-Heap.`,
    });

    for (const x of input.array) {
      heap.push(x);
      heap.sort((a, b) => a - b);
      let popped: number | null = null;
      if (heap.length > k) popped = heap.shift()!;
      builder.addStep({
        operation: popped !== null ? 'pop' : 'push',
        visualMode: 'cells',
        array: [...heap],
        capacity: k,
        pointers: { 0: ['k-th'] },
        codeLines: L(popped !== null ? 3 : 2),
        variables: { x, evicted: popped ?? 'none', heap: `[${heap.join(',')}]` },
        explanation: popped !== null ? `Pushed ${x}, evicted ${popped} -> Top-${k}: [${heap.join(', ')}].` : `Pushed ${x} into Top-${k} heap.`,
        incrementCompare: true,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...heap],
      capacity: k,
      sortedIndices: heap.map((_, i) => i),
      codeLines: L(3),
      variables: { topK: `[${heap.join(',')}]` },
      explanation: `Top-${k} largest elements: [${heap.join(', ')}].`,
    });
    return builder.build(heap);
  },
};

export const medianStreamTopic: AlgorithmDefinition = {
  id: 'median-stream',
  name: 'Median of a Stream',
  category: 'heaps',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Tracks running median in O(log n) per number using a Max-Heap (left half) and Min-Heap (right half).',
  shortDescriptionTe: 'Max-Heap మరియు Min-Heap లతో ప్రవాహంలోని మధ్యస్థాన్ని (median) O(log n) లో లెక్కిస్తుంది.',
  complexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' },
  defaultInput: { array: [5, 15, 1, 3, 8, 7] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 12 }),
  code: code3(
    `addNum(x):\n  loMaxHeap.push(x)\n  hiMinHeap.push(loMaxHeap.popMax())\n  if hiMinHeap.size > loMaxHeap.size:\n    loMaxHeap.push(hiMinHeap.popMin())`,
    `# Two heaps balance lower half (Max-Heap) and upper half (Min-Heap)`,
    `// Running median = lo.top() or (lo.top() + hi.top()) / 2`
  ),
  learning: learn(
    'Two balanced heaps split the stream into lower and upper halves so the median is always at the heap roots.',
    'Dual-heap streaming median in O(log n) per insertion and O(1) median query.',
    ['Insert into Max-Heap, balance into Min-Heap.', 'Keep sizes balanced within 1.', 'Compute median from heap roots.'],
    ['Real-time latency percentiles', 'Streaming analytics'],
    ['binary-heaps', 'priority-queues']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const lo: number[] = [];
    const hi: number[] = [];
    const medians: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [],
      codeLines: L(1),
      variables: { lo: '[]', hi: '[]' },
      explanation: 'Initialized Dual-Heap Running Median tracker.',
    });

    for (const x of input.array) {
      lo.push(x);
      lo.sort((a, b) => b - a);
      hi.push(lo.shift()!);
      hi.sort((a, b) => a - b);
      if (hi.length > lo.length) {
        lo.push(hi.shift()!);
        lo.sort((a, b) => b - a);
      }
      const med = lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2;
      medians.push(med);
      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: [...lo.slice().reverse(), ...hi],
        secondaryArray: [...medians],
        activeIndices: [lo.length - 1],
        codeLines: L(5),
        variables: { added: x, loMax: lo[0], hiMin: hi[0] ?? null, median: med },
        explanation: `Added ${x} -> running median = ${med}.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...lo.slice().reverse(), ...hi],
      secondaryArray: [...medians],
      sortedIndices: medians.map((_, i) => i),
      codeLines: L(5),
      variables: { finalMedian: medians[medians.length - 1] },
      explanation: `Stream complete! Final median = ${medians[medians.length - 1]}.`,
    });
    return builder.build(medians);
  },
};

export const heapSortTopic: AlgorithmDefinition = {
  id: 'heap-sort',
  name: 'Heap Sort',
  category: 'heaps',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Builds a Max-Heap in O(n) and repeatedly swaps the root max to the sorted end in O(n log n).',
  shortDescriptionTe: 'Max-Heap నిర్మించి, అతిపెద్ద మూలకాన్ని చివరకు మారుస్తూ O(n log n) లో సార్ట్ చేస్తుంది.',
  complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false, inPlace: true },
  defaultInput: { array: [12, 11, 13, 5, 6, 7] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 30 }),
  code: code3(
    `buildMaxHeap(arr)\nfor end = n - 1 down to 1:\n  swap(arr[0], arr[end])\n  siftDown(arr, end, 0)`,
    `# Build Max-Heap, then extract max to end\nfor end in range(n - 1, 0, -1):\n    arr[0], arr[end] = arr[end], arr[0]\n    sift_down(arr, end, 0)`,
    `buildMaxHeap(arr);\nfor (let end = n - 1; end > 0; end--) {\n  [arr[0], arr[end]] = [arr[end], arr[0]];\n  siftDown(arr, end, 0);\n}`
  ),
  learning: learn(
    'Heap Sort combines O(n log n) worst-case time with O(1) in-place auxiliary memory.',
    'In-place comparison sort using a Max-Heap.',
    ['Build Max-Heap.', 'Swap arr[0] with arr[end].', 'Sift down root within [0..end-1].'],
    ['Introsort fallback', 'Memory-constrained embedded sorting'],
    ['building-heap', 'quick-sort', 'merge-sort']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const n = arr.length;
    const sorted = new Set<number>();
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'bars',
      array: arr,
      codeLines: L(1),
      variables: { n },
      explanation: `Initialized Heap Sort with ${n} element(s).`,
    });

    function siftDown(size: number, i: number) {
      let largest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < size && arr[l] > arr[largest]) largest = l;
      if (r < size && arr[r] > arr[largest]) largest = r;
      if (largest !== i && builder.canContinue()) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        builder.addStep({
          operation: 'swap',
          visualMode: 'bars',
          array: arr,
          modifiedIndices: [i, largest],
          sortedIndices: Array.from(sorted),
          codeLines: L(4),
          variables: { size, i, largest },
          explanation: `Heapify swap: arr[${i}] and arr[${largest}].`,
          incrementCompare: true,
          incrementSwap: true,
        });
        siftDown(size, largest);
      }
    }

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(n, i);

    for (let end = n - 1; end > 0 && builder.canContinue(); end--) {
      [arr[0], arr[end]] = [arr[end], arr[0]];
      sorted.add(end);
      builder.addStep({
        operation: 'swap',
        visualMode: 'bars',
        array: arr,
        modifiedIndices: [0, end],
        sortedIndices: Array.from(sorted),
        codeLines: L(3),
        variables: { extractedMax: arr[end], placedAt: end },
        explanation: `Moved max ${arr[end]} to sorted position ${end}.`,
        incrementSwap: true,
      });
      siftDown(end, 0);
    }

    sorted.add(0);
    builder.addStep({
      operation: 'complete',
      visualMode: 'bars',
      array: arr,
      sortedIndices: arr.map((_, i) => i),
      codeLines: L(4),
      variables: { n },
      explanation: 'Heap Sort complete!',
    });
    return builder.build(arr);
  },
};

export const HEAPS_ALGORITHMS: AlgorithmDefinition[] = [
  binaryHeapsTopic,
  buildingHeapTopic,
  priorityQueuesTopic,
  topKTopic,
  medianStreamTopic,
  heapSortTopic,
];

