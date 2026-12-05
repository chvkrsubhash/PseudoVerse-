import type { DebuggerTemplate } from './types';

export const DEBUGGER_TEMPLATES: DebuggerTemplate[] = [
  {
    id: 'two-pointers-sum',
    name: 'Two Pointers (Pair Sum)',
    description: 'Walk two index pointers inward on a sorted array.',
    entryPoint: 'two_sum_sorted',
    recommendedMode: 'two-pointers',
    expectedOutput: '[1, 3]',
    params: [
      { id: 'p1', name: 'nums', type: 'array', value: '[2, 7, 11, 15, 20]' },
      { id: 'p2', name: 'target', type: 'int', value: '22' },
    ],
    code: `def two_sum_sorted(nums, target):
    lo = 0
    hi = len(nums) - 1
    while lo < hi:
        curr = nums[lo] + nums[hi]
        if curr == target:
            return [lo, hi]
        elif curr < target:
            lo += 1
        else:
            hi -= 1
    return []
`,
  },
  {
    id: 'sliding-window-max',
    name: 'Sliding Window (Max Sum)',
    description: 'Maintain a k-sized window over an array.',
    entryPoint: 'max_window',
    recommendedMode: 'sliding-window',
    expectedOutput: '16',
    params: [
      { id: 'p1', name: 'arr', type: 'array', value: '[4, 2, 1, 7, 8, 1, 2, 8]' },
      { id: 'p2', name: 'k', type: 'int', value: '3' },
    ],
    code: `def max_window(arr, k):
    win_sum = sum(arr[:k])
    best = win_sum
    start = 0
    for end in range(k, len(arr)):
        win_sum += arr[end] - arr[start]
        start += 1
        if win_sum > best:
            best = win_sum
    return best
`,
  },
  {
    id: 'linked-list-reverse',
    name: 'Linked List Reversal',
    description: 'Reverse a singly linked list using prev/curr/nxt pointers.',
    entryPoint: 'reverse_list',
    recommendedMode: 'linked-list',
    params: [{ id: 'p1', name: 'head', type: 'linked-list', value: '[10, 20, 30, 40]' }],
    code: `def reverse_list(head):
    prev = None
    curr = head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev
`,
  },
  {
    id: 'binary-tree-dfs',
    name: 'Binary Tree Inorder DFS',
    description: 'Traverse a binary tree recursively and collect node values.',
    entryPoint: 'inorder',
    recommendedMode: 'tree',
    expectedOutput: '[4, 2, 5, 1, 3]',
    params: [{ id: 'p1', name: 'root', type: 'tree', value: '[1, 2, 3, 4, 5]' }],
    code: `def inorder(root):
    res = []
    def dfs(node):
        if node is None:
            return
        dfs(node.left)
        res.append(node.val)
        dfs(node.right)
    dfs(root)
    return res
`,
  },
  {
    id: 'graph-bfs',
    name: 'Graph BFS Traversal',
    description: 'Breadth-first traversal using a queue and visited set.',
    entryPoint: 'bfs',
    recommendedMode: 'graph',
    expectedOutput: "['A', 'B', 'C', 'D', 'E']",
    params: [
      {
        id: 'p1',
        name: 'graph',
        type: 'graph',
        value: '{"A": ["B", "C"], "B": ["D"], "C": ["E"], "D": [], "E": []}',
      },
      { id: 'p2', name: 'start', type: 'string', value: 'A' },
    ],
    code: `from collections import deque

def bfs(graph, start):
    visited = set([start])
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                queue.append(nxt)
    return order
`,
  },
  {
    id: 'leetcode-solution',
    name: 'LeetCode Solution Class',
    description: 'Standard class Solution method with hash map lookup.',
    entryPoint: 'Solution.twoSum',
    recommendedMode: 'hash-map',
    expectedOutput: '[0, 1]',
    params: [
      { id: 'p1', name: 'nums', type: 'array', value: '[2, 7, 11, 15]' },
      { id: 'p2', name: 'target', type: 'int', value: '9' },
    ],
    code: `class Solution:
    def twoSum(self, nums, target):
        seen = {}
        for i, x in enumerate(nums):
            need = target - x
            if need in seen:
                return [seen[need], i]
            seen[x] = i
        return []
`,
  },
];

