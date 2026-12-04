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
    prerequisites: ['Arrays or Linked Lists'],
    advantages: ['O(1) push/pop/enqueue/dequeue operations.'],
    disadvantages: ['Restricted access (only top or front/rear endpoints).'],
    commonMistakes: ['Popping or peeking from an empty stack/queue without checking `isEmpty()`.'],
    interviewQuestions: [{ question: 'What is the difference between a Stack and a Queue?', answer: 'A Stack is LIFO (Last-In, First-Out) while a Queue is FIFO (First-In, First-Out).' }],
    relatedAlgorithmIds: related,
  };
}

export const stacksTopic: AlgorithmDefinition = {
  id: 'stacks',
  name: 'Stacks (LIFO)',
  category: 'stacks-queues',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Last-In, First-Out container supporting O(1) Push, Pop, Top, Size, and Empty operations.',
  shortDescriptionTe: 'O(1) Push, Pop, Top ఆపరేషన్లకు మద్దతు ఇచ్చే Last-In, First-Out (LIFO) స్టాక్.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30, 40] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 10 }),
  code: code3(
    `push(x): stack.append(x)\npop(): return stack.pop()\ntop(): return stack[last]`,
    `stack = []\nstack.append(x)  # Push\nstack.pop()      # Pop`,
    `const stack = [];\nstack.push(x);   // Push\nstack.pop();     // Pop`
  ),
  learning: learn(
    'A Stack follows Last-In, First-Out (LIFO): the most recently pushed element is the first one popped.',
    'A linear LIFO data structure with O(1) push, pop, and peek at the `top`.',
    ['Push each element onto the top.', 'Inspect top() in O(1).', 'Pop from top in LIFO order.'],
    ['Function call stack', 'Undo/Redo', 'Expression evaluation'],
    ['balanced-brackets', 'monotonic-stack', 'recursion']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const items = [...input.array];
    const stack: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'stack',
      array: [],
      codeLines: L(1),
      variables: { size: 0, empty: true },
      explanation: 'Initialized empty LIFO Stack.',
    });

    for (const val of items) {
      stack.push(val);
      builder.addStep({
        operation: 'push',
        visualMode: 'stack',
        array: [...stack],
        activeIndices: [stack.length - 1],
        codeLines: L(1),
        variables: { pushed: val, top: val, size: stack.length, empty: false },
        explanation: `Push(${val}) -> top is now ${val} (size = ${stack.length}).`,
        incrementWrite: true,
      });
    }

    if (stack.length > 0) {
      const popped = stack.pop()!;
      builder.addStep({
        operation: 'pop',
        visualMode: 'stack',
        array: [...stack],
        activeIndices: stack.length > 0 ? [stack.length - 1] : [],
        codeLines: L(2),
        variables: { popped, top: stack[stack.length - 1] ?? null, size: stack.length },
        explanation: `Pop() -> removed ${popped} from top.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'stack',
      array: [...stack],
      sortedIndices: stack.map((_, i) => i),
      codeLines: L(3),
      variables: { top: stack[stack.length - 1] ?? null, size: stack.length },
      explanation: `Stack operations complete. Remaining size = ${stack.length}.`,
    });
    return builder.build(stack);
  },
};

export const balancedBracketsTopic: AlgorithmDefinition = {
  id: 'balanced-brackets',
  name: 'Balanced Brackets',
  category: 'stacks-queues',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresText: true,
  shortDescription: 'Validates matching (), [], and {} brackets in O(n) using a character stack.',
  shortDescriptionTe: 'క్యారెక్టర్ స్టాక్ ఉపయోగించి O(n) లో (), [], {} బ్రాకెట్లు సరిపోలుతున్నాయో లేదో తనిఖీ చేస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [], text: '{[()()]}' },
  validateInput: (i) => {
    if (!i.text || !/^[()[\]{}]+$/.test(i.text.trim())) {
      return { valid: false, error: 'Enter a string containing only (), [], and {} characters.' };
    }
    return { valid: true };
  },
  code: code3(
    `for ch in expr:\n  if ch in "([{": push(ch)\n  else if stack.empty() or not match(pop(), ch): return false\nreturn stack.empty()`,
    `for ch in s:\n    if ch in "([{": stack.append(ch)\n    elif not stack or pairs[stack.pop()] != ch: return False\nreturn not stack`,
    `for (const ch of s) {\n  if ("([{".includes(ch)) stack.push(ch);\n  else if (pairs[stack.pop()] !== ch) return false;\n}\nreturn stack.length === 0;`
  ),
  learning: learn(
    'Every closing bracket must match the most recent unmatched opening bracket—making a Stack the ideal structure.',
    'O(n) syntax validation using LIFO bracket matching.',
    ['Push opening brackets onto stack.', 'On closing bracket, pop and verify pair.', 'Valid iff stack is empty at the end.'],
    ['Compiler syntax checking', 'IDE bracket matching', 'JSON/HTML validators'],
    ['stacks', 'monotonic-stack']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const expr = (input.text ?? '{[()()]}').trim().slice(0, 20);
    const stack: string[] = [];
    const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'stack',
      array: [],
      labels: [],
      codeLines: L(1),
      variables: { expression: expr, stackSize: 0 },
      explanation: `Checking balanced brackets for "${expr}".`,
    });

    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (pairs[ch]) {
        stack.push(ch);
        builder.addStep({
          operation: 'push',
          visualMode: 'stack',
          array: stack.map((c) => c.charCodeAt(0)),
          labels: [...stack],
          activeIndices: [stack.length - 1],
          codeLines: L(2),
          variables: { index: i, char: ch, action: 'push' },
          explanation: `Index ${i} ('${ch}'): opening bracket -> pushed onto stack.`,
          incrementWrite: true,
        });
      } else {
        const top = stack.pop();
        const ok = top !== undefined && pairs[top] === ch;
        builder.addStep({
          operation: ok ? 'pop' : 'mark',
          visualMode: 'stack',
          array: stack.map((c) => c.charCodeAt(0)),
          labels: [...stack],
          codeLines: L(3),
          variables: { index: i, char: ch, popped: top ?? 'empty', matched: ok },
          explanation: ok
            ? `Index ${i} ('${ch}'): matches popped '${top}'.`
            : `Mismatch at index ${i} ('${ch}')!`,
          incrementCompare: true,
        });
        if (!ok) return builder.build([], -1);
      }
    }

    const balanced = stack.length === 0;
    builder.addStep({
      operation: 'complete',
      visualMode: 'stack',
      array: stack.map((c) => c.charCodeAt(0)),
      labels: [...stack],
      sortedIndices: balanced ? [] : [0],
      codeLines: L(4),
      variables: { balanced, remainingStack: stack.length },
      explanation: balanced ? 'Expression is BALANCED!' : 'Expression is NOT balanced (unclosed brackets remain).',
    });
    return builder.build([], balanced ? 1 : -1);
  },
};

export const queuesTopic: AlgorithmDefinition = {
  id: 'queues',
  name: 'Queues (FIFO)',
  category: 'stacks-queues',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'First-In, First-Out container supporting enqueue at rear and dequeue from front.',
  shortDescriptionTe: 'వెనుక నుండి enqueue మరియు ముందు నుండి dequeue చేసే First-In, First-Out (FIFO) క్యూ.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' },
  defaultInput: { array: [15, 25, 35, 45] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 10 }),
  code: code3(
    `enqueue(x): queue.append(x)\ndequeue(): return queue.popFront()`,
    `from collections import deque\nq = deque()\nq.append(x)    # Enqueue\nq.popleft()    # Dequeue`,
    `const q = [];\nq.push(x);     // Enqueue\nq.shift();     // Dequeue`
  ),
  learning: learn(
    'A Queue processes items in First-In, First-Out (FIFO) order—just like a ticket line.',
    'A linear FIFO container where insertions happen at `rear` and removals at `front`.',
    ['Enqueue elements at rear.', 'Dequeue oldest element from front.'],
    ['BFS traversal', 'Task scheduling', 'Print spoolers'],
    ['circular-buffer', 'deques', 'stacks']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const items = [...input.array];
    const q: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'queue',
      array: [],
      codeLines: L(1),
      variables: { size: 0 },
      explanation: 'Initialized empty FIFO Queue.',
    });

    for (const val of items) {
      q.push(val);
      builder.addStep({
        operation: 'enqueue',
        visualMode: 'queue',
        array: [...q],
        modifiedIndices: [q.length - 1],
        pointers: { 0: ['front'], [q.length - 1]: ['rear'] },
        codeLines: L(1),
        variables: { enqueued: val, front: q[0], rear: val, size: q.length },
        explanation: `Enqueue(${val}) at rear.`,
        incrementWrite: true,
      });
    }

    if (q.length > 0) {
      const out = q.shift()!;
      builder.addStep({
        operation: 'dequeue',
        visualMode: 'queue',
        array: [...q],
        pointers: q.length > 0 ? { 0: ['front'], [q.length - 1]: ['rear'] } : {},
        codeLines: L(2),
        variables: { dequeued: out, front: q[0] ?? null, size: q.length },
        explanation: `Dequeue() -> removed ${out} from front.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'queue',
      array: [...q],
      sortedIndices: q.map((_, i) => i),
      codeLines: L(2),
      variables: { size: q.length },
      explanation: `Queue complete. Remaining elements: [${q.join(', ')}].`,
    });
    return builder.build(q);
  },
};

export const circularBufferTopic: AlgorithmDefinition = {
  id: 'circular-buffer',
  name: 'Circular Buffer',
  category: 'stacks-queues',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Capacity (3..8)',
  shortDescription: 'Fixed-size ring queue wrapping front and rear indices modulo capacity in O(1).',
  shortDescriptionTe: 'మాడ్యులో సామర్థ్యంతో front మరియు rear సూచికలను చుట్టే స్థిర-పరిమాణ రింగ్ క్యూ.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(capacity)' },
  defaultInput: { array: [10, 20, 30, 40, 50], target: 4 },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 2, maxLen: 10 });
    if (!base.valid) return base;
    const cap = i.target ?? 4;
    if (cap < 3 || cap > 8) return { valid: false, error: 'Capacity must be between 3 and 8.' };
    return { valid: true };
  },
  code: code3(
    `rear = (rear + 1) % cap\nbuf[rear] = x\nfront = (front + 1) % cap`,
    `rear = (rear + 1) % cap\nbuf[rear] = x\nfront = (front + 1) % cap`,
    `rear = (rear + 1) % cap;\nbuf[rear] = x;\nfront = (front + 1) % cap;`
  ),
  learning: learn(
    'A Circular Buffer reuses freed slots at the start of a fixed array using modulo arithmetic `(idx + 1) % capacity`.',
    'A fixed-capacity FIFO ring buffer with O(1) wrap-around.',
    ['Enqueue using (rear + 1) % cap.', 'Dequeue using (front + 1) % cap when full to make room.'],
    ['Audio/Video streaming', 'Network packet buffers', 'Keyboard input buffers'],
    ['queues', 'deques']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const cap = Math.max(3, Math.min(8, Math.floor(input.target ?? 4)));
    const buf = new Array(cap).fill(0);
    let front = 0;
    let rear = -1;
    let size = 0;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'queue',
      array: [...buf],
      capacity: cap,
      codeLines: L(1),
      variables: { capacity: cap, front, rear, size },
      explanation: `Initialized Circular Buffer of capacity ${cap}.`,
    });

    for (const val of input.array) {
      if (size === cap) {
        const old = buf[front];
        buf[front] = 0;
        front = (front + 1) % cap;
        size--;
        builder.addStep({
          operation: 'dequeue',
          visualMode: 'queue',
          array: [...buf],
          capacity: cap,
          pointers: { [front]: ['front'], [rear]: ['rear'] },
          codeLines: L(3),
          variables: { dequeued: old, front, rear, size },
          explanation: `Buffer full -> dequeued ${old}, front wrapped to ${front}.`,
        });
      }
      rear = (rear + 1) % cap;
      buf[rear] = val;
      size++;
      builder.addStep({
        operation: 'enqueue',
        visualMode: 'queue',
        array: [...buf],
        capacity: cap,
        modifiedIndices: [rear],
        pointers: { [front]: ['front'], [rear]: ['rear'] },
        codeLines: L(2),
        variables: { enqueued: val, front, rear, size },
        explanation: `Enqueued ${val} at rear = ${rear}.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'queue',
      array: [...buf],
      capacity: cap,
      sortedIndices: buf.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i !== -1),
      pointers: { [front]: ['front'], [rear]: ['rear'] },
      codeLines: L(3),
      variables: { front, rear, size },
      explanation: 'Circular Buffer operations complete.',
    });
    return builder.build(buf);
  },
};

export const dequesTopic: AlgorithmDefinition = {
  id: 'deques',
  name: 'Deques (Double-Ended Queue)',
  category: 'stacks-queues',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Supports O(1) push and pop from both the front and the rear endpoints.',
  shortDescriptionTe: 'ముందు మరియు వెనుక రెండు చివరల నుండి O(1) push మరియు pop లకు మద్దతు ఇస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' },
  defaultInput: { array: [20, 30, 10, 40] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 10 }),
  code: code3(
    `pushFront(x), pushBack(x)\npopFront(), popBack()`,
    `from collections import deque\nd = deque()\nd.appendleft(x); d.append(y)\nd.popleft(); d.pop()`,
    `// Double-ended operations\nd.unshift(x); d.push(y);\nd.shift(); d.pop();`
  ),
  learning: learn(
    'A Deque generalizes both Stacks and Queues by allowing O(1) insertion and removal at either end.',
    'Double-Ended Queue supporting pushFront, pushBack, popFront, popBack.',
    ['Alternate pushing to front and back.', 'Pop from both ends.'],
    ['Sliding Window Maximum', 'Work-stealing schedulers', 'Palindrome checking'],
    ['queues', 'monotonic-queue']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const items = [...input.array];
    const dq: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'queue',
      array: [],
      codeLines: L(1),
      variables: { size: 0 },
      explanation: 'Initialized empty Deque.',
    });

    items.forEach((val, idx) => {
      const toFront = idx % 2 === 1;
      if (toFront) dq.unshift(val);
      else dq.push(val);
      builder.addStep({
        operation: 'enqueue',
        visualMode: 'queue',
        array: [...dq],
        modifiedIndices: [toFront ? 0 : dq.length - 1],
        pointers: { 0: ['front'], [dq.length - 1]: ['rear'] },
        codeLines: L(1),
        variables: { op: toFront ? `pushFront(${val})` : `pushBack(${val})`, size: dq.length },
        explanation: `${toFront ? 'pushFront' : 'pushBack'}(${val}) -> [${dq.join(', ')}].`,
        incrementWrite: true,
      });
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'queue',
      array: [...dq],
      sortedIndices: dq.map((_, i) => i),
      pointers: { 0: ['front'], [dq.length - 1]: ['rear'] },
      codeLines: L(2),
      variables: { finalDeque: `[${dq.join(',')}]` },
      explanation: `Deque complete: [${dq.join(', ')}].`,
    });
    return builder.build(dq);
  },
};

export const monotonicStackTopic: AlgorithmDefinition = {
  id: 'monotonic-stack',
  name: 'Monotonic Stack',
  category: 'stacks-queues',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Finds the Next Greater Element for every item in O(n) by maintaining a decreasing stack.',
  shortDescriptionTe: 'తగ్గుతున్న క్రమంలో ఉన్న స్టాక్‌తో ప్రతి మూలకానికి Next Greater Element ను O(n) లో కనుగొంటుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [2, 1, 5, 6, 2, 3] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 15 }),
  code: code3(
    `for i = 0 to n - 1:\n  while stack not empty and arr[stack.top] < arr[i]:\n    ans[stack.pop()] = arr[i]\n  stack.push(i)`,
    `ans = [-1] * len(arr)\nstack = []\nfor i, x in enumerate(arr):\n    while stack and arr[stack[-1]] < x:\n        ans[stack.pop()] = x\n    stack.append(i)`,
    `const ans = Array(arr.length).fill(-1), st = [];\nfor (let i = 0; i < arr.length; i++) {\n  while (st.length && arr[st[st.length - 1]] < arr[i])\n    ans[st.pop()] = arr[i];\n  st.push(i);\n}`
  ),
  learning: learn(
    'A Monotonic Stack pops elements that violate monotonic order, resolving Next Greater/Smaller queries in linear O(n) time.',
    'A stack whose elements stay strictly increasing or decreasing.',
    ['Scan left to right.', 'While arr[stack.top] < arr[i], pop and record arr[i] as its Next Greater Element.', 'Push index i.'],
    ['Next Greater Element', 'Daily Temperatures', 'Largest Rectangle in Histogram'],
    ['stacks', 'monotonic-queue']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const ans = new Array(arr.length).fill(-1);
    const st: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...ans],
      codeLines: L(1),
      variables: { stack: '[]' },
      explanation: 'Initialized Monotonic Decreasing Stack for Next Greater Element.',
    });

    for (let i = 0; i < arr.length && builder.canContinue(); i++) {
      while (st.length > 0 && arr[st[st.length - 1]] < arr[i]) {
        const idx = st.pop()!;
        ans[idx] = arr[i];
        builder.addStep({
          operation: 'pop',
          visualMode: 'cells',
          array: arr,
          secondaryArray: [...ans],
          modifiedIndices: [idx],
          activeIndices: [i],
          pointers: { [idx]: ['resolved'], [i]: ['NGE'] },
          codeLines: L(3),
          variables: { poppedIdx: idx, nextGreater: arr[i], stack: `[${st.map((k) => arr[k]).join(',')}]` },
          explanation: `arr[${i}] (${arr[i]}) > arr[${idx}] (${arr[idx]}) -> Next Greater for ${arr[idx]} is ${arr[i]}.`,
          incrementCompare: true,
          incrementWrite: true,
        });
      }
      st.push(i);
      builder.addStep({
        operation: 'push',
        visualMode: 'cells',
        array: arr,
        secondaryArray: [...ans],
        activeIndices: [i],
        pointers: { [i]: ['pushed'] },
        codeLines: L(4),
        variables: { i, val: arr[i], stack: `[${st.map((k) => arr[k]).join(',')}]` },
        explanation: `Pushed ${arr[i]} (index ${i}) onto monotonic stack.`,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...ans],
      sortedIndices: arr.map((_, i) => i),
      codeLines: L(4),
      variables: { nextGreater: `[${ans.join(',')}]` },
      explanation: `Complete! Next Greater Elements: [${ans.join(', ')}].`,
    });
    return builder.build(ans);
  },
};

export const monotonicQueueTopic: AlgorithmDefinition = {
  id: 'monotonic-queue',
  name: 'Monotonic Queue',
  category: 'stacks-queues',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Window Size k',
  shortDescription: 'Computes Sliding Window Maximum in O(n) using a decreasing deque of indices.',
  shortDescriptionTe: 'తగ్గుతున్న క్రమంలో ఉన్న డెక్యూతో Sliding Window Maximum ను O(n) లో లెక్కిస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(k)' },
  defaultInput: { array: [1, 3, -1, -3, 5, 3, 6, 7], target: 3 },
  validateInput: (i) => {
    const base = validateArrayInput(i.array, { minLen: 2, maxLen: 16 });
    if (!base.valid) return base;
    const k = i.target ?? 3;
    if (k < 1 || k > i.array.length) return { valid: false, error: `k must be between 1 and ${i.array.length}.` };
    return { valid: true };
  },
  code: code3(
    `for i = 0 to n - 1:\n  if dq.front <= i - k: dq.popFront()\n  while dq not empty and arr[dq.back] <= arr[i]: dq.popBack()\n  dq.pushBack(i)\n  if i >= k - 1: res.append(arr[dq.front])`,
    `dq, res = deque(), []\nfor i, x in enumerate(arr):\n    if dq and dq[0] <= i - k: dq.popleft()\n    while dq and arr[dq[-1]] <= x: dq.pop()\n    dq.append(i)\n    if i >= k - 1: res.append(arr[dq[0]])`,
    `const dq = [], res = [];\nfor (let i = 0; i < arr.length; i++) {\n  if (dq.length && dq[0] <= i - k) dq.shift();\n  while (dq.length && arr[dq[dq.length - 1]] <= arr[i]) dq.pop();\n  dq.push(i);\n  if (i >= k - 1) res.push(arr[dq[0]]);\n}`
  ),
  learning: learn(
    'A Monotonic Queue keeps candidate window maximums in decreasing order, discarding smaller or out-of-window indices in O(1) amortized time.',
    'A deque maintaining monotonic order over a sliding window.',
    ['Evict front index if outside [i-k+1..i].', 'Pop smaller elements from back.', 'Front of deque is the current window maximum.'],
    ['Sliding Window Maximum', 'Bounded Subarray Min/Max'],
    ['deques', 'sliding-window', 'monotonic-stack']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const k = Math.max(1, Math.min(arr.length, Math.floor(input.target ?? 3)));
    const dq: number[] = [];
    const res: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      codeLines: L(1),
      variables: { k, deque: '[]' },
      explanation: `Initialized Monotonic Queue for Sliding Window Maximum (k = ${k}).`,
    });

    for (let i = 0; i < arr.length && builder.canContinue(); i++) {
      if (dq.length > 0 && dq[0] <= i - k) dq.shift();
      while (dq.length > 0 && arr[dq[dq.length - 1]] <= arr[i]) dq.pop();
      dq.push(i);
      if (i >= k - 1) res.push(arr[dq[0]]);

      builder.addStep({
        operation: 'update',
        visualMode: 'cells',
        array: arr,
        secondaryArray: [...res],
        range: [Math.max(0, i - k + 1), i],
        activeIndices: [dq[0]],
        pointers: { [dq[0]]: ['max'] },
        codeLines: L(5),
        variables: { i, windowMax: arr[dq[0]], dequeVals: `[${dq.map((idx) => arr[idx]).join(',')}]` },
        explanation: i >= k - 1 ? `Window [${i - k + 1}..${i}] max = ${arr[dq[0]]}.` : `Building initial window at i = ${i}.`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      secondaryArray: [...res],
      sortedIndices: arr.map((_, i) => i),
      codeLines: L(5),
      variables: { windowMaxima: `[${res.join(',')}]` },
      explanation: `Sliding Window Maximums: [${res.join(', ')}].`,
    });
    return builder.build(res);
  },
};

export const STACKS_QUEUES_ALGORITHMS: AlgorithmDefinition[] = [
  stacksTopic,
  balancedBracketsTopic,
  queuesTopic,
  circularBufferTopic,
  dequesTopic,
  monotonicStackTopic,
  monotonicQueueTopic,
];
