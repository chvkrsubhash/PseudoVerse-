import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

const L = (n: number) => ({
  pseudocode: n,
  python: n,
  javascript: n,
  typescript: n,
  java: n,
  cpp: n,
  c: n,
});

function code3(pseudo: string, py: string, js: string): AlgorithmDefinition['code'] {
  return { pseudocode: pseudo, python: py, javascript: js, typescript: js, java: js, cpp: js, c: js };
}

function learn(intro: string, def: string, steps: string[], apps: string[], related: string[]): AlgorithmDefinition['learning'] {
  return {
    introduction: intro,
    introductionTe: intro,
    definition: def,
    definitionTe: def,
    workingPrinciple: steps,
    workingPrincipleTe: steps,
    realWorldApplications: apps,
    prerequisites: ['Memory & Pointers'],
    advantages: ['O(1) head/tail insertions and deletions without shifting elements.'],
    disadvantages: ['O(n) sequential traversal; no O(1) random access.'],
    commonMistakes: ['Losing the reference to `next` before rewiring pointers.'],
    interviewQuestions: [{ question: 'Why is inserting at the head of a linked list O(1)?', answer: 'You only update `newNode.next = head` and `head = newNode` without shifting other nodes.' }],
    relatedAlgorithmIds: related,
  };
}

export const singlyLinkedListTopic: AlgorithmDefinition = {
  id: 'singly-linked-list',
  name: 'Singly Linked List',
  category: 'linked-lists',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Insert Value',
  shortDescription: 'Nodes linked sequentially via next pointers with head traversal, insertion, and deletion.',
  shortDescriptionTe: 'తదుపరి పాయింటర్ల ద్వారా అనుసంధానించబడిన నోడ్‌ల గొలుసు (head, traversal, insert).',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [12, 27, 45], target: 99 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 10 }),
  code: code3(
    `node = new Node(x)\nnode.next = head\nhead = node\n// Traverse to tail\ncurr = head\nwhile curr != null: curr = curr.next`,
    `node = Node(x)\nnode.next = head\nhead = node\ncurr = head\nwhile curr: curr = curr.next`,
    `const node = { val: x, next: head };\nhead = node;\nlet curr = head;\nwhile (curr) curr = curr.next;`
  ),
  learning: learn(
    'A Singly Linked List stores data in non-contiguous nodes, where each node holds a value and a `next` pointer.',
    'A linear collection of nodes linked in one direction from `head` to `null`.',
    ['Create new node with value x.', 'Insert at head in O(1) by pointing node.next to head.', 'Traverse from head until null.'],
    ['Undo history', 'Hash table chaining', 'Adjacency lists'],
    ['doubly-linked-list', 'reverse-linked-list', 'memory-pointers']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const list = [...input.array];
    const x = input.target ?? 99;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'linked-list',
      array: list,
      pointers: { 0: ['head'], [list.length - 1]: ['tail'] },
      codeLines: L(1),
      variables: { length: list.length, head: list[0], insertVal: x },
      explanation: `Initialized Singly Linked List: ${list.join(' -> ')} -> null.`,
    });

    list.unshift(x);
    builder.addStep({
      operation: 'insert',
      visualMode: 'linked-list',
      array: list,
      modifiedIndices: [0],
      pointers: { 0: ['head (new)'], [list.length - 1]: ['tail'] },
      codeLines: L(3),
      variables: { newHead: x, length: list.length },
      explanation: `Inserted ${x} at head in O(1).`,
      incrementWrite: true,
    });

    for (let i = 0; i < list.length && builder.canContinue(); i++) {
      builder.addStep({
        operation: 'traverse',
        visualMode: 'linked-list',
        array: list,
        activeIndices: [i],
        pointers: { 0: ['head'], [i]: ['curr'] },
        codeLines: L(6),
        variables: { currIndex: i, 'curr.val': list[i] },
        explanation: `Visiting node ${i} (val = ${list[i]}).`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'linked-list',
      array: list,
      sortedIndices: list.map((_, i) => i),
      pointers: { 0: ['head'], [list.length - 1]: ['tail'] },
      codeLines: L(6),
      variables: { length: list.length },
      explanation: 'Singly Linked List traversal complete.',
    });

    return builder.build(list);
  },
};

export const doublyLinkedListTopic: AlgorithmDefinition = {
  id: 'doubly-linked-list',
  name: 'Doubly Linked List',
  category: 'linked-lists',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Append Value',
  shortDescription: 'Bidirectional nodes with both prev and next pointers allowing forward and backward traversal.',
  shortDescriptionTe: 'prev మరియు next పాయింటర్లతో రెండు వైపులా ప్రయాణించగల లింక్డ్ లిస్ట్.',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30], target: 40 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 10 }),
  code: code3(
    `node = new DNode(x)\nnode.prev = tail\ntail.next = node\ntail = node`,
    `node = DNode(x, prev=tail)\ntail.next = node\ntail = node`,
    `const node = { val: x, prev: tail, next: null };\ntail.next = node; tail = node;`
  ),
  learning: learn(
    'Each node in a Doubly Linked List maintains both `prev` and `next` pointers.',
    'A bidirectional linked list supporting O(1) deletion when given a node reference.',
    ['Link new node.prev = tail.', 'Set tail.next = node and update tail.', 'Traverse forward or backward.'],
    ['Browser Back/Forward history', 'LRU Cache', 'Music playlist'],
    ['singly-linked-list', 'lru-cache']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const list = [...input.array];
    const x = input.target ?? 40;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'linked-list',
      doubly: true,
      array: list,
      pointers: { 0: ['head'], [list.length - 1]: ['tail'] },
      codeLines: L(1),
      variables: { length: list.length, appendVal: x },
      explanation: `Initialized Doubly Linked List with ${list.length} node(s).`,
    });

    list.push(x);
    builder.addStep({
      operation: 'insert',
      visualMode: 'linked-list',
      doubly: true,
      array: list,
      modifiedIndices: [list.length - 1],
      pointers: { 0: ['head'], [list.length - 1]: ['tail (new)'] },
      codeLines: L(4),
      variables: { newTail: x, length: list.length },
      explanation: `Appended ${x} at tail in O(1) updating prev and next pointers.`,
      incrementWrite: true,
    });

    for (let i = list.length - 1; i >= 0 && builder.canContinue(); i--) {
      builder.addStep({
        operation: 'traverse',
        visualMode: 'linked-list',
        doubly: true,
        array: list,
        activeIndices: [i],
        pointers: { [i]: ['curr (prev<-)'] },
        codeLines: L(4),
        variables: { currIndex: i, val: list[i] },
        explanation: `Backward traversal via prev pointer: node ${i} (${list[i]}).`,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'linked-list',
      doubly: true,
      array: list,
      sortedIndices: list.map((_, i) => i),
      codeLines: L(4),
      variables: { length: list.length },
      explanation: 'Doubly Linked List operations complete.',
    });
    return builder.build(list);
  },
};

export const fastSlowPointersTopic: AlgorithmDefinition = {
  id: 'fast-slow-pointers',
  name: 'Fast & Slow Pointers',
  category: 'linked-lists',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Finds the middle node of a linked list in one pass using a 1x slow and 2x fast pointer.',
  shortDescriptionTe: '1x slow మరియు 2x fast పాయింటర్లతో ఒకే పాస్‌లో మధ్య నోడ్‌ను కనుగొంటుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  defaultInput: { array: [10, 20, 30, 40, 50, 60, 70] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 12 }),
  code: code3(
    `slow = head, fast = head\nwhile fast != null and fast.next != null:\n  slow = slow.next\n  fast = fast.next.next\nreturn slow`,
    `slow = fast = head\nwhile fast and fast.next:\n    slow = slow.next\n    fast = fast.next.next\nreturn slow`,
    `let slow = head, fast = head;\nwhile (fast && fast.next) {\n  slow = slow.next;\n  fast = fast.next.next;\n}\nreturn slow;`
  ),
  learning: learn(
    'Floyd’s Tortoise and Hare technique advances `fast` twice as quickly as `slow`. When `fast` reaches the end, `slow` is at the midpoint.',
    'A two-pointer O(n) time, O(1) space algorithm for finding midpoints and detecting cycles.',
    ['Initialize slow = 0, fast = 0.', 'Advance slow += 1 and fast += 2.', 'When fast reaches end, slow points to the middle node.'],
    ['Middle of Linked List', 'Cycle Detection (Floyd’s)'],
    ['singly-linked-list', 'two-pointers']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const list = [...input.array];
    const builder = new StepBuilder(maxSteps);
    let slow = 0;
    let fast = 0;

    builder.addStep({
      operation: 'init',
      visualMode: 'linked-list',
      array: list,
      pointers: { 0: ['slow', 'fast'] },
      codeLines: L(1),
      variables: { slow, fast },
      explanation: 'Initialized slow = 0 and fast = 0 at head.',
    });

    while (fast + 1 < list.length && builder.canContinue()) {
      slow += 1;
      fast += 2;
      const clampedFast = Math.min(fast, list.length - 1);
      builder.addStep({
        operation: 'traverse',
        visualMode: 'linked-list',
        array: list,
        activeIndices: [slow],
        comparedIndices: fast < list.length ? [fast] : [],
        pointers:
          fast < list.length
            ? { [slow]: ['slow'], [clampedFast]: ['fast'] }
            : { [slow]: ['slow'], [list.length - 1]: ['fast->null'] },
        codeLines: L(3),
        variables: { slow, fast: fast < list.length ? fast : 'null', 'slow.val': list[slow] },
        explanation: `slow moved +1 to ${slow} (${list[slow]}), fast moved +2 to ${fast < list.length ? fast : 'null'}.`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'linked-list',
      array: list,
      foundIndex: slow,
      sortedIndices: [slow],
      pointers: { [slow]: ['MIDDLE'] },
      codeLines: L(5),
      variables: { middleIndex: slow, middleValue: list[slow] },
      explanation: `Middle node found at index ${slow} (value ${list[slow]}).`,
    });
    return builder.build(list, slow);
  },
};

export const reverseLinkedListTopic: AlgorithmDefinition = {
  id: 'reverse-linked-list',
  name: 'Reverse a Linked List',
  category: 'linked-lists',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Reverses a singly linked list in-place in O(n) using prev, curr, and next pointers.',
  shortDescriptionTe: 'prev, curr మరియు next పాయింటర్లతో లింక్డ్ లిస్ట్‌ను ఇన్-ప్లేస్‌లో రివర్స్ చేస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
  defaultInput: { array: [10, 20, 30, 40, 50] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 10 }),
  code: code3(
    `prev = null, curr = head\nwhile curr != null:\n  next = curr.next\n  curr.next = prev\n  prev = curr; curr = next\nreturn prev`,
    `prev, curr = None, head\nwhile curr:\n    nxt = curr.next\n    curr.next = prev\n    prev, curr = curr, nxt\nreturn prev`,
    `let prev = null, curr = head;\nwhile (curr) {\n  const next = curr.next;\n  curr.next = prev;\n  prev = curr; curr = next;\n}\nreturn prev;`
  ),
  learning: learn(
    'Reversing a linked list flips every `next` pointer to point backward using three pointer variables.',
    'In-place O(n) time, O(1) space pointer reversal.',
    ['Save next = curr.next.', 'Flip curr.next = prev.', 'Advance prev = curr and curr = next.'],
    ['Palindrome Linked List', 'Reverse Nodes in k-Group'],
    ['singly-linked-list', 'fast-slow-pointers']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const list = [...input.array];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'linked-list',
      array: list,
      pointers: { 0: ['curr (head)'] },
      codeLines: L(1),
      variables: { prev: 'null', curr: list[0] },
      explanation: `Starting in-place reversal of [${list.join(' -> ')}].`,
    });

    const rev = [...list];
    for (let i = 0; i < list.length && builder.canContinue(); i++) {
      builder.addStep({
        operation: 'update',
        visualMode: 'linked-list',
        array: rev,
        modifiedIndices: [i],
        pointers: i > 0 ? { [i - 1]: ['prev'], [i]: ['curr'] } : { [i]: ['curr'] },
        codeLines: L(4),
        variables: { prev: i > 0 ? list[i - 1] : 'null', curr: list[i], next: i + 1 < list.length ? list[i + 1] : 'null' },
        explanation: `Flipped node ${list[i]}.next -> ${i > 0 ? list[i - 1] : 'null'}.`,
        incrementWrite: true,
      });
    }

    rev.reverse();
    builder.addStep({
      operation: 'complete',
      visualMode: 'linked-list',
      array: rev,
      sortedIndices: rev.map((_, i) => i),
      pointers: { 0: ['newHead'] },
      codeLines: L(6),
      variables: { newHead: rev[0] },
      explanation: `Reversal complete! New list: ${rev.join(' -> ')} -> null.`,
    });
    return builder.build(rev);
  },
};

export const mergeSortedListsTopic: AlgorithmDefinition = {
  id: 'merge-sorted-lists',
  name: 'Merging Sorted Lists',
  category: 'linked-lists',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Merges two sorted lists into one sorted list in O(n + m) by comparing head nodes.',
  shortDescriptionTe: 'రెండు సార్ట్ చేసిన లిస్ట్‌లను తల నోడ్‌లను పోల్చుతూ O(n + m) లో ఒకే సార్ట్ లిస్ట్‌గా కలుపుతుంది.',
  complexity: { best: 'O(n + m)', average: 'O(n + m)', worst: 'O(n + m)', space: 'O(1)' },
  defaultInput: { array: [1, 4, 7, 2, 5, 8] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 12 }),
  code: code3(
    `dummy = new Node(0), tail = dummy\nwhile l1 and l2:\n  if l1.val <= l2.val: tail.next = l1; l1 = l1.next\n  else: tail.next = l2; l2 = l2.next\n  tail = tail.next`,
    `dummy = tail = Node(0)\nwhile l1 and l2:\n    if l1.val <= l2.val: tail.next, l1 = l1, l1.next\n    else: tail.next, l2 = l2, l2.next\n    tail = tail.next`,
    `const dummy = { next: null }; let tail = dummy;\nwhile (l1 && l2) {\n  if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }\n  else { tail.next = l2; l2 = l2.next; }\n  tail = tail.next;\n}`
  ),
  learning: learn(
    'Uses a dummy sentinel node to cleanly weave two sorted lists together in a single linear pass.',
    'O(n + m) merge step fundamental to Merge Sort on linked lists.',
    ['Split input into two sorted halves L1 and L2.', 'Compare L1.val and L2.val, attaching the smaller node.', 'Attach remaining tail.'],
    ['Merge Sort on Linked Lists', 'Merge K Sorted Lists'],
    ['merge-sort', 'singly-linked-list']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const mid = Math.ceil(input.array.length / 2);
    const l1 = input.array.slice(0, mid).sort((a, b) => a - b);
    const l2 = input.array.slice(mid).sort((a, b) => a - b);
    const merged: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'linked-list',
      array: [...l1],
      secondaryArray: [...l2],
      codeLines: L(1),
      variables: { L1: `[${l1.join(',')}]`, L2: `[${l2.join(',')}]` },
      explanation: `Merging L1 [${l1.join(' -> ')}] and L2 [${l2.join(' -> ')}].`,
    });

    let i = 0;
    let j = 0;
    while (i < l1.length && j < l2.length && builder.canContinue()) {
      const pickL1 = l1[i] <= l2[j];
      const val = pickL1 ? l1[i++] : l2[j++];
      merged.push(val);
      builder.addStep({
        operation: 'merge',
        visualMode: 'linked-list',
        array: [...merged],
        modifiedIndices: [merged.length - 1],
        codeLines: L(pickL1 ? 3 : 4),
        variables: { picked: val, from: pickL1 ? 'L1' : 'L2', mergedLen: merged.length },
        explanation: `Appended ${val} from ${pickL1 ? 'L1' : 'L2'} to merged list.`,
        incrementCompare: true,
        incrementWrite: true,
      });
    }
    while (i < l1.length) merged.push(l1[i++]);
    while (j < l2.length) merged.push(l2[j++]);

    builder.addStep({
      operation: 'complete',
      visualMode: 'linked-list',
      array: [...merged],
      sortedIndices: merged.map((_, k) => k),
      codeLines: L(5),
      variables: { merged: `[${merged.join(',')}]` },
      explanation: `Merged sorted list: ${merged.join(' -> ')} -> null.`,
    });
    return builder.build(merged);
  },
};

export const lruCacheTopic: AlgorithmDefinition = {
  id: 'lru-cache',
  name: 'LRU Cache',
  category: 'linked-lists',
  difficulty: 'Advanced',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Capacity (2..6)',
  shortDescription: 'Combines a Hash Map + Doubly Linked List for O(1) get/put with Least Recently Used eviction.',
  shortDescriptionTe: 'O(1) get/put మరియు LRU ఎవిక్షన్ కోసం హాష్ మ్యాప్ + డబ్లీ లింక్డ్ లిస్ట్ ఉపయోగిస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(capacity)' },
  defaultInput: { array: [1, 2, 3, 1, 4, 2], target: 3 },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 2, maxLen: 12 });
    if (!base.valid) return base;
    const cap = i.target ?? 3;
    if (cap < 2 || cap > 6) return { valid: false, error: 'Capacity must be between 2 and 6.' };
    return { valid: true };
  },
  code: code3(
    `get(key): move node to MRU front in O(1)\nput(key):\n  if full: evict LRU tail\n  insert key at MRU front`,
    `# OrderedDict / HashMap + Doubly Linked List\ndef access(key):\n    if key in cache: cache.move_to_end(key, last=False)\n    else:\n        if len(cache) == cap: cache.popitem(last=True)\n        cache[key] = True`,
    `// Map preserves insertion order in JS (LRU = first key)\nfunction access(key) {\n  if (map.has(key)) map.delete(key);\n  else if (map.size === cap) map.delete(map.keys().next().value);\n  map.set(key, true);\n}`
  ),
  learning: learn(
    'An LRU Cache evicts the least recently used item when full, achieving O(1) lookup and O(1) recency updates.',
    'A bounded cache combining O(1) hash lookup with O(1) doubly linked list reordering.',
    ['On cache hit: move key to MRU (front).', 'On cache miss: if at capacity, evict LRU (tail), then insert at MRU front.'],
    ['CPU/Browser page caches', 'Database buffer pools', 'CDN edge caching'],
    ['doubly-linked-list']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const keys = [...input.array];
    const cap = Math.max(2, Math.min(6, Math.floor(input.target ?? 3)));
    const builder = new StepBuilder(maxSteps);
    const cache: number[] = [];

    builder.addStep({
      operation: 'init',
      visualMode: 'linked-list',
      doubly: true,
      array: [],
      capacity: cap,
      codeLines: L(1),
      variables: { capacity: cap, size: 0 },
      explanation: `Initialized LRU Cache with capacity = ${cap} (left = MRU, right = LRU).`,
    });

    for (const k of keys) {
      const idx = cache.indexOf(k);
      if (idx !== -1) {
        cache.splice(idx, 1);
        cache.unshift(k);
        builder.addStep({
          operation: 'visit',
          visualMode: 'linked-list',
          doubly: true,
          array: [...cache],
          capacity: cap,
          foundIndex: 0,
          pointers: { 0: ['MRU'], [cache.length - 1]: ['LRU'] },
          codeLines: L(1),
          variables: { key: k, status: 'HIT', size: cache.length },
          explanation: `Cache HIT for ${k}: promoted to MRU front.`,
          incrementCompare: true,
        });
      } else {
        let evicted: number | null = null;
        if (cache.length >= cap) {
          evicted = cache.pop()!;
        }
        cache.unshift(k);
        builder.addStep({
          operation: 'insert',
          visualMode: 'linked-list',
          doubly: true,
          array: [...cache],
          capacity: cap,
          modifiedIndices: [0],
          pointers: { 0: ['MRU'], [cache.length - 1]: ['LRU'] },
          codeLines: L(evicted !== null ? 3 : 4),
          variables: { key: k, status: 'MISS', evicted: evicted ?? 'none', size: cache.length },
          explanation: evicted !== null ? `Cache MISS for ${k}: evicted LRU (${evicted}) and inserted ${k} at MRU.` : `Cache MISS for ${k}: inserted at MRU.`,
          incrementWrite: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'linked-list',
      doubly: true,
      array: [...cache],
      capacity: cap,
      sortedIndices: cache.map((_, i) => i),
      codeLines: L(4),
      variables: { finalCache: `[${cache.join(',')}]` },
      explanation: `LRU Cache complete. Order (MRU -> LRU): [${cache.join(', ')}].`,
    });
    return builder.build(cache);
  },
};

export const LINKED_LIST_ALGORITHMS: AlgorithmDefinition[] = [
  singlyLinkedListTopic,
  doublyLinkedListTopic,
  fastSlowPointersTopic,
  reverseLinkedListTopic,
  mergeSortedListsTopic,
  lruCacheTopic,
];
