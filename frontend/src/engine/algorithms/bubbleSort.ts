import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const bubbleSort: AlgorithmDefinition = {
  id: 'bubble-sort',
  name: 'Bubble Sort',
  category: 'sorting',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  shortDescription:
    'Repeatedly compares adjacent elements and swaps them if they are in the wrong order, bubbling the largest element to the end in each pass.',
  shortDescriptionTe:
    'పక్కపక్కనే ఉన్న మూలకాలను పోల్చి, తప్పు క్రమంలో ఉంటే వాటిని మార్చుతూ ప్రతి దశలో పెద్ద మూలకాన్ని చివరకు చేరుస్తుంది.',
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    inPlace: true,
  },
  defaultInput: {
    array: [64, 34, 25, 12, 22, 11, 90],
  },
  validateInput: (input: AlgorithmInput) => validateArrayInput(input.array, { minLen: 1, maxLen: 40 }),
  code: {
    pseudocode: `procedure bubbleSort(arr)
  n = length(arr)
  for i = 0 to n - 2 do
    swapped = false
    for j = 0 to n - i - 2 do
      if arr[j] > arr[j + 1] then
        swap(arr[j], arr[j + 1])
        swapped = true
    if not swapped then break
  return arr`,
    python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`,
    javascript: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}`,
    typescript: `function bubbleSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}`,
    java: `public static int[] bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    return arr;
}`,
    cpp: `void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
    c: `void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }
}`,
  },
  learning: {
    introduction:
      'Bubble Sort is one of the simplest comparison-based sorting algorithms. It gets its name because smaller elements slowly "bubble" to the top (beginning) of the list while larger elements sink to the bottom (end) after each pass.',
    introductionTe:
      'బబుల్ సార్ట్ అనేది చాలా సులభమైన పోలిక ఆధారిత సార్టింగ్ అల్గోరిథం. ప్రతి దశలో చిన్న విలువలు పైకి (ప్రారంభానికి) మరియు పెద్ద విలువలు చివరకు చేరడం వల్ల దీనికి ఈ పేరు వచ్చింది.',
    definition:
      'A stable, in-place comparison sorting algorithm that repeatedly steps through the list, compares adjacent pairs, and swaps them if they are in the wrong order.',
    definitionTe:
      'జాబితాలోని పక్కపక్కనే ఉన్న మూలకాలను పదేపదే పోల్చి, అవి తప్పు క్రమంలో ఉంటే మార్చే స్థిరమైన, ఇన్-ప్లేస్ సార్టింగ్ అల్గోరిథం.',
    workingPrinciple: [
      'Start at index 0 and compare arr[j] with arr[j + 1].',
      'If arr[j] > arr[j + 1], swap the two elements.',
      'Continue until the end of the unsorted portion. The largest unsorted element is now in its final position.',
      'Repeat for n - 1 passes, or stop early if a full pass completes with zero swaps.',
    ],
    workingPrincipleTe: [
      'సూచిక 0 వద్ద ప్రారంభించి arr[j] ని arr[j + 1] తో పోల్చండి.',
      'arr[j] > arr[j + 1] అయితే, ఆ రెండు మూలకాలను మార్చండి.',
      'అసార్టెడ్ భాగం చివరి వరకు కొనసాగించండి. అతిపెద్ద మూలకం దాని సరైన స్థానానికి చేరుతుంది.',
      'మార్పులు లేని దశ వస్తే వెంటనే ఆపండి (early termination).',
    ],
    realWorldApplications: [
      'Teaching fundamental loop invariants and swap mechanics in introductory CS courses.',
      'Detecting whether an array is already sorted in O(n) time.',
      'Sorting tiny arrays in memory-constrained embedded systems where code simplicity matters.',
    ],
    prerequisites: ['Arrays and indexing', 'Nested loops', 'Variable swapping'],
    advantages: [
      'Very easy to understand and implement.',
      'Stable sorting algorithm (preserves relative order of equal elements).',
      'In-place: requires O(1) auxiliary memory.',
      'Adaptive with the swapped flag: achieves O(n) on already-sorted arrays.',
    ],
    disadvantages: [
      'O(n²) average and worst-case time complexity makes it impractical for large datasets.',
      'Performs many unnecessary swaps compared to Selection Sort or Insertion Sort.',
    ],
    commonMistakes: [
      'Forgetting the inner loop bound n - i - 1 and causing an out-of-bounds access on arr[j + 1].',
      'Omitting the swapped flag, which prevents the O(n) best-case early exit.',
      'Using >= instead of > in the comparison, which breaks stability.',
    ],
    interviewQuestions: [
      {
        question: 'How can you optimize Bubble Sort for an already sorted array?',
        answer:
          'Maintain a boolean flag `swapped` in each outer pass. If no swaps occur during an entire inner loop pass, the array is already sorted and you can break early, giving O(n) best-case time.',
      },
      {
        question: 'Is Bubble Sort stable? Why?',
        answer:
          'Yes, because it only swaps adjacent elements when arr[j] > arr[j + 1] (strictly greater). Equal elements are never swapped past each other.',
      },
    ],
    relatedAlgorithmIds: ['selection-sort', 'insertion-sort', 'quick-sort'],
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
      variables: { n, i: null, j: null, swapped: null },
      explanation: `Initialized Bubble Sort with ${n} element(s).`,
      explanationTe: `${n} మూలకాలతో బబుల్ సార్ట్ ప్రారంభించబడింది.`,
    });

    if (n <= 1) {
      if (n === 1) sortedSet.add(0);
      builder.addStep({
        operation: 'complete',
        array: arr,
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 10, python: 11, javascript: 13, typescript: 13, java: 13, cpp: 13, c: 12 },
        variables: { n },
        explanation: 'Array of size 1 is already sorted.',
        explanationTe: '1 మూలకం ఉన్న జాబితా ఇప్పటికే సార్ట్ చేయబడింది.',
      });
      return builder.build(arr);
    }

    for (let i = 0; i < n - 1 && builder.canContinue(); i++) {
      let swapped = false;
      builder.addStep({
        operation: 'traverse',
        array: arr,
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 4, python: 4, javascript: 4, typescript: 4, java: 4, cpp: 4, c: 3 },
        variables: { n, i, j: null, swapped },
        explanation: `Pass ${i + 1}: resetting swapped = false.`,
        explanationTe: `దశ ${i + 1}: swapped = false గా సెట్ చేయబడింది.`,
      });

      for (let j = 0; j < n - i - 1 && builder.canContinue(); j++) {
        builder.addStep({
          operation: 'compare',
          array: arr,
          comparedIndices: [j, j + 1],
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 6, python: 6, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 5 },
          variables: { n, i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1], swapped },
          explanation: `Comparing arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
          explanationTe: `arr[${j}] (${arr[j]}) మరియు arr[${j + 1}] (${arr[j + 1]}) లను పోలుస్తోంది.`,
          incrementCompare: true,
        });

        if (arr[j] > arr[j + 1]) {
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          swapped = true;

          builder.addStep({
            operation: 'swap',
            array: arr,
            modifiedIndices: [j, j + 1],
            sortedIndices: Array.from(sortedSet),
            codeLines: { pseudocode: 7, python: 7, javascript: 7, typescript: 7, java: 7, cpp: 7, c: 6 },
            variables: { n, i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1], swapped },
            explanation: `Swapped ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} > ${arr[j]}.`,
            explanationTe: `${arr[j + 1]} > ${arr[j]} అయినందున వాటి స్థానాలను మార్చాము.`,
            incrementSwap: true,
            incrementWrite: true,
          });
        }
      }

      sortedSet.add(n - i - 1);
      builder.addStep({
        operation: 'mark',
        array: arr,
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 9, python: 9, javascript: 11, typescript: 11, java: 11, cpp: 11, c: 10 },
        variables: { n, i, swapped },
        explanation: swapped
          ? `End of pass ${i + 1}. Element ${arr[n - i - 1]} is now in its final sorted position.`
          : `No swaps occurred in pass ${i + 1}. Array is already sorted — terminating early!`,
        explanationTe: swapped
          ? `దశ ${i + 1} ముగిసింది. ${arr[n - i - 1]} దాని సరైన స్థానానికి చేరింది.`
          : `దశ ${i + 1} లో ఎలాంటి మార్పులు జరగలేదు. జాబితా ఇప్పటికే సార్ట్ అయింది!`,
      });

      if (!swapped) {
        for (let k = 0; k < n; k++) sortedSet.add(k);
        break;
      }
    }

    for (let k = 0; k < n; k++) sortedSet.add(k);
    builder.addStep({
      operation: 'complete',
      array: arr,
      sortedIndices: Array.from(sortedSet),
      codeLines: { pseudocode: 10, python: 11, javascript: 13, typescript: 13, java: 13, cpp: 13, c: 12 },
      variables: { n },
      explanation: 'Bubble Sort complete! All elements are sorted in ascending order.',
      explanationTe: 'బబుల్ సార్ట్ పూర్తయింది! అన్ని మూలకాలు ఆరోహణ క్రమంలో అమర్చబడ్డాయి.',
    });

    return builder.build(arr);
  },
};
