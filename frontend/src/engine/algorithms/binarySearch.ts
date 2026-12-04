import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const binarySearch: AlgorithmDefinition = {
  id: 'binary-search',
  name: 'Binary Search',
  category: 'searching',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  requiresTarget: true,
  requiresSorted: true,
  shortDescription:
    'Efficiently searches a sorted array by repeatedly dividing the search interval in half and comparing the middle element with the target.',
  shortDescriptionTe:
    'సార్ట్ చేసిన జాబితాలోని మధ్య మూలకాన్ని లక్ష్యంతో పోల్చి, ప్రతి దశలో శోధన పరిధిని సగానికి తగ్గిస్తూ వేగంగా వెతుకుతుంది.',
  complexity: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
  },
  defaultInput: {
    array: [3, 9, 14, 23, 31, 42, 57, 68, 89],
    target: 42,
  },
  validateInput: (input: AlgorithmInput) => {
    const base = validateArrayInput(input.array, { minLen: 1, maxLen: 40, requireSorted: true });
    if (!base.valid) return base;
    if (input.target === undefined || Number.isNaN(input.target) || !Number.isFinite(input.target)) {
      return { valid: false, error: 'Please provide a valid numeric target value to search for.' };
    }
    return { valid: true };
  },
  code: {
    pseudocode: `procedure binarySearch(arr, target)
  low = 0
  high = length(arr) - 1
  while low <= high do
    mid = floor((low + high) / 2)
    if arr[mid] == target then return mid
    else if arr[mid] < target then low = mid + 1
    else high = mid - 1
  return -1`,
    python: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    javascript: `function binarySearch(arr, target) {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor(low + (high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
    typescript: `function binarySearch(arr: number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor(low + (high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
    java: `public static int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    cpp: `int binarySearch(const vector<int>& arr, int target) {
    int low = 0, high = (int)arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    c: `int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
  },
  learning: {
    introduction:
      'Binary Search is one of the most important algorithms in computer science. By requiring the input to be sorted, it eliminates half of the remaining search space on every single comparison.',
    introductionTe:
      'బైనరీ సెర్చ్ కంప్యూటర్ సైన్స్‌లో అత్యంత ముఖ్యమైన అల్గోరిథంలలో ఒకటి. సార్ట్ చేసిన జాబితాలో ప్రతి పోలికతో శోధన పరిధిని సగానికి తగ్గిస్తుంది.',
    definition:
      'A logarithmic-time divide-and-conquer search algorithm for sorted arrays that compares the target with the middle element.',
    definitionTe:
      'సార్ట్ చేసిన జాబితాలో మధ్య మూలకంతో పోల్చి O(log n) సమయంలో లక్ష్యాన్ని కనుగొనే అల్గోరిథం.',
    workingPrinciple: [
      'Initialize low = 0 and high = n - 1.',
      'While low <= high, compute mid = low + floor((high - low) / 2).',
      'If arr[mid] == target, return mid.',
      'If arr[mid] < target, discard the left half by setting low = mid + 1.',
      'Else discard the right half by setting high = mid - 1.',
    ],
    workingPrincipleTe: [
      'low = 0 మరియు high = n - 1 గా ప్రారంభించండి.',
      'low <= high ఉన్నంతవరకు mid = low + floor((high - low) / 2) లెక్కించండి.',
      'arr[mid] == target అయితే mid ని తిరిగి ఇవ్వండి.',
      'arr[mid] < target అయితే low = mid + 1 గా, లేకపోతే high = mid - 1 గా మార్చండి.',
    ],
    realWorldApplications: [
      'Database B-Tree index lookups.',
      'Git bisect to find the exact commit that introduced a bug.',
      'Dictionary, phonebook, and autocomplete prefix boundary searches.',
    ],
    prerequisites: ['Sorted arrays', 'While loops', 'Logarithms'],
    advantages: [
      'Extremely fast O(log n) worst-case time: searching 1 billion items takes at most ~30 comparisons.',
      'O(1) space complexity in iterative form.',
    ],
    disadvantages: [
      'Requires the array to be sorted beforehand.',
      'Requires O(1) random access (not efficient on singly linked lists).',
    ],
    commonMistakes: [
      'Using low < high instead of low <= high and missing the single-element case.',
      'Integer overflow in (low + high) / 2 instead of low + (high - low) / 2.',
      'Setting low = mid or high = mid, which can cause an infinite loop.',
    ],
    interviewQuestions: [
      {
        question: 'Why do we write mid = low + (high - low) / 2 instead of (low + high) / 2?',
        answer:
          'In languages with fixed-width integers (C, C++, Java), low + high can overflow INT_MAX when both are large. low + (high - low) / 2 avoids overflow mathematically.',
      },
    ],
    relatedAlgorithmIds: ['linear-search', 'merge-sort', 'quick-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps: number = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const target = input.target ?? arr[0];
    const n = arr.length;
    const builder = new StepBuilder(maxSteps);

    let low = 0;
    let high = n - 1;

    builder.addStep({
      operation: 'init',
      array: arr,
      range: [low, high],
      codeLines: { pseudocode: 2, python: 2, javascript: 2, typescript: 2, java: 2, cpp: 2, c: 2 },
      variables: { n, target, low, high, mid: null },
      explanation: `Initialized Binary Search for target = ${target} in sorted range [0..${high}].`,
      explanationTe: `సార్ట్ చేసిన శ్రేణి [0..${high}] లో target = ${target} కోసం బైనరీ సెర్చ్ ప్రారంభించబడింది.`,
    });

    while (low <= high && builder.canContinue()) {
      const mid = Math.floor(low + (high - low) / 2);

      builder.addStep({
        operation: 'compare',
        array: arr,
        range: [low, high],
        activeIndices: [mid],
        comparedIndices: [mid],
        codeLines: { pseudocode: 6, python: 6, javascript: 6, typescript: 6, java: 5, cpp: 5, c: 5 },
        variables: { target, low, high, mid, 'arr[mid]': arr[mid] },
        explanation: `Range [${low}..${high}], mid = ${mid}. Comparing arr[${mid}] (${arr[mid]}) with target (${target}).`,
        explanationTe: `శ్రేణి [${low}..${high}], mid = ${mid}. arr[${mid}] (${arr[mid]}) ను target (${target}) తో పోలుస్తోంది.`,
        incrementCompare: true,
      });

      if (arr[mid] === target) {
        builder.addStep({
          operation: 'complete',
          array: arr,
          range: [low, high],
          foundIndex: mid,
          activeIndices: [mid],
          codeLines: { pseudocode: 6, python: 7, javascript: 6, typescript: 6, java: 5, cpp: 5, c: 5 },
          variables: { target, low, high, mid, foundIndex: mid },
          explanation: `Target ${target} found at index ${mid}! Returning ${mid}.`,
          explanationTe: `లక్ష్యం ${target} సూచిక ${mid} వద్ద కనుగొనబడింది!`,
        });
        return builder.build(arr, mid);
      } else if (arr[mid] < target) {
        low = mid + 1;
        builder.addStep({
          operation: 'partition',
          array: arr,
          range: low <= high ? [low, high] : null,
          codeLines: { pseudocode: 7, python: 9, javascript: 7, typescript: 7, java: 6, cpp: 6, c: 6 },
          variables: { target, low, high, mid },
          explanation: `arr[${mid}] (${arr[mid]}) < ${target}, so discard left half and set low = ${low}.`,
          explanationTe: `arr[${mid}] (${arr[mid]}) < ${target} కాబట్టి ఎడమ భాగాన్ని వదిలి low = ${low} గా సెట్ చేశాము.`,
        });
      } else {
        high = mid - 1;
        builder.addStep({
          operation: 'partition',
          array: arr,
          range: low <= high ? [low, high] : null,
          codeLines: { pseudocode: 8, python: 11, javascript: 8, typescript: 8, java: 7, cpp: 7, c: 7 },
          variables: { target, low, high, mid },
          explanation: `arr[${mid}] (${arr[mid]}) > ${target}, so discard right half and set high = ${high}.`,
          explanationTe: `arr[${mid}] (${arr[mid]}) > ${target} కాబట్టి కుడి భాగాన్ని వదిలి high = ${high} గా సెట్ చేశాము.`,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      array: arr,
      foundIndex: -1,
      codeLines: { pseudocode: 9, python: 12, javascript: 10, typescript: 10, java: 9, cpp: 9, c: 9 },
      variables: { target, low, high, foundIndex: -1 },
      explanation: `Search range exhausted (low > high). Target ${target} not found; returning -1.`,
      explanationTe: `శోధన పరిధి ముగిసింది. లక్ష్యం ${target} కనుగొనబడలేదు; -1 తిరిగి ఇవ్వబడింది.`,
    });

    return builder.build(arr, -1);
  },
};
