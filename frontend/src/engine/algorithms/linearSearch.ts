import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const linearSearch: AlgorithmDefinition = {
  id: 'linear-search',
  name: 'Linear Search',
  category: 'searching',
  difficulty: 'Beginner',
  available: true,
  featured: false,
  requiresTarget: true,
  shortDescription:
    'Sequentially checks each element of the array from left to right until the target value is found or the end is reached.',
  shortDescriptionTe:
    'లక్ష్య విలువ (target) దొరికే వరకు లేదా జాబితా ముగిసే వరకు ఎడమ నుండి కుడికి ప్రతి మూలకాన్ని వరుసగా పరిశీలిస్తుంది.',
  complexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
  },
  defaultInput: {
    array: [15, 42, 7, 23, 89, 31, 18],
    target: 23,
  },
  validateInput: (input: AlgorithmInput) => {
    const base = validateArrayInput(input.array, { minLen: 1, maxLen: 40 });
    if (!base.valid) return base;
    if (input.target === undefined || Number.isNaN(input.target) || !Number.isFinite(input.target)) {
      return { valid: false, error: 'Please provide a valid numeric target value to search for.' };
    }
    return { valid: true };
  },
  code: {
    pseudocode: `procedure linearSearch(arr, target)
  for i = 0 to length(arr) - 1 do
    if arr[i] == target then
      return i
  return -1`,
    python: `def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1`,
    javascript: `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) {
      return i;
    }
  }
  return -1;
}`,
    typescript: `function linearSearch(arr: number[], target: number): number {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) {
      return i;
    }
  }
  return -1;
}`,
    java: `public static int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}`,
    cpp: `int linearSearch(const vector<int>& arr, int target) {
    for (int i = 0; i < (int)arr.size(); i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}`,
    c: `int linearSearch(int arr[], int n, int target) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}`,
  },
  learning: {
    introduction:
      'Linear Search (or Sequential Search) is the simplest searching algorithm. It works on both sorted and unsorted arrays by inspecting every element one by one.',
    introductionTe:
      'లీనియర్ సెర్చ్ అనేది అత్యంత సులభమైన శోధన అల్గోరిథం. ఇది సార్ట్ చేయబడిన మరియు సార్ట్ చేయని జాబితాలు రెండింటిలోనూ పనిచేస్తుంది.',
    definition:
      'A sequential search algorithm that traverses a collection from start to finish until a match is found.',
    definitionTe:
      'మొదటి నుండి చివరి వరకు ప్రతి మూలకాన్ని వరుసగా తనిఖీ చేసి లక్ష్యాన్ని కనుగొనే అల్గోరిథం.',
    workingPrinciple: [
      'Start at index i = 0.',
      'Compare arr[i] with target.',
      'If equal, return i immediately.',
      'If the loop finishes without a match, return -1.',
    ],
    workingPrincipleTe: [
      'సూచిక i = 0 వద్ద ప్రారంభించండి.',
      'arr[i] ను target తో పోల్చండి.',
      'సమానంగా ఉంటే వెంటనే i ని తిరిగి ఇవ్వండి.',
      'దొరకకపోతే -1 ను తిరిగి ఇవ్వండి.',
    ],
    realWorldApplications: [
      'Searching small unsorted lists or linked lists.',
      'Finding an item in a single-pass stream where sorting is impossible.',
    ],
    prerequisites: ['Arrays', 'For loops', 'Conditional statements'],
    advantages: [
      'Works on unsorted data.',
      'Zero preprocessing overhead.',
      'O(1) extra space.',
    ],
    disadvantages: [
      'O(n) worst-case time makes it slow for large datasets compared to Binary Search or Hash Tables.',
    ],
    commonMistakes: [
      'Returning inside the else branch on the first mismatch instead of waiting until the loop finishes to return -1.',
    ],
    interviewQuestions: [
      {
        question: 'When is Linear Search better than Binary Search?',
        answer:
          'When the data is unsorted and searched only once (sorting takes O(n log n)), or when the data structure is a linked list without random access, or when n is very small.',
      },
    ],
    relatedAlgorithmIds: ['binary-search', 'bubble-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps: number = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const target = input.target ?? arr[0];
    const n = arr.length;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      array: arr,
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n, target, i: null },
      explanation: `Initialized Linear Search for target = ${target} in ${n} element(s).`,
      explanationTe: `${n} మూలకాలలో target = ${target} కోసం లీనియర్ సెర్చ్ ప్రారంభించబడింది.`,
    });

    for (let i = 0; i < n && builder.canContinue(); i++) {
      builder.addStep({
        operation: 'compare',
        array: arr,
        activeIndices: [i],
        comparedIndices: [i],
        codeLines: { pseudocode: 3, python: 3, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
        variables: { n, target, i, 'arr[i]': arr[i] },
        explanation: `Checking index ${i}: is arr[${i}] (${arr[i]}) == ${target}?`,
        explanationTe: `సూచిక ${i} వద్ద పరిశీలన: arr[${i}] (${arr[i]}) == ${target}?`,
        incrementCompare: true,
      });

      if (arr[i] === target) {
        builder.addStep({
          operation: 'complete',
          array: arr,
          foundIndex: i,
          activeIndices: [i],
          codeLines: { pseudocode: 4, python: 4, javascript: 4, typescript: 4, java: 4, cpp: 4, c: 4 },
          variables: { n, target, i, foundIndex: i },
          explanation: `Target ${target} found at index ${i}! Returning ${i}.`,
          explanationTe: `లక్ష్యం ${target} సూచిక ${i} వద్ద కనుగొనబడింది!`,
        });
        return builder.build(arr, i);
      }
    }

    builder.addStep({
      operation: 'complete',
      array: arr,
      foundIndex: -1,
      codeLines: { pseudocode: 5, python: 5, javascript: 7, typescript: 7, java: 7, cpp: 7, c: 7 },
      variables: { n, target, foundIndex: -1 },
      explanation: `Target ${target} was not found in the array. Returning -1.`,
      explanationTe: `లక్ష్యం ${target} జాబితాలో కనుగొనబడలేదు. -1 తిరిగి ఇవ్వబడింది.`,
    });

    return builder.build(arr, -1);
  },
};
