import type { AlgorithmTemplate } from './types';

export const ALGORITHM_TEMPLATES: AlgorithmTemplate[] = [
  {
    id: 'linear-search',
    name: 'Linear Search',
    language: 'python',
    description: 'Scans an array sequentially to find target. O(n) worst case.',
    code: `def solve(arr, target=None):
    if target is None and len(arr) > 0:
        target = arr[-1]
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1
`,
    defaultInput: {
      rawInput: '[12, 45, 7, 23, 89, 34, 56]',
      inputKind: 'array',
      targetValue: '89',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 5000, 10000],
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    language: 'python',
    description: 'Halves a sorted search space each step. O(log n) time, O(1) space.',
    code: `def solve(arr, target=None):
    if target is None and len(arr) > 0:
        target = arr[-1]
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
`,
    defaultInput: {
      rawInput: '[3, 8, 14, 21, 35, 42, 68, 91]',
      inputKind: 'sorted-array',
      targetValue: '42',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 5000, 10000],
  },
  {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    language: 'python',
    description: 'Adjacent-swap quadratic sort. O(n²) average/worst time, O(1) space.',
    code: `def solve(arr, target=None):
    a = list(arr)
    n = len(a)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a
`,
    defaultInput: {
      rawInput: '[64, 34, 25, 12, 22, 11, 90]',
      inputKind: 'array',
      targetValue: '',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 250, 500, 1000],
  },
  {
    id: 'merge-sort',
    name: 'Merge Sort',
    language: 'python',
    description: 'Divide-and-conquer stable sort. O(n log n) time, O(n) auxiliary space.',
    code: `def solve(arr, target=None):
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = solve(arr[:mid])
    right = solve(arr[mid:])
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged
`,
    defaultInput: {
      rawInput: '[38, 27, 43, 3, 9, 82, 10]',
      inputKind: 'array',
      targetValue: '',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 2500],
  },
  {
    id: 'two-sum-hashmap',
    name: 'Two Sum (Hash Map)',
    language: 'python',
    description: 'Single-pass complement lookup using a dict. O(n) time, O(n) space.',
    code: `def solve(arr, target=None):
    if target is None and len(arr) >= 2:
        target = arr[0] + arr[-1]
    seen = {}
    for i, num in enumerate(arr):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []
`,
    defaultInput: {
      rawInput: '[2, 7, 11, 15, 23, 31]',
      inputKind: 'array',
      targetValue: '26',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 5000, 10000],
  },
  {
    id: 'fib-recursive',
    name: 'Fibonacci (Naive Recursion)',
    language: 'python',
    description: 'Exponential call tree without memoization. O(2ⁿ) time, O(n) stack.',
    code: `def solve(n, target=None):
    if isinstance(n, list):
        n = min(20, len(n))
    if n <= 1:
        return n
    return solve(n - 1) + solve(n - 2)
`,
    defaultInput: {
      rawInput: '10',
      inputKind: 'integer',
      targetValue: '',
      stdinText: '',
    },
    defaultSizes: [4, 8, 12, 16, 20, 22],
  },
  {
    id: 'cpp-binary-search',
    name: 'Binary Search (C++)',
    language: 'cpp',
    description: 'C++ Solution class binary search in O(log n) time.',
    code: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int low = 0, high = nums.size() - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
};
`,
    defaultInput: {
      rawInput: '[2, 7, 11, 15, 22, 30]',
      inputKind: 'sorted-array',
      targetValue: '22',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 2500],
  },
  {
    id: 'java-two-sum',
    name: 'Two Sum (Java)',
    language: 'java',
    description: 'Java HashMap one-pass Two Sum in O(n) time.',
    code: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) {
                return new int[]{map.get(need), i};
            }
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}
`,
    defaultInput: {
      rawInput: '[2, 7, 11, 15]',
      inputKind: 'array',
      targetValue: '9',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 2500],
  },
  {
    id: 'js-linear-search',
    name: 'Linear Search (JavaScript)',
    language: 'javascript',
    description: 'JavaScript Web Worker sequential scan example.',
    code: `function solve(arr, target) {
  if (target === undefined && arr.length > 0) {
    target = arr[arr.length - 1];
  }
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}
`,
    defaultInput: {
      rawInput: '[10, 20, 30, 40, 50]',
      inputKind: 'array',
      targetValue: '40',
      stdinText: '',
    },
    defaultSizes: [10, 50, 100, 500, 1000, 5000, 10000],
  },
];

export interface ComparisonPreset {
  id: string;
  label: string;
  leftTitle: string;
  rightTitle: string;
  leftCode: string;
  rightCode: string;
  sizes: number[];
}

export const COMPARISON_PRESETS: ComparisonPreset[] = [
  {
    id: 'linear-vs-binary',
    label: 'Linear Search vs Binary Search',
    leftTitle: 'Linear Search O(n)',
    rightTitle: 'Binary Search O(log n)',
    leftCode: ALGORITHM_TEMPLATES[0].code,
    rightCode: ALGORITHM_TEMPLATES[1].code,
    sizes: [10, 50, 100, 500, 1000, 5000, 10000],
  },
  {
    id: 'bubble-vs-merge',
    label: 'Bubble Sort vs Merge Sort',
    leftTitle: 'Bubble Sort O(n²)',
    rightTitle: 'Merge Sort O(n log n)',
    leftCode: ALGORITHM_TEMPLATES[2].code,
    rightCode: ALGORITHM_TEMPLATES[3].code,
    sizes: [10, 50, 100, 250, 500, 1000],
  },
];

