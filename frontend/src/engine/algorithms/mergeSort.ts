import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult } from '../types';

export const mergeSort: AlgorithmDefinition = {
  id: 'merge-sort',
  name: 'Merge Sort',
  category: 'sorting',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription:
    'A divide-and-conquer algorithm that splits the array into halves, recursively sorts each half, and merges the sorted halves back together.',
  shortDescriptionTe:
    'డివైడ్-అండ్-కాంక్వర్ పద్ధతిలో జాబితాను సగానికి విభజించి, ప్రతి భాగాన్ని సార్ట్ చేసి, తిరిగి క్రమబద్ధంగా కలుపుతుంది.',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    inPlace: false,
  },
  defaultInput: {
    array: [38, 27, 43, 3, 9, 82, 10],
  },
  validateInput: (input: AlgorithmInput) => validateArrayInput(input.array, { minLen: 1, maxLen: 40 }),
  code: {
    pseudocode: `procedure mergeSort(arr, left, right)
  if left >= right then return
  mid = floor((left + right) / 2)
  mergeSort(arr, left, mid)
  mergeSort(arr, mid + 1, right)
  merge(arr, left, mid, right)`,
    python: `def merge_sort(arr, left, right):
    if left >= right:
        return
    mid = (left + right) // 2
    merge_sort(arr, left, mid)
    merge_sort(arr, mid + 1, right)
    merge(arr, left, mid, right)`,
    javascript: `function mergeSort(arr, left = 0, right = arr.length - 1) {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  mergeSort(arr, left, mid);
  mergeSort(arr, mid + 1, right);
  merge(arr, left, mid, right);
}`,
    typescript: `function mergeSort(arr: number[], left = 0, right = arr.length - 1): void {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  mergeSort(arr, left, mid);
  mergeSort(arr, mid + 1, right);
  merge(arr, left, mid, right);
}`,
    java: `public static void mergeSort(int[] arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}`,
    cpp: `void mergeSort(vector<int>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}`,
    c: `void mergeSort(int arr[], int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
}`,
  },
  learning: {
    introduction:
      'Merge Sort is a classic divide-and-conquer sorting algorithm invented by John von Neumann in 1945. It guarantees O(n log n) performance in all cases—best, average, and worst.',
    introductionTe:
      'మెర్జ్ సార్ట్ అనేది 1945లో జాన్ వాన్ న్యూమాన్ రూపొందించిన క్లాసిక్ డివైడ్-అండ్-కాంక్వర్ అల్గోరిథం. ఇది అన్ని పరిస్థితులలో O(n log n) సమయాన్ని హామీ ఇస్తుంది.',
    definition:
      'A stable, divide-and-conquer sorting algorithm that recursively divides an array into two halves, sorts them, and merges the sorted subarrays.',
    definitionTe:
      'జాబితాను రెండు భాగాలుగా విభజించి, వాటిని సార్ట్ చేసి తిరిగి కలిపే స్థిరమైన అల్గోరిథం.',
    workingPrinciple: [
      'Divide: Find the midpoint mid = floor((left + right) / 2).',
      'Conquer: Recursively sort the left half [left..mid] and right half [mid+1..right].',
      'Combine: Merge the two sorted halves into a single sorted range using an auxiliary array.',
    ],
    workingPrincipleTe: [
      'విభజన: మధ్య బిందువు mid = floor((left + right) / 2) కనుగొనండి.',
      'పరిష్కారం: ఎడమ మరియు కుడి భాగాలను పునరావృతంగా సార్ట్ చేయండి.',
      'కలయిక: రెండు సార్ట్ అయిన భాగాలను ఒకే క్రమబద్ధమైన శ్రేణిగా కలపండి.',
    ],
    realWorldApplications: [
      'External sorting of massive files that do not fit in RAM.',
      'Sorting linked lists in O(n log n) time with O(1) extra space.',
      'Counting inversions in an array.',
    ],
    prerequisites: ['Recursion', 'Divide and Conquer', 'Two-pointer merging'],
    advantages: [
      'Guaranteed O(n log n) worst-case time complexity.',
      'Stable sorting algorithm.',
      'Well-suited for linked lists and external disk sorting.',
    ],
    disadvantages: [
      'Requires O(n) auxiliary space for array implementations.',
      'Slightly slower than Quick Sort in practice on in-memory arrays due to copying.',
    ],
    commonMistakes: [
      'Using left + right overflow in languages with fixed 32-bit integers instead of left + (right - left) / 2.',
      'Using < instead of <= during merge comparison, which breaks stability.',
    ],
    interviewQuestions: [
      {
        question: 'Why is Merge Sort preferred over Quick Sort for linked lists?',
        answer:
          'Linked lists do not support O(1) random access needed by Quick Sort partitioning, whereas Merge Sort can merge two linked lists in-place by updating pointers without extra O(n) array space.',
      },
    ],
    relatedAlgorithmIds: ['quick-sort', 'insertion-sort', 'bubble-sort'],
  },
  execute: (input: AlgorithmInput, maxSteps: number = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const n = arr.length;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      array: arr,
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n, left: 0, right: n - 1, depth: 0 },
      explanation: `Initialized Merge Sort with ${n} element(s).`,
      explanationTe: `${n} మూలకాలతో మెర్జ్ సార్ట్ ప్రారంభించబడింది.`,
    });

    function merge(left: number, mid: number, right: number, depth: number) {
      if (!builder.canContinue()) return;
      const leftPart = arr.slice(left, mid + 1);
      const rightPart = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;

      builder.addStep({
        operation: 'merge',
        array: arr,
        range: [left, right],
        codeLines: { pseudocode: 6, python: 7, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 6 },
        variables: { left, mid, right, depth },
        explanation: `Merging sorted subarrays [${left}..${mid}] and [${mid + 1}..${right}].`,
        explanationTe: `[${left}..${mid}] మరియు [${mid + 1}..${right}] ఉప-జాబితాలను కలుపుతోంది.`,
      });

      while (i < leftPart.length && j < rightPart.length && builder.canContinue()) {
        builder.addStep({
          operation: 'compare',
          array: arr,
          range: [left, right],
          comparedIndices: [left + i, mid + 1 + j],
          codeLines: { pseudocode: 6, python: 7, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 6 },
          variables: { left, mid, right, i, j, k, leftVal: leftPart[i], rightVal: rightPart[j], depth },
          explanation: `Comparing left value ${leftPart[i]} with right value ${rightPart[j]}.`,
          explanationTe: `ఎడమ విలువ ${leftPart[i]} ను కుడి విలువ ${rightPart[j]} తో పోలుస్తోంది.`,
          incrementCompare: true,
        });

        if (leftPart[i] <= rightPart[j]) {
          arr[k] = leftPart[i];
          i++;
        } else {
          arr[k] = rightPart[j];
          j++;
        }

        builder.addStep({
          operation: 'update',
          array: arr,
          range: [left, right],
          modifiedIndices: [k],
          codeLines: { pseudocode: 6, python: 7, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 6 },
          variables: { left, mid, right, k, placedValue: arr[k], depth },
          explanation: `Placed ${arr[k]} at index ${k}.`,
          explanationTe: `సూచిక ${k} వద్ద ${arr[k]} ఉంచబడింది.`,
          incrementWrite: true,
        });
        k++;
      }

      while (i < leftPart.length && builder.canContinue()) {
        arr[k] = leftPart[i];
        builder.addStep({
          operation: 'update',
          array: arr,
          range: [left, right],
          modifiedIndices: [k],
          codeLines: { pseudocode: 6, python: 7, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 6 },
          variables: { left, mid, right, k, placedValue: arr[k], depth },
          explanation: `Copied remaining left element ${arr[k]} to index ${k}.`,
          explanationTe: `మిగిలిన ఎడమ మూలకం ${arr[k]} ను సూచిక ${k} లోకి కాపీ చేశాము.`,
          incrementWrite: true,
        });
        i++;
        k++;
      }

      while (j < rightPart.length && builder.canContinue()) {
        arr[k] = rightPart[j];
        builder.addStep({
          operation: 'update',
          array: arr,
          range: [left, right],
          modifiedIndices: [k],
          codeLines: { pseudocode: 6, python: 7, javascript: 6, typescript: 6, java: 6, cpp: 6, c: 6 },
          variables: { left, mid, right, k, placedValue: arr[k], depth },
          explanation: `Copied remaining right element ${arr[k]} to index ${k}.`,
          explanationTe: `మిగిలిన కుడి మూలకం ${arr[k]} ను సూచిక ${k} లోకి కాపీ చేశాము.`,
          incrementWrite: true,
        });
        j++;
        k++;
      }
    }

    function sort(left: number, right: number, depth: number) {
      if (!builder.canContinue() || left >= right) return;
      const mid = Math.floor((left + right) / 2);

      builder.addStep({
        operation: 'partition',
        array: arr,
        range: [left, right],
        activeIndices: [mid],
        codeLines: { pseudocode: 3, python: 4, javascript: 3, typescript: 3, java: 3, cpp: 3, c: 3 },
        variables: { left, mid, right, depth },
        explanation: `Dividing range [${left}..${right}] at midpoint ${mid}.`,
        explanationTe: `[${left}..${right}] శ్రేణిని మధ్య బిందువు ${mid} వద్ద విభజిస్తోంది.`,
      });

      sort(left, mid, depth + 1);
      sort(mid + 1, right, depth + 1);
      merge(left, mid, right, depth);
    }

    sort(0, n - 1, 0);

    builder.addStep({
      operation: 'complete',
      array: arr,
      sortedIndices: arr.map((_, idx) => idx),
      codeLines: { pseudocode: 1, python: 1, javascript: 1, typescript: 1, java: 1, cpp: 1, c: 1 },
      variables: { n },
      explanation: 'Merge Sort complete! All elements are sorted.',
      explanationTe: 'మెర్జ్ సార్ట్ పూర్తయింది!',
    });

    return builder.build(arr);
  },
};
