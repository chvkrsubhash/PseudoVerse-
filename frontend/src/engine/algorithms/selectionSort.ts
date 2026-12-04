import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const selectionSort: AlgorithmDefinition = {
  id: 'selection-sort',
  name: 'Selection Sort',
  category: 'sorting',
  difficulty: 'Beginner',
  available: true,
  featured: false,
  shortDescription:
    'Repeatedly finds the minimum element from the unsorted part of the array and places it at the beginning.',
  shortDescriptionTe:
    'అసార్టెడ్ భాగంలో అతిచిన్న మూలకాన్ని కనుగొని, దానిని క్రమబద్ధమైన భాగం చివర ఉంచుతుంది.',
  complexity: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: false,
    inPlace: true,
  },
  defaultInput: {
    array: [29, 10, 14, 37, 13, 5, 22],
  },
  validateInput: (input: AlgorithmInput) => validateArrayInput(input.array, { minLen: 1, maxLen: 40 }),
  code: {
    pseudocode: `procedure selectionSort(arr)
  n = length(arr)
  for i = 0 to n - 2 do
    minIdx = i
    for j = i + 1 to n - 1 do
      if arr[j] < arr[minIdx] then
        minIdx = j
    if minIdx != i then
      swap(arr[i], arr[minIdx])
  return arr`,
    python: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr`,
    javascript: `function selectionSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
  }
  return arr;
}`,
    typescript: `function selectionSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
  }
  return arr;
}`,
    java: `public static int[] selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int temp = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = temp;
        }
    }
    return arr;
}`,
    cpp: `void selectionSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            swap(arr[i], arr[minIdx]);
        }
    }
}`,
    c: `void selectionSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
        }
    }
}`,
  },
  learning: {
    introduction:
      'Selection Sort divides the array into a sorted left region and an unsorted right region. On every iteration, it scans the unsorted region to select the smallest value and swaps it into the next sorted slot.',
    introductionTe:
      'సెలెక్షన్ సార్ట్ జాబితాను క్రమబద్ధమైన ఎడమ భాగం మరియు అసార్టెడ్ కుడి భాగంగా విభజిస్తుంది. ప్రతి దశలో అసార్టెడ్ భాగంలోని అతిచిన్న విలువను ఎంచుకుని సరైన స్థానంలో ఉంచుతుంది.',
    definition:
      'An in-place comparison sorting algorithm that minimizes the number of swaps to at most n - 1 by selecting the minimum element in each pass.',
    definitionTe:
      'ప్రతి దశలో అతిచిన్న మూలకాన్ని ఎంచుకుని గరిష్టంగా n - 1 మార్పులతో సార్ట్ చేసే ఇన్-ప్లేస్ అల్గోరిథం.',
    workingPrinciple: [
      'Assume the first unsorted index i holds the minimum value (minIdx = i).',
      'Scan j from i + 1 to n - 1; whenever arr[j] < arr[minIdx], update minIdx = j.',
      'After scanning, if minIdx != i, swap arr[i] and arr[minIdx].',
      'Index i is now permanently sorted; repeat for the remaining elements.',
    ],
    workingPrincipleTe: [
      'మొదటి అసార్టెడ్ సూచిక i వద్ద అతిచిన్న విలువ ఉందని భావించండి (minIdx = i).',
      'j ని i + 1 నుండి n - 1 వరకు పరిశీలించి, arr[j] < arr[minIdx] అయితే minIdx = j గా నవీకరించండి.',
      'పరిశీలన తర్వాత minIdx != i అయితే arr[i] మరియు arr[minIdx] లను మార్చండి.',
    ],
    realWorldApplications: [
      'Situations where memory write/swap operations are expensive (e.g. flash memory or EEPROM), since Selection Sort performs at most O(n) swaps.',
      'Small datasets where simplicity is preferred over asymptotic speed.',
    ],
    prerequisites: ['Arrays', 'Nested loops', 'Finding minimum in an array'],
    advantages: [
      'Performs at most n - 1 swaps, minimizing write operations.',
      'In-place with O(1) extra space.',
      'Simple and predictable performance regardless of initial order.',
    ],
    disadvantages: [
      'Always takes O(n²) comparisons even if the array is already sorted.',
      'Not stable in its standard implementation because long-distance swaps can reorder equal elements.',
    ],
    commonMistakes: [
      'Swapping inside the inner loop instead of tracking minIdx and swapping once after the inner loop.',
      'Starting the inner loop at i instead of i + 1.',
    ],
    interviewQuestions: [
      {
        question: 'When would you prefer Selection Sort over Bubble Sort or Insertion Sort?',
        answer:
          'When write/swap cost is much higher than read/compare cost (such as writing to flash storage), because Selection Sort performs at most n - 1 swaps.',
      },
    ],
    relatedAlgorithmIds: ['bubble-sort', 'insertion-sort', 'heap-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps: number = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const n = arr.length;
    const builder = new StepBuilder(maxSteps);
    const sortedSet = new Set<number>();

    builder.addStep({
      operation: 'init',
      array: arr,
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n, i: null, j: null, minIdx: null },
      explanation: `Initialized Selection Sort with ${n} element(s).`,
      explanationTe: `${n} మూలకాలతో సెలెక్షన్ సార్ట్ ప్రారంభించబడింది.`,
    });

    for (let i = 0; i < n - 1 && builder.canContinue(); i++) {
      let minIdx = i;
      builder.addStep({
        operation: 'mark',
        array: arr,
        activeIndices: [minIdx],
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 4, python: 4, javascript: 4, typescript: 4, java: 4, cpp: 4, c: 3 },
        variables: { n, i, j: null, minIdx, minVal: arr[minIdx] },
        explanation: `Pass ${i + 1}: assuming arr[${i}] (${arr[i]}) is the minimum.`,
        explanationTe: `దశ ${i + 1}: arr[${i}] (${arr[i]}) అతిచిన్న విలువ అని భావిస్తున్నాము.`,
      });

      for (let j = i + 1; j < n && builder.canContinue(); j++) {
        builder.addStep({
          operation: 'compare',
          array: arr,
          activeIndices: [minIdx],
          comparedIndices: [j, minIdx],
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 6, python: 6, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 5 },
          variables: { n, i, j, minIdx, 'arr[j]': arr[j], 'arr[minIdx]': arr[minIdx] },
          explanation: `Comparing arr[${j}] (${arr[j]}) with current minimum arr[${minIdx}] (${arr[minIdx]}).`,
          explanationTe: `arr[${j}] (${arr[j]}) ను ప్రస్తుత అతిచిన్న విలువ arr[${minIdx}] (${arr[minIdx]}) తో పోలుస్తోంది.`,
          incrementCompare: true,
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          builder.addStep({
            operation: 'update',
            array: arr,
            activeIndices: [minIdx],
            sortedIndices: Array.from(sortedSet),
            codeLines: { pseudocode: 7, python: 7, javascript: 7, typescript: 7, java: 7, cpp: 7, c: 6 },
            variables: { n, i, j, minIdx, minVal: arr[minIdx] },
            explanation: `Found new minimum: arr[${minIdx}] = ${arr[minIdx]}.`,
            explanationTe: `కొత్త అతిచిన్న విలువ కనుగొనబడింది: arr[${minIdx}] = ${arr[minIdx]}.`,
          });
        }
      }

      if (minIdx !== i) {
        const temp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = temp;

        builder.addStep({
          operation: 'swap',
          array: arr,
          modifiedIndices: [i, minIdx],
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 9, python: 9, javascript: 11, typescript: 11, java: 11, cpp: 11, c: 10 },
          variables: { n, i, minIdx, swappedValue: arr[i] },
          explanation: `Swapped arr[${i}] and arr[${minIdx}] to place ${arr[i]} in sorted position ${i}.`,
          explanationTe: `${arr[i]} ను దాని సరైన స్థానం ${i} లో ఉంచడానికి arr[${i}] మరియు arr[${minIdx}] లను మార్చాము.`,
          incrementSwap: true,
          incrementWrite: true,
        });
      }

      sortedSet.add(i);
    }

    for (let k = 0; k < n; k++) sortedSet.add(k);
    builder.addStep({
      operation: 'complete',
      array: arr,
      sortedIndices: Array.from(sortedSet),
      codeLines: { pseudocode: 10, python: 10, javascript: 14, typescript: 14, java: 14, cpp: 13, c: 12 },
      variables: { n },
      explanation: 'Selection Sort complete! All elements are sorted in ascending order.',
      explanationTe: 'సెలెక్షన్ సార్ట్ పూర్తయింది! అన్ని మూలకాలు ఆరోహణ క్రమంలో అమర్చబడ్డాయి.',
    });

    return builder.build(arr);
  },
};
