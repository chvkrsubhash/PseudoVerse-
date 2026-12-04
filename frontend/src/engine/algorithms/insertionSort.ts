import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const insertionSort: AlgorithmDefinition = {
  id: 'insertion-sort',
  name: 'Insertion Sort',
  category: 'sorting',
  difficulty: 'Beginner',
  available: true,
  featured: false,
  shortDescription:
    'Builds the sorted array one element at a time by shifting larger sorted elements right and inserting the current key into its proper position.',
  shortDescriptionTe:
    'ప్రతి మూలకాన్ని (key) దాని కంటే పెద్ద విలువలను కుడివైపుకు జరుపుతూ క్రమబద్ధమైన భాగంలో సరైన స్థానంలో చొప్పిస్తుంది.',
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    inPlace: true,
  },
  defaultInput: {
    array: [12, 11, 13, 5, 6, 19, 3],
  },
  validateInput: (input: AlgorithmInput) => validateArrayInput(input.array, { minLen: 1, maxLen: 40 }),
  code: {
    pseudocode: `procedure insertionSort(arr)
  for i = 1 to length(arr) - 1 do
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key do
      arr[j + 1] = arr[j]
      j = j - 1
    arr[j + 1] = key
  return arr`,
    python: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
    javascript: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`,
    typescript: `function insertionSort(arr: number[]): number[] {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`,
    java: `public static int[] insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
    return arr;
}`,
    cpp: `void insertionSort(vector<int>& arr) {
    for (int i = 1; i < (int)arr.size(); i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
    c: `void insertionSort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
  },
  learning: {
    introduction:
      'Insertion Sort works much like sorting playing cards in your hand. You pick up one card (key) at a time and slide larger cards to the right until you find the right spot.',
    introductionTe:
      'ఇన్సర్షన్ సార్ట్ చేతిలో పేకముక్కలను అమర్చినట్లుగా పనిచేస్తుంది. ఒక మూలకాన్ని (key) తీసుకుని, దాని కంటే పెద్ద వాటిని కుడివైపుకు జరుపుతూ సరైన స్థానంలో ఉంచుతుంది.',
    definition:
      'An adaptive, stable, in-place comparison sort that inserts each element into its correct position within the already-sorted prefix.',
    definitionTe:
      'ఇప్పటికే క్రమబద్ధమైన భాగంలో ప్రతి కొత్త మూలకాన్ని సరైన స్థానంలో చొప్పించే స్థిరమైన అల్గోరిథం.',
    workingPrinciple: [
      'Treat arr[0] as a sorted subarray of size 1.',
      'Pick key = arr[i] for i = 1 to n - 1.',
      'Shift elements arr[j] > key one position to the right.',
      'Insert key at arr[j + 1].',
    ],
    workingPrincipleTe: [
      'arr[0] ను ఇప్పటికే సార్ట్ చేసిన భాగంగా పరిగణించండి.',
      'ప్రతి i వద్ద key = arr[i] తీసుకోండి.',
      'key కంటే పెద్దవైన arr[j] లను కుడివైపుకు జరపండి.',
      'ఖాళీ అయిన arr[j + 1] స్థానంలో key ను ఉంచండి.',
    ],
    realWorldApplications: [
      'Hybrid sorting algorithms like Timsort (Python/Java) and Introsort use Insertion Sort for small subarrays.',
      'Sorting nearly sorted data streams in O(n) time.',
    ],
    prerequisites: ['Arrays', 'While loops', 'Element shifting'],
    advantages: [
      'Fast O(n) performance on nearly sorted or small arrays.',
      'Stable and in-place (O(1) space).',
      'Online algorithm: can sort elements as they arrive.',
    ],
    disadvantages: [
      'O(n²) worst-case time on reverse-sorted arrays due to maximum element shifts.',
    ],
    commonMistakes: [
      'Forgetting j >= 0 before checking arr[j] > key, causing negative index access.',
      'Overwriting arr[i] before saving it into key.',
    ],
    interviewQuestions: [
      {
        question: 'Why do production algorithms like Timsort switch to Insertion Sort for small subarrays?',
        answer:
          'Insertion Sort has very low constant-factor overhead, high cache locality, and is adaptive to partial order, outperforming Merge Sort or Quick Sort on small inputs (typically n <= 32).',
      },
    ],
    relatedAlgorithmIds: ['bubble-sort', 'selection-sort', 'merge-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps: number = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const n = arr.length;
    const builder = new StepBuilder(maxSteps);
    const sortedSet = new Set<number>([0]);

    builder.addStep({
      operation: 'init',
      array: arr,
      sortedIndices: n > 0 ? [0] : [],
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n, i: null, j: null, key: null },
      explanation: `Initialized Insertion Sort with ${n} element(s). Element 0 is trivially sorted.`,
      explanationTe: `${n} మూలకాలతో ఇన్సర్షన్ సార్ట్ ప్రారంభించబడింది.`,
    });

    for (let i = 1; i < n && builder.canContinue(); i++) {
      const key = arr[i];
      let j = i - 1;

      builder.addStep({
        operation: 'mark',
        array: arr,
        activeIndices: [i],
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 3, python: 3, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
        variables: { n, i, j, key },
        explanation: `Selected key = arr[${i}] (${key}) to insert into the sorted prefix [0..${i - 1}].`,
        explanationTe: `సార్ట్ అయిన భాగంలో చొప్పించడానికి key = arr[${i}] (${key}) ను ఎంచుకున్నాము.`,
      });

      while (j >= 0 && builder.canContinue()) {
        builder.addStep({
          operation: 'compare',
          array: arr,
          activeIndices: [j + 1],
          comparedIndices: [j],
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 5, python: 5, javascript: 5, typescript: 5, java: 5, cpp: 5, c: 5 },
          variables: { n, i, j, key, 'arr[j]': arr[j] },
          explanation: `Comparing arr[${j}] (${arr[j]}) > key (${key}).`,
          explanationTe: `arr[${j}] (${arr[j]}) > key (${key}) అని పోలుస్తోంది.`,
          incrementCompare: true,
        });

        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          builder.addStep({
            operation: 'update',
            array: arr,
            modifiedIndices: [j + 1],
            sortedIndices: Array.from(sortedSet),
            codeLines: { pseudocode: 6, python: 6, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 6 },
            variables: { n, i, j, key, shifted: arr[j] },
            explanation: `Shifted arr[${j}] (${arr[j]}) right to index ${j + 1}.`,
            explanationTe: `arr[${j}] (${arr[j]}) ను కుడివైపు ${j + 1} స్థానానికి జరిపాము.`,
            incrementWrite: true,
          });
          j--;
        } else {
          break;
        }
      }

      arr[j + 1] = key;
      sortedSet.add(i);
      builder.addStep({
        operation: 'insert',
        array: arr,
        modifiedIndices: [j + 1],
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 8, python: 8, javascript: 9, typescript: 9, java: 9, cpp: 9, c: 9 },
        variables: { n, i, j, key, insertedAt: j + 1 },
        explanation: `Inserted key (${key}) at index ${j + 1}.`,
        explanationTe: `key (${key}) ను సూచిక ${j + 1} వద్ద చొప్పించాము.`,
        incrementWrite: true,
      });
    }

    for (let k = 0; k < n; k++) sortedSet.add(k);
    builder.addStep({
      operation: 'complete',
      array: arr,
      sortedIndices: Array.from(sortedSet),
      codeLines: { pseudocode: 9, python: 9, javascript: 11, typescript: 11, java: 11, cpp: 11, c: 11 },
      variables: { n },
      explanation: 'Insertion Sort complete! All elements are sorted.',
      explanationTe: 'ఇన్సర్షన్ సార్ట్ పూర్తయింది!',
    });

    return builder.build(arr);
  },
};
