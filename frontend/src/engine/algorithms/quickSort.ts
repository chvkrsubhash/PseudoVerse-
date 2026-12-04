import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const quickSort: AlgorithmDefinition = {
  id: 'quick-sort',
  name: 'Quick Sort',
  category: 'sorting',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  shortDescription:
    'Selects a pivot element and partitions the array so smaller elements move left and larger elements move right, then recursively sorts the partitions.',
  shortDescriptionTe:
    'ఒక పివట్ (pivot) మూలకాన్ని ఎంచుకుని, దానికంటే చిన్న వాటిని ఎడమవైపుకు, పెద్ద వాటిని కుడివైపుకు విభజించి పునరావృతంగా సార్ట్ చేస్తుంది.',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: false,
    inPlace: true,
  },
  defaultInput: {
    array: [10, 80, 30, 90, 40, 50, 70],
  },
  validateInput: (input: AlgorithmInput) => validateArrayInput(input.array, { minLen: 1, maxLen: 40 }),
  code: {
    pseudocode: `procedure quickSort(arr, low, high)
  if low < high then
    p = partition(arr, low, high)
    quickSort(arr, low, p - 1)
    quickSort(arr, p + 1, high)`,
    python: `def quick_sort(arr, low, high):
    if low < high:
        p = partition(arr, low, high)
        quick_sort(arr, low, p - 1)
        quick_sort(arr, p + 1, high)`,
    javascript: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    const p = partition(arr, low, high);
    quickSort(arr, low, p - 1);
    quickSort(arr, p + 1, high);
  }
}`,
    typescript: `function quickSort(arr: number[], low = 0, high = arr.length - 1): void {
  if (low < high) {
    const p = partition(arr, low, high);
    quickSort(arr, low, p - 1);
    quickSort(arr, p + 1, high);
  }
}`,
    java: `public static void quickSort(int[] arr, int low, int high) {
    if (low < high) {
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1);
        quickSort(arr, p + 1, high);
    }
}`,
    cpp: `void quickSort(vector<int>& arr, int low, int high) {
    if (low < high) {
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1);
        quickSort(arr, p + 1, high);
    }
}`,
    c: `void quickSort(int arr[], int low, int high) {
    if (low < high) {
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1);
        quickSort(arr, p + 1, high);
    }
}`,
  },
  learning: {
    introduction:
      'Quick Sort (developed by Tony Hoare in 1959) is one of the fastest in-place sorting algorithms in practice due to excellent CPU cache locality and low memory overhead.',
    introductionTe:
      'క్విక్ సార్ట్ (1959లో టోనీ హోరే రూపొందించారు) అద్భుతమైన క్యాష్ పనితీరు మరియు తక్కువ మెమరీ వినియోగం కారణంగా ఆచరణలో అత్యంత వేగవంతమైన సార్టింగ్ అల్గోరిథంలలో ఒకటి.',
    definition:
      'An in-place, divide-and-conquer sorting algorithm that partitions elements around a chosen pivot and recursively sorts the resulting subarrays.',
    definitionTe:
      'పివట్ ఆధారంగా మూలకాలను విభజించి, రెండు భాగాలను పునరావృతంగా సార్ట్ చేసే ఇన్-ప్లేస్ అల్గోరిథం.',
    workingPrinciple: [
      'Choose a pivot element (Lomuto scheme uses arr[high]).',
      'Partition: move all elements <= pivot to the left and > pivot to the right.',
      'Place the pivot in its final sorted index p.',
      'Recursively apply Quick Sort to [low..p-1] and [p+1..high].',
    ],
    workingPrincipleTe: [
      'పివట్ మూలకాన్ని ఎంచుకోండి (Lomuto పద్ధతిలో arr[high]).',
      'పివట్ కంటే చిన్న మూలకాలను ఎడమవైపుకు, పెద్ద వాటిని కుడివైపుకు విభజించండి.',
      'పివట్‌ను దాని సరైన స్థానం p వద్ద ఉంచండి.',
      '[low..p-1] మరియు [p+1..high] భాగాలకు పునరావృతంగా క్విక్ సార్ట్ వర్తింపజేయండి.',
    ],
    realWorldApplications: [
      'Standard library sorting (e.g., C qsort, C++ std::sort hybrid Introsort).',
      'Quickselect algorithm for finding the k-th smallest element in O(n) average time.',
    ],
    prerequisites: ['Recursion', 'Partitioning', 'Divide and Conquer'],
    advantages: [
      'Very fast O(n log n) average performance with low constant factors.',
      'In-place sorting requiring only O(log n) stack space on average.',
    ],
    disadvantages: [
      'O(n²) worst-case time if poor pivots are consistently chosen (e.g., already sorted array with last-element pivot).',
      'Not stable in standard in-place implementations.',
    ],
    commonMistakes: [
      'Infinite recursion when partition index is not excluded properly.',
      'Forgetting to swap the pivot into its final position arr[i + 1].',
    ],
    interviewQuestions: [
      {
        question: 'How do you avoid the O(n²) worst case in Quick Sort?',
        answer:
          'Use randomized pivot selection, median-of-three pivot selection, or switch to Heap Sort when recursion depth exceeds 2 * log2(n) (Introsort).',
      },
    ],
    relatedAlgorithmIds: ['merge-sort', 'bubble-sort', 'insertion-sort'],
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
      variables: { n, low: 0, high: n - 1, pivot: null, depth: 0 },
      explanation: `Initialized Quick Sort with ${n} element(s).`,
      explanationTe: `${n} మూలకాలతో క్విక్ సార్ట్ ప్రారంభించబడింది.`,
    });

    function partition(low: number, high: number, depth: number): number {
      const pivot = arr[high];
      let i = low - 1;

      builder.addStep({
        operation: 'partition',
        array: arr,
        range: [low, high],
        pivotIndex: high,
        sortedIndices: Array.from(sortedSet),
        codeLines: { pseudocode: 3, python: 3, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
        variables: { low, high, i, pivot, depth },
        explanation: `Partitioning [${low}..${high}] with pivot = arr[${high}] (${pivot}).`,
        explanationTe: `పివట్ arr[${high}] (${pivot}) తో [${low}..${high}] ను విభజిస్తోంది.`,
      });

      for (let j = low; j < high && builder.canContinue(); j++) {
        builder.addStep({
          operation: 'compare',
          array: arr,
          range: [low, high],
          pivotIndex: high,
          comparedIndices: [j, high],
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 3, python: 3, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
          variables: { low, high, i, j, pivot, 'arr[j]': arr[j], depth },
          explanation: `Comparing arr[${j}] (${arr[j]}) <= pivot (${pivot}).`,
          explanationTe: `arr[${j}] (${arr[j]}) <= పివట్ (${pivot}) అని పోలుస్తోంది.`,
          incrementCompare: true,
        });

        if (arr[j] <= pivot) {
          i++;
          if (i !== j) {
            const temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
            builder.addStep({
              operation: 'swap',
              array: arr,
              range: [low, high],
              pivotIndex: high,
              modifiedIndices: [i, j],
              sortedIndices: Array.from(sortedSet),
              codeLines: { pseudocode: 3, python: 3, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
              variables: { low, high, i, j, pivot, depth },
              explanation: `Swapped arr[${i}] and arr[${j}] because ${arr[i]} <= ${pivot}.`,
              explanationTe: `${arr[i]} <= ${pivot} అయినందున arr[${i}] మరియు arr[${j}] లను మార్చాము.`,
              incrementSwap: true,
              incrementWrite: true,
            });
          }
        }
      }

      const pivotPos = i + 1;
      if (pivotPos !== high) {
        const temp = arr[pivotPos];
        arr[pivotPos] = arr[high];
        arr[high] = temp;
        builder.addStep({
          operation: 'swap',
          array: arr,
          range: [low, high],
          pivotIndex: pivotPos,
          modifiedIndices: [pivotPos, high],
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 3, python: 3, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
          variables: { low, high, pivotPos, pivot, depth },
          explanation: `Moved pivot ${pivot} to its final sorted position ${pivotPos}.`,
          explanationTe: `పివట్ ${pivot} దాని సరైన స్థానం ${pivotPos} కు చేరింది.`,
          incrementSwap: true,
          incrementWrite: true,
        });
      }

      sortedSet.add(pivotPos);
      return pivotPos;
    }

    function sort(low: number, high: number, depth: number) {
      if (!builder.canContinue()) return;
      if (low < high) {
        const p = partition(low, high, depth);
        if (!builder.canContinue()) return;
        builder.addStep({
          operation: 'mark',
          array: arr,
          sortedIndices: Array.from(sortedSet),
          codeLines: { pseudocode: 4, python: 4, javascript: 4, typescript: 4, java: 4, cpp: 4, c: 4 },
          variables: { low, high, p, depth },
          explanation: `Pivot at index ${p} is fixed. Recursing on left [${low}..${p - 1}] and right [${p + 1}..${high}].`,
          explanationTe: `సూచిక ${p} వద్ద పివట్ స్థిరపడింది. ఎడమ మరియు కుడి భాగాలను సార్ట్ చేస్తున్నాము.`,
        });
        sort(low, p - 1, depth + 1);
        sort(p + 1, high, depth + 1);
      } else if (low === high && low >= 0 && low < n) {
        sortedSet.add(low);
      }
    }

    sort(0, n - 1, 0);

    for (let k = 0; k < n; k++) sortedSet.add(k);
    builder.addStep({
      operation: 'complete',
      array: arr,
      sortedIndices: Array.from(sortedSet),
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n },
      explanation: 'Quick Sort complete! All elements are sorted.',
      explanationTe: 'క్విక్ సార్ట్ పూర్తయింది!',
    });

    return builder.build(arr);
  },
};
