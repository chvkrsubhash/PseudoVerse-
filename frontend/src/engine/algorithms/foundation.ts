import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const bigONotation: AlgorithmDefinition = {
  id: 'big-o-notation',
  name: 'Big O Notation',
  category: 'foundation',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Input Size n',
  shortDescription:
    'Measures how an algorithm’s step count scales as input size n grows across O(1), O(log n), O(n), and O(n²).',
  shortDescriptionTe:
    'ఇన్‌పుట్ పరిమాణం n పెరిగేకొద్దీ అల్గోరిథం దశల సంఖ్య O(1), O(log n), O(n), O(n²) లో ఎలా పెరుగుతుందో కొలుస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n²)', space: 'O(1)' },
  defaultInput: { array: [2, 4, 8, 16], target: 8 },
  validateInput: (input: AlgorithmInput) => {
    const n = input.target ?? 8;
    if (!Number.isFinite(n) || n < 1 || n > 64) {
      return { valid: false, error: 'Please set Input Size n between 1 and 64.' };
    }
    return { valid: true };
  },
  code: {
    pseudocode: `// O(1): Constant
return arr[0]
// O(log n): Binary halve
while n > 1: n = n / 2
// O(n): Linear scan
for i = 0 to n - 1: visit(i)
// O(n²): Nested pairs
for i = 0 to n - 1:
  for j = 0 to n - 1: visit(i, j)`,
    python: `def big_o_examples(arr):
    first = arr[0]                  # O(1)
    n = len(arr)
    while n > 1: n //= 2            # O(log n)
    for x in arr: pass              # O(n)
    for a in arr:                   # O(n^2)
        for b in arr: pass`,
    javascript: `function bigOExamples(arr) {
  const first = arr[0];             // O(1)
  let n = arr.length;
  while (n > 1) n = Math.floor(n / 2); // O(log n)
  for (const x of arr) {}           // O(n)
  for (const a of arr)              // O(n^2)
    for (const b of arr) {}
}`,
    typescript: `function bigOExamples(arr: number[]): void {
  const first = arr[0];             // O(1)
  let n = arr.length;
  while (n > 1) n = Math.floor(n / 2); // O(log n)
  for (const x of arr) {}           // O(n)
  for (const a of arr)              // O(n^2)
    for (const b of arr) {}
}`,
    java: `void bigOExamples(int[] arr) {
    int first = arr[0];             // O(1)
    for (int n = arr.length; n > 1; n /= 2) {} // O(log n)
    for (int x : arr) {}            // O(n)
    for (int a : arr)               // O(n^2)
        for (int b : arr) {}
}`,
    cpp: `void bigOExamples(const vector<int>& arr) {
    int first = arr[0];             // O(1)
    for (int n = arr.size(); n > 1; n /= 2) {} // O(log n)
    for (int x : arr) {}            // O(n)
    for (int a : arr)               // O(n^2)
        for (int b : arr) {}
}`,
    c: `void bigOExamples(int arr[], int n) {
    int first = arr[0];             // O(1)
    for (int m = n; m > 1; m /= 2) {} // O(log n)
    for (int i = 0; i < n; i++) {}  // O(n)
    for (int i = 0; i < n; i++)     // O(n^2)
        for (int j = 0; j < n; j++) {}
}`,
  },
  learning: {
    introduction:
      'Big O notation describes the upper bound of an algorithm’s growth rate as the input size n approaches infinity, ignoring hardware constants.',
    introductionTe:
      'బిగ్ ఓ సంకేతనం ఇన్‌పుట్ పరిమాణం n పెరిగేకొద్దీ అల్గోరిథం పనిచేసే సమయం లేదా మెమరీ వృద్ధి రేటును వివరిస్తుంది.',
    definition:
      'Asymptotic upper bound f(n) = O(g(n)) meaning f(n) grows no faster than a constant multiple of g(n) for sufficiently large n.',
    definitionTe: 'పెద్ద n విలువలకు f(n) వృద్ధి రేటు g(n) కంటే మించదని తెలిపే గణిత పరిమితి.',
    workingPrinciple: [
      'O(1) Constant: Execution time stays 1 step regardless of n.',
      'O(log n) Logarithmic: Input space halves each step (e.g., Binary Search).',
      'O(n) Linear: Steps grow proportionally with n.',
      'O(n²) Quadratic: Nested loops visit n × n pairs.',
    ],
    workingPrincipleTe: [
      'O(1): n ఎంత పెరిగినా 1 దశ మాత్రమే.',
      'O(log n): ప్రతి దశలో ఇన్‌పుట్ సగానికి తగ్గుతుంది.',
      'O(n): దశలు n కు అనులోమానుపాతంలో పెరుగుతాయి.',
      'O(n²): నెస్టెడ్ లూప్స్ n × n జతలను పరిశీలిస్తాయి.',
    ],
    realWorldApplications: [
      'Comparing database index lookup O(log n) vs full table scan O(n).',
      'Evaluating whether an algorithm can handle 10⁶ inputs within a 1-second time limit.',
    ],
    prerequisites: ['Loops', 'Logarithms'],
    advantages: ['Hardware-independent scalability comparison.'],
    disadvantages: ['Hides constant factors and cache behavior for small n.'],
    commonMistakes: ['Assuming O(n log n) is always faster than O(n²) for tiny n (like n = 5).'],
    interviewQuestions: [
      {
        question: 'Why do we drop constants in Big O notation?',
        answer: 'Big O measures asymptotic growth rate as n grows very large; constant factors depend on CPU speed and compiler optimizations.',
      },
    ],
    relatedAlgorithmIds: ['binary-search', 'linear-search', 'merge-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const n = Math.max(1, Math.min(64, Math.floor(input.target ?? 8)));
    const builder = new StepBuilder(maxSteps);
    const labels = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'];
    const o1 = 1;
    const olog = Math.max(1, Math.ceil(Math.log2(n)));
    const on = n;
    const on2 = n * n;

    builder.addStep({
      operation: 'init',
      visualMode: 'complexity',
      array: [0, 0, 0, 0],
      labels,
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n, 'O(1)': o1, 'O(log n)': olog, 'O(n)': on, 'O(n²)': on2 },
      explanation: `Comparing growth rates for input size n = ${n}.`,
    });

    builder.addStep({
      operation: 'visit',
      visualMode: 'complexity',
      array: [o1, 0, 0, 0],
      labels,
      activeIndices: [0],
      codeLines: { pseudocode: 2, python: 2, javascript: 2, typescript: 2, java: 2, cpp: 2, c: 2 },
      variables: { n, 'O(1)': o1 },
      explanation: `O(1) Constant: Direct index access takes 1 step regardless of n = ${n}.`,
      incrementCompare: true,
    });

    builder.addStep({
      operation: 'visit',
      visualMode: 'complexity',
      array: [o1, olog, 0, 0],
      labels,
      activeIndices: [1],
      codeLines: { pseudocode: 4, python: 4, javascript: 4, typescript: 4, java: 3, cpp: 3, c: 3 },
      variables: { n, 'O(log n)': olog },
      explanation: `O(log n) Logarithmic: Halving n = ${n} repeatedly takes ~${olog} step(s).`,
      incrementCompare: true,
    });

    builder.addStep({
      operation: 'visit',
      visualMode: 'complexity',
      array: [o1, olog, on, 0],
      labels,
      activeIndices: [2],
      codeLines: { pseudocode: 6, python: 5, javascript: 5, typescript: 5, java: 4, cpp: 4, c: 4 },
      variables: { n, 'O(n)': on },
      explanation: `O(n) Linear: Single loop over n = ${n} elements takes ${on} steps.`,
      incrementCompare: true,
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'complexity',
      array: [o1, olog, on, on2],
      labels,
      activeIndices: [3],
      sortedIndices: [0, 1, 2, 3],
      codeLines: { pseudocode: 9, python: 7, javascript: 7, typescript: 7, java: 6, cpp: 6, c: 6 },
      variables: { n, 'O(1)': o1, 'O(log n)': olog, 'O(n)': on, 'O(n²)': on2 },
      explanation: `O(n²) Quadratic: Nested loops visit ${n} × ${n} = ${on2} pairs.`,
      incrementCompare: true,
    });

    return builder.build([o1, olog, on, on2]);
  },
};

export const memoryAndPointers: AlgorithmDefinition = {
  id: 'memory-pointers',
  name: 'Memory & Pointers',
  category: 'foundation',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription:
    'Visualizes contiguous memory addresses (100, 101, 102...), pointer dereferencing, and pointer arithmetic.',
  shortDescriptionTe:
    'వరుస మెమరీ చిరునామాలు (100, 101, 102...), పాయింటర్ డీరెఫరెన్సింగ్ మరియు పాయింటర్ అంకగణితాన్ని చూపుతుంది.',
  complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30, 40, 50, 60, 70] },
  validateInput: (input) => validateArrayInput(input.array, { minLen: 2, maxLen: 12 }),
  code: {
    pseudocode: `ptr = addressOf(mem[0])   // 100
val = *ptr                // dereference
ptr = ptr + 2             // advance to 102
*ptr = 99                 // write via pointer`,
    python: `# Python references point to objects in memory
mem = [10, 20, 30, 40, 50]
idx = 0                   # base offset
idx += 2                  # pointer arithmetic
mem[idx] = 99             # mutate target slot`,
    javascript: `const mem = new Int32Array([10, 20, 30, 40, 50]);
let ptr = 0;              // base address offset
ptr += 2;                 // move 2 slots
mem[ptr] = 99;            // write value`,
    typescript: `const mem = new Int32Array([10, 20, 30, 40, 50]);
let ptr = 0;
ptr += 2;
mem[ptr] = 99;`,
    java: `int[] mem = {10, 20, 30, 40, 50};
int ptr = 0;              // base index
ptr += 2;                 // offset
mem[ptr] = 99;`,
    cpp: `int mem[] = {10, 20, 30, 40, 50};
int* ptr = mem;           // address 100
int val = *ptr;           // read 10
ptr = ptr + 2;            // address 102
*ptr = 99;                // write 99`,
    c: `int mem[] = {10, 20, 30, 40, 50};
int *ptr = &mem[0];       // address 100
int val = *ptr;
ptr += 2;                 // address 102
*ptr = 99;`,
  },
  learning: {
    introduction:
      'Computer memory is a giant sequence of addressed slots. A pointer is simply a variable whose value is the memory address of another slot.',
    introductionTe:
      'కంప్యూటర్ మెమరీ అనేది చిరునామాలతో కూడిన వరుస గదుల సముదాయం. పాయింటర్ అనేది మరొక మెమరీ గది చిరునామాను నిల్వ చేసే వేరియబుల్.',
    definition: 'A variable storing a memory address, enabling indirect access and O(1) offset arithmetic.',
    definitionTe: 'మరొక డేటా స్థానం యొక్క చిరునామాను నిల్వ చేసే వేరియబుల్.',
    workingPrinciple: [
      'Allocate contiguous memory cells starting at base address 100.',
      'Initialize pointer `ptr` to address 100.',
      'Dereference `*ptr` to read the value stored at that address.',
      'Use pointer arithmetic `ptr + k` to jump directly to address `100 + k` in O(1) time.',
    ],
    workingPrincipleTe: [
      '100 చిరునామా నుండి వరుస మెమరీ సెల్స్ కేటాయించబడతాయి.',
      'పాయింటర్ `ptr` ను 100 వద్ద ప్రారంభించండి.',
      '`*ptr` ద్వారా విలువను చదవండి లేదా మార్చండి.',
    ],
    realWorldApplications: ['Arrays (base + index * size)', 'Linked Lists & Trees', 'Dynamic memory allocation'],
    prerequisites: ['Variables', 'Arrays'],
    advantages: ['O(1) direct memory access and zero-copy referencing.'],
    disadvantages: ['Dangling pointers and out-of-bounds memory corruption in unsafe languages.'],
    commonMistakes: ['Confusing the address (`ptr`) with the value (`*ptr`).'],
    interviewQuestions: [
      {
        question: 'Why is array indexing O(1)?',
        answer: 'Because elements are contiguous in memory: address(arr[i]) = base_address + i * element_size.',
      },
    ],
    relatedAlgorithmIds: ['arrays', 'singly-linked-list'],
  },
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const builder = new StepBuilder(maxSteps);
    const labels = arr.map((_, i) => String(100 + i));

    builder.addStep({
      operation: 'init',
      visualMode: 'memory',
      array: arr,
      labels,
      pointers: { 0: ['ptr (100)'] },
      activeIndices: [0],
      codeLines: { pseudocode: 1, python: 2, javascript: 2, typescript: 2, java: 2, cpp: 2, c: 2 },
      variables: { baseAddr: 100, ptrAddr: 100, '*ptr': arr[0] },
      explanation: `Allocated ${arr.length} contiguous memory cells (100..${100 + arr.length - 1}). Pointer ptr points to 100.`,
    });

    const targetIdx = Math.min(arr.length - 1, 2);
    for (let i = 1; i <= targetIdx && builder.canContinue(); i++) {
      builder.addStep({
        operation: 'traverse',
        visualMode: 'memory',
        array: arr,
        labels,
        pointers: { [i]: [`ptr (${100 + i})`] },
        activeIndices: [i],
        codeLines: { pseudocode: 3, python: 4, javascript: 3, typescript: 3, java: 3, cpp: 4, c: 4 },
        variables: { ptrAddr: 100 + i, offset: i, '*ptr': arr[i] },
        explanation: `Pointer arithmetic: ptr + 1 advances address to ${100 + i} (value ${arr[i]}).`,
        incrementCompare: true,
      });
    }

    arr[targetIdx] = 99;
    builder.addStep({
      operation: 'update',
      visualMode: 'memory',
      array: arr,
      labels,
      pointers: { [targetIdx]: [`ptr (${100 + targetIdx})`] },
      modifiedIndices: [targetIdx],
      codeLines: { pseudocode: 4, python: 5, javascript: 4, typescript: 4, java: 4, cpp: 5, c: 5 },
      variables: { ptrAddr: 100 + targetIdx, '*ptr': 99 },
      explanation: `Dereferenced *ptr at address ${100 + targetIdx} and wrote 99 directly to memory.`,
      incrementWrite: true,
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'memory',
      array: arr,
      labels,
      sortedIndices: [targetIdx],
      codeLines: { pseudocode: 4, python: 5, javascript: 4, typescript: 4, java: 4, cpp: 5, c: 5 },
      variables: { ptrAddr: 100 + targetIdx, '*ptr': 99 },
      explanation: 'Memory & pointer demonstration complete.',
    });

    return builder.build(arr);
  },
};

export const recursionDemo: AlgorithmDefinition = {
  id: 'recursion',
  name: 'Recursion (Call Stack)',
  category: 'foundation',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'n (1..7)',
  shortDescription:
    'Visualizes how recursive calls push stack frames until reaching the base case, then unwind and return values.',
  shortDescriptionTe:
    'పునరావృత కాల్స్ బేస్ కేస్ చేరే వరకు స్టాక్ ఫ్రేమ్‌లను ఎలా పుష్ చేస్తాయో, ఆపై విలువలను ఎలా తిరిగి ఇస్తాయో చూపుతుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [1, 2, 3, 4], target: 4 },
  validateInput: (input) => {
    const n = input.target ?? 4;
    if (!Number.isFinite(n) || n < 1 || n > 7) {
      return { valid: false, error: 'Please set n between 1 and 7 to keep the call stack readable.' };
    }
    return { valid: true };
  },
  code: {
    pseudocode: `procedure factorial(n)
  if n <= 1 then return 1
  return n * factorial(n - 1)`,
    python: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
    javascript: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
    typescript: `function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
    java: `int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
    cpp: `int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
    c: `int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
  },
  learning: {
    introduction: 'Recursion solves a problem by breaking it into smaller instances of itself until a base case terminates the chain.',
    introductionTe: 'ఒక సమస్యను బేస్ కేస్ వచ్చే వరకు చిన్న ఉప-సమస్యలుగా విభజించి పరిష్కరించే విధానం.',
    definition: 'A function calling itself with a smaller subproblem and a base termination condition.',
    definitionTe: 'బేస్ కేస్ ఆధారంగా తనను తాను పిలుచుకునే ఫంక్షన్.',
    workingPrinciple: [
      'Push frame factorial(n) onto the call stack.',
      'Recurse down to n == 1 (base case).',
      'Return 1 and unwind each frame, multiplying n * result.',
    ],
    workingPrincipleTe: ['కాల్ స్టాక్ పై ఫ్రేమ్‌ను పుష్ చేయండి.', 'బేస్ కేస్ n == 1 వద్ద ఆగి, విలువలను వెనక్కి పంపండి.'],
    realWorldApplications: ['Tree & Graph DFS traversals', 'Directory tree scanning', 'Divide and Conquer'],
    prerequisites: ['Functions', 'Stack concept'],
    advantages: ['Clean, expressive code for hierarchical problems.'],
    disadvantages: ['Uses O(n) call stack space; risk of StackOverflowError if base case is missing.'],
    commonMistakes: ['Missing or unreachable base case causing infinite recursion.'],
    interviewQuestions: [
      { question: 'What is tail recursion?', answer: 'When the recursive call is the very last operation in the function, allowing compilers to reuse the stack frame.' },
    ],
    relatedAlgorithmIds: ['divide-and-conquer', 'stacks', 'merge-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const n = Math.max(1, Math.min(7, Math.floor(input.target ?? 4)));
    const builder = new StepBuilder(maxSteps);
    const stack: number[] = [];

    builder.addStep({
      operation: 'init',
      visualMode: 'stack',
      array: [],
      labels: [],
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n, depth: 0 },
      explanation: `Starting factorial(${n}).`,
    });

    for (let k = n; k >= 1; k--) {
      stack.push(k);
      builder.addStep({
        operation: 'push',
        visualMode: 'stack',
        array: [...stack],
        labels: stack.map((v) => `fact(${v})`),
        activeIndices: [stack.length - 1],
        codeLines: { pseudocode: k === 1 ? 2 : 3, python: k === 1 ? 2 : 4, javascript: k === 1 ? 2 : 3, typescript: k === 1 ? 2 : 3, java: k === 1 ? 2 : 3, cpp: k === 1 ? 2 : 3, c: k === 1 ? 2 : 3 },
        variables: { n: k, depth: stack.length },
        explanation: k === 1 ? 'Reached base case factorial(1) = 1!' : `Pushed factorial(${k}) -> calling factorial(${k - 1}).`,
        incrementWrite: true,
      });
    }

    let acc = 1;
    while (stack.length > 0) {
      const top = stack.pop()!;
      acc = top === 1 ? 1 : top * acc;
      builder.addStep({
        operation: 'pop',
        visualMode: 'stack',
        array: [...stack],
        labels: stack.map((v) => `fact(${v})`),
        sortedIndices: stack.length === 0 ? [] : [stack.length - 1],
        codeLines: { pseudocode: 3, python: 4, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
        variables: { returnedFrom: `fact(${top})`, result: acc, depth: stack.length },
        explanation: `Unwinding factorial(${top}) -> returns ${acc}.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'stack',
      array: [acc],
      labels: [`Result: ${acc}`],
      sortedIndices: [0],
      codeLines: { pseudocode: 3, python: 4, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
      variables: { finalResult: acc },
      explanation: `Recursion complete! factorial(${n}) = ${acc}.`,
    });

    return builder.build([acc]);
  },
};

export const divideAndConquerDemo: AlgorithmDefinition = {
  id: 'divide-and-conquer',
  name: 'Divide and Conquer',
  category: 'foundation',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription:
    'Splits an array into halves recursively to find the maximum value, then combines subproblem results.',
  shortDescriptionTe:
    'గరిష్ట విలువను కనుగొనడానికి జాబితాను సగానికి విభజించి, ఉప-సమస్యల ఫలితాలను కలుపుతుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(log n)' },
  defaultInput: { array: [14, 7, 29, 3, 42, 19, 8, 25] },
  validateInput: (input) => validateArrayInput(input.array, { minLen: 2, maxLen: 16 }),
  code: {
    pseudocode: `procedure maxDC(arr, l, r)
  if l == r then return arr[l]
  mid = floor((l + r) / 2)
  leftMax = maxDC(arr, l, mid)
  rightMax = maxDC(arr, mid + 1, r)
  return max(leftMax, rightMax)`,
    python: `def max_dc(arr, l, r):
    if l == r:
        return arr[l]
    mid = (l + r) // 2
    return max(max_dc(arr, l, mid), max_dc(arr, mid + 1, r))`,
    javascript: `function maxDC(arr, l = 0, r = arr.length - 1) {
  if (l === r) return arr[l];
  const mid = Math.floor((l + r) / 2);
  return Math.max(maxDC(arr, l, mid), maxDC(arr, mid + 1, r));
}`,
    typescript: `function maxDC(arr: number[], l = 0, r = arr.length - 1): number {
  if (l === r) return arr[l];
  const mid = Math.floor((l + r) / 2);
  return Math.max(maxDC(arr, l, mid), maxDC(arr, mid + 1, r));
}`,
    java: `int maxDC(int[] arr, int l, int r) {
    if (l == r) return arr[l];
    int mid = l + (r - l) / 2;
    return Math.max(maxDC(arr, l, mid), maxDC(arr, mid + 1, r));
}`,
    cpp: `int maxDC(const vector<int>& arr, int l, int r) {
    if (l == r) return arr[l];
    int mid = l + (r - l) / 2;
    return max(maxDC(arr, l, mid), maxDC(arr, mid + 1, r));
}`,
    c: `int maxDC(int arr[], int l, int r) {
    if (l == r) return arr[l];
    int mid = l + (r - l) / 2;
    int a = maxDC(arr, l, mid);
    int b = maxDC(arr, mid + 1, r);
    return a > b ? a : b;
}`,
  },
  learning: {
    introduction: 'Divide and Conquer breaks a problem into independent subproblems, solves them recursively, and combines their answers.',
    introductionTe: 'సమస్యను స్వతంత్ర ఉప-సమస్యలుగా విభజించి, పరిష్కరించి, ఫలితాలను కలిపే వ్యూహం.',
    definition: 'A three-step paradigm: Divide, Conquer, and Combine.',
    definitionTe: 'విభజించు (Divide), పరిష్కరించు (Conquer), కలుపు (Combine) అనే మూడు దశల పద్ధతి.',
    workingPrinciple: [
      'Divide the range [l..r] at mid = floor((l + r) / 2).',
      'Conquer left [l..mid] and right [mid+1..r] recursively.',
      'Combine by returning max(leftMax, rightMax).',
    ],
    workingPrincipleTe: ['[l..r] ని mid వద్ద విభజించి, రెండు భాగాల గరిష్ట విలువలను పోల్చి కలుపుతుంది.'],
    realWorldApplications: ['Merge Sort', 'Quick Sort', 'Binary Search', 'FFT'],
    prerequisites: ['Recursion'],
    advantages: ['Enables O(n log n) sorting and parallel execution.'],
    disadvantages: ['Recursion stack overhead.'],
    commonMistakes: ['Overlapping subproblems without memoization (which belongs to DP).'],
    interviewQuestions: [
      { question: 'How does Divide and Conquer differ from Dynamic Programming?', answer: 'D&C solves independent subproblems, while DP caches overlapping subproblems.' },
    ],
    relatedAlgorithmIds: ['merge-sort', 'quick-sort', 'recursion'],
  },
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: arr,
      range: [0, arr.length - 1],
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { l: 0, r: arr.length - 1 },
      explanation: `Initialized Divide & Conquer Max on [${0}..${arr.length - 1}].`,
    });

    function solve(l: number, r: number): { val: number; idx: number } {
      if (l === r) {
        builder.addStep({
          operation: 'visit',
          visualMode: 'cells',
          array: arr,
          range: [l, r],
          activeIndices: [l],
          codeLines: { pseudocode: 2, python: 2, javascript: 2, typescript: 2, java: 2, cpp: 2, c: 2 },
          variables: { l, r, baseVal: arr[l] },
          explanation: `Base case [${l}..${r}]: returning ${arr[l]}.`,
        });
        return { val: arr[l], idx: l };
      }

      const mid = Math.floor((l + r) / 2);
      builder.addStep({
        operation: 'partition',
        visualMode: 'cells',
        array: arr,
        range: [l, r],
        pointers: { [mid]: ['mid'] },
        activeIndices: [mid],
        codeLines: { pseudocode: 3, python: 4, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
        variables: { l, mid, r },
        explanation: `Dividing [${l}..${r}] at mid = ${mid}.`,
      });

      const left = solve(l, mid);
      const right = solve(mid + 1, r);
      const best = left.val >= right.val ? left : right;

      builder.addStep({
        operation: 'merge',
        visualMode: 'cells',
        array: arr,
        range: [l, r],
        comparedIndices: [left.idx, right.idx],
        foundIndex: best.idx,
        codeLines: { pseudocode: 6, python: 5, javascript: 4, typescript: 4, java: 4, cpp: 4, c: 6 },
        variables: { l, r, leftMax: left.val, rightMax: right.val, combinedMax: best.val },
        explanation: `Combined [${l}..${mid}] (${left.val}) and [${mid + 1}..${r}] (${right.val}) -> max = ${best.val}.`,
        incrementCompare: true,
      });

      return best;
    }

    const ans = solve(0, arr.length - 1);
    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: arr,
      foundIndex: ans.idx,
      sortedIndices: [ans.idx],
      codeLines: { pseudocode: 6, python: 5, javascript: 4, typescript: 4, java: 4, cpp: 4, c: 6 },
      variables: { maxVal: ans.val, maxIndex: ans.idx },
      explanation: `Divide & Conquer complete! Maximum element is ${ans.val} at index ${ans.idx}.`,
    });

    return builder.build(arr, ans.idx);
  },
};

export const FOUNDATION_ALGORITHMS: AlgorithmDefinition[] = [
  bigONotation,
  memoryAndPointers,
  recursionDemo,
  divideAndConquerDemo,
];

