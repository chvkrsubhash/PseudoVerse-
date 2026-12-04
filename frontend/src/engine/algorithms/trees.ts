import { DEFAULT_MAX_STEPS, StepBuilder, validateArrayInput } from '../stepBuilder';
import type { AlgorithmDefinition, AlgorithmInput, ExecutionResult, GraphEdgeData, GraphNodeData } from '../types';
import { L, buildBinaryTreeLayout, code3, learn } from './helpers';

export const binaryTreesTopic: AlgorithmDefinition = {
  id: 'binary-trees',
  name: 'Binary Trees',
  category: 'trees',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Hierarchical tree where each node has at most two children (left and right), traversed level by level.',
  shortDescriptionTe: 'ప్రతి నోడ్‌కు గరిష్టంగా రెండు పిల్లలు (left, right) ఉండే క్రమానుగత నిర్మాణం.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30, 40, 50, 60, 70] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 15 }),
  code: code3(
    `queue = [root]\nwhile queue not empty:\n  node = queue.popFront()\n  visit(node)\n  if node.left: queue.push(node.left)\n  if node.right: queue.push(node.right)`,
    `q = deque([root])\nwhile q:\n    node = q.popleft()\n    visit(node)\n    if node.left: q.append(node.left)\n    if node.right: q.append(node.right)`,
    `const q = [root];\nwhile (q.length) {\n  const node = q.shift();\n  visit(node);\n  if (node.left) q.push(node.left);\n  if (node.right) q.push(node.right);\n}`
  ),
  learning: learn(
    'A Binary Tree connects a root node to at most two subtrees: left and right.',
    'A hierarchical structure of nodes where every node has degree <= 2.',
    ['Start at root (index 0).', 'Left child is at 2*i + 1, right child at 2*i + 2.', 'Traverse level by level.'],
    ['Expression trees', 'DOM / AST trees', 'Decision trees'],
    ['tree-traversals', 'binary-search-trees']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const { nodes, edges } = buildBinaryTreeLayout(arr);
    const builder = new StepBuilder(maxSteps);
    const visited: number[] = [];

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: arr,
      graphNodes: nodes,
      graphEdges: edges,
      codeLines: L(1),
      variables: { nodeCount: arr.length, root: arr[0] },
      explanation: `Initialized Binary Tree with ${arr.length} node(s).`,
    });

    for (let i = 0; i < arr.length && builder.canContinue(); i++) {
      visited.push(i);
      builder.addStep({
        operation: 'visit',
        visualMode: 'tree',
        array: arr,
        graphNodes: nodes,
        graphEdges: edges,
        activeIndices: [i],
        sortedIndices: [...visited],
        codeLines: L(4),
        variables: { visiting: arr[i], index: i, leftChild: arr[2 * i + 1] ?? 'null', rightChild: arr[2 * i + 2] ?? 'null' },
        explanation: `Visited node ${arr[i]} (left: ${arr[2 * i + 1] ?? 'null'}, right: ${arr[2 * i + 2] ?? 'null'}).`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: arr,
      graphNodes: nodes,
      graphEdges: edges,
      sortedIndices: arr.map((_, i) => i),
      codeLines: L(6),
      variables: { order: `[${arr.join(',')}]` },
      explanation: `Level-order traversal complete: [${arr.join(', ')}].`,
    });
    return builder.build(arr);
  },
};

export const treeTraversalsTopic: AlgorithmDefinition = {
  id: 'tree-traversals',
  name: 'Tree Traversals (Inorder)',
  category: 'trees',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Performs Left -> Root -> Right (Inorder) DFS traversal on a binary tree.',
  shortDescriptionTe: 'బైనరీ ట్రీపై Left -> Root -> Right (Inorder) DFS traversal ను నిర్వహిస్తుంది.',
  complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(h)' },
  defaultInput: { array: [40, 20, 60, 10, 30, 50, 70] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 15 }),
  code: code3(
    `procedure inorder(node)\n  if node == null then return\n  inorder(node.left)\n  visit(node)\n  inorder(node.right)`,
    `def inorder(node):\n    if not node: return\n    inorder(node.left)\n    res.append(node.val)\n    inorder(node.right)`,
    `function inorder(node) {\n  if (!node) return;\n  inorder(node.left);\n  res.push(node.val);\n  inorder(node.right);\n}`
  ),
  learning: learn(
    'Inorder traversal visits Left subtree, then Root, then Right subtree—producing sorted order on a BST.',
    'Recursive DFS traversal visiting Left -> Node -> Right.',
    ['Recurse on left child 2*i + 1.', 'Record current node.', 'Recurse on right child 2*i + 2.'],
    ['Extracting sorted keys from a BST', 'Evaluating syntax trees'],
    ['binary-trees', 'binary-search-trees']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const { nodes, edges } = buildBinaryTreeLayout(arr);
    const builder = new StepBuilder(maxSteps);
    const out: number[] = [];
    const visited = new Set<number>();

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: arr,
      graphNodes: nodes,
      graphEdges: edges,
      codeLines: L(1),
      variables: { traversal: 'Inorder (L-Root-R)' },
      explanation: 'Starting Inorder DFS traversal.',
    });

    function dfs(idx: number) {
      if (idx >= arr.length || !builder.canContinue()) return;
      dfs(2 * idx + 1);
      visited.add(idx);
      out.push(arr[idx]);
      builder.addStep({
        operation: 'visit',
        visualMode: 'tree',
        array: arr,
        graphNodes: nodes,
        graphEdges: edges,
        activeIndices: [idx],
        sortedIndices: Array.from(visited),
        codeLines: L(4),
        variables: { visited: arr[idx], output: `[${out.join(',')}]` },
        explanation: `Visited ${arr[idx]} -> Inorder output: [${out.join(', ')}].`,
        incrementCompare: true,
      });
      dfs(2 * idx + 2);
    }
    dfs(0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: arr,
      graphNodes: nodes,
      graphEdges: edges,
      sortedIndices: arr.map((_, i) => i),
      codeLines: L(5),
      variables: { finalOrder: `[${out.join(',')}]` },
      explanation: `Inorder Traversal complete: [${out.join(', ')}].`,
    });
    return builder.build(out);
  },
};

export const lcaTopic: AlgorithmDefinition = {
  id: 'lowest-common-ancestor',
  name: 'Lowest Common Ancestor (LCA)',
  category: 'trees',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Finds the deepest node that is an ancestor of both target nodes p and q.',
  shortDescriptionTe: 'రెండు నోడ్‌లు p మరియు q రెండింటికీ ఉమ్మడిగా ఉన్న లోతైన పూర్వీక నోడ్‌ను కనుగొంటుంది.',
  complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(h)' },
  defaultInput: { array: [3, 5, 1, 6, 2, 0, 8] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 3, maxLen: 15 }),
  code: code3(
    `procedure lca(node, p, q)\n  if node == null or node == p or node == q: return node\n  left = lca(node.left, p, q)\n  right = lca(node.right, p, q)\n  if left and right: return node\n  return left ? left : right`,
    `def lca(root, p, q):\n    if not root or root in (p, q): return root\n    l, r = lca(root.left, p, q), lca(root.right, p, q)\n    return root if l and r else l or r`,
    `function lca(root, p, q) {\n  if (!root || root === p || root === q) return root;\n  const l = lca(root.left, p, q), r = lca(root.right, p, q);\n  return l && r ? root : l || r;\n}`
  ),
  learning: learn(
    'The Lowest Common Ancestor of two nodes p and q is the lowest node in the tree that has both p and q as descendants.',
    'Recursive postorder search returning the split point where p and q diverge.',
    ['If current node equals p or q, return it.', 'Search left and right subtrees.', 'If both return non-null, current node is LCA.'],
    ['Git merge base', 'Network routing trees', 'DOM common container'],
    ['binary-trees', 'binary-search-trees']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array];
    const pIdx = Math.min(3, arr.length - 2);
    const qIdx = Math.min(4, arr.length - 1);
    const { nodes, edges } = buildBinaryTreeLayout(arr, { [pIdx]: 'p', [qIdx]: 'q' });
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: arr,
      graphNodes: nodes,
      graphEdges: edges,
      activeIndices: [pIdx, qIdx],
      codeLines: L(1),
      variables: { p: arr[pIdx], q: arr[qIdx] },
      explanation: `Finding LCA of p = ${arr[pIdx]} and q = ${arr[qIdx]}.`,
    });

    function findLca(idx: number): number | null {
      if (idx >= arr.length) return null;
      if (idx === pIdx || idx === qIdx) {
        builder.addStep({
          operation: 'mark',
          visualMode: 'tree',
          array: arr,
          graphNodes: nodes,
          graphEdges: edges,
          activeIndices: [idx],
          codeLines: L(2),
          variables: { matched: arr[idx] },
          explanation: `Matched target ${arr[idx]} at index ${idx}.`,
        });
        return idx;
      }
      const l = findLca(2 * idx + 1);
      const r = findLca(2 * idx + 2);
      if (l !== null && r !== null) {
        builder.addStep({
          operation: 'complete',
          visualMode: 'tree',
          array: arr,
          graphNodes: nodes,
          graphEdges: edges,
          foundIndex: idx,
          sortedIndices: [idx],
          codeLines: L(5),
          variables: { lca: arr[idx], leftMatch: arr[l], rightMatch: arr[r] },
          explanation: `Both subtrees returned matches -> LCA is ${arr[idx]}!`,
        });
        return idx;
      }
      return l ?? r;
    }

    const ans = findLca(0) ?? 0;
    return builder.build(arr, ans);
  },
};

export const bstTopic: AlgorithmDefinition = {
  id: 'binary-search-trees',
  name: 'Binary Search Trees (BST)',
  category: 'trees',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  requiresTarget: true,
  targetLabel: 'Search Key',
  shortDescription: 'Ordered binary tree where left < node < right, enabling O(h) search and insertion.',
  shortDescriptionTe: 'left < node < right నియమాన్ని పాటిస్తూ O(h) శోధనను అందించే బైనరీ సెర్చ్ ట్రీ.',
  complexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)', space: 'O(n)' },
  defaultInput: { array: [40, 20, 60, 10, 30, 50, 70], target: 30 },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 1, maxLen: 15 }),
  code: code3(
    `while curr != null:\n  if target == curr.val: return curr\n  curr = target < curr.val ? curr.left : curr.right`,
    `while curr:\n    if target == curr.val: return curr\n    curr = curr.left if target < curr.val else curr.right`,
    `while (curr) {\n  if (target === curr.val) return curr;\n  curr = target < curr.val ? curr.left : curr.right;\n}`
  ),
  learning: learn(
    'A BST maintains the invariant that every key in the left subtree is smaller and every key in the right subtree is larger.',
    'A binary tree supporting O(log n) average search, insert, and delete.',
    ['Build BST by inserting elements.', 'Compare target with current node.', 'Branch left if smaller, right if larger.'],
    ['In-memory ordered indexes', 'Auto-balancing maps/sets'],
    ['bst-deletion', 'balanced-trees', 'binary-search']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array].sort((a, b) => a - b);
    // Build balanced BST level-order from sorted input so BST property holds strictly
    const treeArr: (number | null)[] = [];
    function fill(l: number, r: number, idx: number) {
      if (l > r || idx >= 15) return;
      const m = Math.floor((l + r) / 2);
      treeArr[idx] = arr[m];
      fill(l, m - 1, 2 * idx + 1);
      fill(m + 1, r, 2 * idx + 2);
    }
    fill(0, arr.length - 1, 0);
    const { nodes, edges } = buildBinaryTreeLayout(treeArr);
    const target = input.target ?? arr[Math.floor(arr.length / 2)];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: treeArr.map((v) => v ?? 0),
      graphNodes: nodes,
      graphEdges: edges,
      codeLines: L(1),
      variables: { target, root: treeArr[0] ?? null },
      explanation: `Searching BST for target = ${target}.`,
    });

    let curr = 0;
    while (curr < treeArr.length && treeArr[curr] !== null && treeArr[curr] !== undefined) {
      const val = treeArr[curr]!;
      builder.addStep({
        operation: 'compare',
        visualMode: 'tree',
        array: treeArr.map((v) => v ?? 0),
        graphNodes: nodes,
        graphEdges: edges,
        comparedIndices: [curr],
        codeLines: L(2),
        variables: { currVal: val, target },
        explanation: `Comparing target (${target}) with node ${val}.`,
        incrementCompare: true,
      });
      if (val === target) {
        builder.addStep({
          operation: 'complete',
          visualMode: 'tree',
          array: treeArr.map((v) => v ?? 0),
          graphNodes: nodes,
          graphEdges: edges,
          foundIndex: curr,
          sortedIndices: [curr],
          codeLines: L(2),
          variables: { found: val },
          explanation: `Found ${target} in BST!`,
        });
        return builder.build(arr, curr);
      }
      curr = target < val ? 2 * curr + 1 : 2 * curr + 2;
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: treeArr.map((v) => v ?? 0),
      graphNodes: nodes,
      graphEdges: edges,
      foundIndex: -1,
      codeLines: L(3),
      variables: { found: false },
      explanation: `${target} not found in BST.`,
    });
    return builder.build(arr, -1);
  },
};

export const bstDeletionTopic: AlgorithmDefinition = {
  id: 'bst-deletion',
  name: 'BST Deletion',
  category: 'trees',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Handles the 3 cases of BST removal: leaf, 1 child, or 2 children (inorder successor).',
  shortDescriptionTe: 'BST తొలగింపు యొక్క 3 సందర్భాలు: ఆకు నోడ్, 1 బిడ్డ, లేదా 2 పిల్లలు (inorder successor).',
  complexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)', space: 'O(h)' },
  defaultInput: { array: [10, 20, 30, 40, 50, 60, 70] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 3, maxLen: 15 }),
  code: code3(
    `if key < root.val: root.left = delete(root.left, key)\nelse if key > root.val: root.right = delete(root.right, key)\nelse:\n  if 0 or 1 child: return nonNullChild\n  succ = minValue(root.right)\n  root.val = succ.val; root.right = delete(root.right, succ.val)`,
    `# Replace 2-child node with its inorder successor (min of right subtree)`,
    `// Case 1: Leaf -> null; Case 2: 1 child -> child; Case 3: 2 children -> inorder successor`
  ),
  learning: learn(
    'Deleting a node with two children preserves the BST invariant by replacing its value with its inorder successor (minimum of the right subtree).',
    'Three-case removal in a Binary Search Tree.',
    ['Locate target node (root 40).', 'Find inorder successor in right subtree (50).', 'Copy 50 to root and remove duplicate 50.'],
    ['Ordered databases', 'Dynamic sorted sets'],
    ['binary-search-trees', 'balanced-trees']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array].sort((a, b) => a - b);
    const treeArr: (number | null)[] = [];
    function fill(l: number, r: number, idx: number) {
      if (l > r || idx >= 7) return;
      const m = Math.floor((l + r) / 2);
      treeArr[idx] = arr[m];
      fill(l, m - 1, 2 * idx + 1);
      fill(m + 1, r, 2 * idx + 2);
    }
    fill(0, arr.length - 1, 0);
    const { nodes, edges } = buildBinaryTreeLayout(treeArr);
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: treeArr.map((v) => v ?? 0),
      graphNodes: nodes,
      graphEdges: edges,
      activeIndices: [0],
      codeLines: L(1),
      variables: { deleting: treeArr[0] ?? 0 },
      explanation: `Deleting root ${treeArr[0]} (2-child case).`,
    });

    // Inorder successor in a 7-node BST is index 5 (leftmost of right subtree) or 2
    const succIdx = treeArr[5] !== undefined ? 5 : 2;
    const succVal = treeArr[succIdx] ?? 0;
    builder.addStep({
      operation: 'compare',
      visualMode: 'tree',
      array: treeArr.map((v) => v ?? 0),
      graphNodes: nodes,
      graphEdges: edges,
      comparedIndices: [succIdx],
      codeLines: L(5),
      variables: { inorderSuccessor: succVal },
      explanation: `Found inorder successor: ${succVal} (minimum in right subtree).`,
      incrementCompare: true,
    });

    treeArr[0] = succVal;
    treeArr[succIdx] = null;
    const updated = buildBinaryTreeLayout(treeArr);
    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: treeArr.map((v) => v ?? 0),
      graphNodes: updated.nodes,
      graphEdges: updated.edges,
      sortedIndices: [0],
      codeLines: L(6),
      variables: { newRoot: succVal },
      explanation: `Replaced deleted node with ${succVal} and removed old successor node.`,
      incrementWrite: true,
    });
    return builder.build(treeArr.filter((v): v is number => v !== null));
  },
};

export const balancedTreesTopic: AlgorithmDefinition = {
  id: 'balanced-trees',
  name: 'Balanced Trees (AVL Rotation)',
  category: 'trees',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Self-balancing AVL tree performing a Left/Right rotation when |height(L) - height(R)| > 1.',
  shortDescriptionTe: 'ఎత్తు వ్యత్యాసం 1 కంటే ఎక్కువైనప్పుడు Left/Right రోటేషన్ చేసే AVL స్వీయ-సమతుల్య ట్రీ.',
  complexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' },
  defaultInput: { array: [10, 20, 30] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 3, maxLen: 7 }),
  code: code3(
    `// Right-Right imbalance -> Left Rotation\ny = x.right\nx.right = y.left\ny.left = x`,
    `def left_rotate(x):\n    y = x.right\n    x.right = y.left\n    y.left = x\n    return y`,
    `function leftRotate(x) {\n  const y = x.right;\n  x.right = y.left;\n  y.left = x;\n  return y;\n}`
  ),
  learning: learn(
    'AVL Trees guarantee O(log n) worst-case height by rotating unbalanced subtrees whenever the balance factor exceeds ±1.',
    'Height-balanced BST maintaining |bf| <= 1 via O(1) rotations.',
    ['Insert [10, 20, 30] creating a right-skewed chain.', 'Detect balance factor -2 at 10.', 'Perform Left Rotation -> 20 becomes balanced root.'],
    ['std::map / TreeMap', 'In-memory range indexes'],
    ['binary-search-trees', 'bst-deletion']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const vals = [...input.array].slice(0, 3).sort((a, b) => a - b);
    const skewed: (number | null)[] = [vals[0], null, vals[1], null, null, null, vals[2]];
    const skewLayout = buildBinaryTreeLayout(skewed, { 0: 'bf=-2' });
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: vals,
      graphNodes: skewLayout.nodes,
      graphEdges: skewLayout.edges,
      modifiedIndices: [0],
      codeLines: L(1),
      variables: { imbalanceAt: vals[0], balanceFactor: -2 },
      explanation: `Right-Right skew detected at ${vals[0]} (balance factor = -2).`,
    });

    const balanced: (number | null)[] = [vals[1], vals[0], vals[2]];
    const balLayout = buildBinaryTreeLayout(balanced, { 0: 'bf=0' });
    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: [vals[1], vals[0], vals[2]],
      graphNodes: balLayout.nodes,
      graphEdges: balLayout.edges,
      sortedIndices: [0, 1, 2],
      codeLines: L(4),
      variables: { newRoot: vals[1], balanceFactor: 0 },
      explanation: `Left Rotation complete! ${vals[1]} is now the balanced root (bf = 0).`,
      incrementWrite: true,
    });
    return builder.build([vals[1], vals[0], vals[2]]);
  },
};

export const triesTopic: AlgorithmDefinition = {
  id: 'tries',
  name: 'Tries (Prefix Tree)',
  category: 'trees',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  requiresText: true,
  shortDescription: 'Character-by-character prefix tree enabling O(L) autocomplete and word lookup.',
  shortDescriptionTe: 'O(L) ఆటోకంప్లీట్ మరియు పద శోధన కోసం అక్షరం అక్షరంగా నిర్మించే ప్రిఫిక్స్ ట్రీ.',
  complexity: { best: 'O(L)', average: 'O(L)', worst: 'O(L)', space: 'O(N * L)' },
  defaultInput: { array: [], text: 'CAT' },
  validateInput: (i) => {
    if (!i.text || !/^[a-zA-Z]{1,6}$/.test(i.text.trim())) {
      return { valid: false, error: 'Enter a 1–6 letter word (e.g. CAT).' };
    }
    return { valid: true };
  },
  code: code3(
    `curr = root\nfor ch in word:\n  if ch not in curr.children: curr.children[ch] = new TrieNode()\n  curr = curr.children[ch]\ncurr.isEnd = true`,
    `curr = root\nfor ch in word:\n    curr = curr.children.setdefault(ch, TrieNode())\ncurr.is_end = True`,
    `let curr = root;\nfor (const ch of word) {\n  curr.children[ch] ??= new TrieNode();\n  curr = curr.children[ch];\n}\ncurr.isEnd = true;`
  ),
  learning: learn(
    'A Trie stores strings character-by-character along edges from the root, sharing common prefixes.',
    'A prefix tree supporting O(wordLength) insertion and prefix queries.',
    ['Start at root.', 'Insert/follow edge for each character.', 'Mark final node as end-of-word.'],
    ['Autocomplete / Typeahead', 'Spell checkers', 'IP longest-prefix routing'],
    ['binary-trees', 'kmp-search']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const word = (input.text ?? 'CAT').trim().toUpperCase().slice(0, 6);
    const nodes: GraphNodeData[] = [{ id: 0, label: 'root', x: 280, y: 40 }];
    const edges: GraphEdgeData[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: [0],
      graphNodes: [...nodes],
      graphEdges: [],
      codeLines: L(1),
      variables: { word },
      explanation: `Inserting "${word}" into Trie starting at root.`,
    });

    for (let i = 0; i < word.length; i++) {
      const isEnd = i === word.length - 1;
      nodes.push({
        id: i + 1,
        label: word[i],
        x: 280 + (i % 2 === 0 ? -24 : 24),
        y: 40 + (i + 1) * 46,
        badge: isEnd ? 'END' : undefined,
      });
      edges.push({ from: i, to: i + 1, directed: true });
      builder.addStep({
        operation: 'insert',
        visualMode: 'tree',
        array: nodes.map((n) => n.id),
        graphNodes: [...nodes],
        graphEdges: [...edges],
        activeIndices: [i + 1],
        codeLines: L(isEnd ? 5 : 3),
        variables: { char: word[i], depth: i + 1, isEnd },
        explanation: isEnd ? `Marked '${word[i]}' as end-of-word.` : `Added/followed Trie node '${word[i]}'.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: nodes.map((n) => n.id),
      graphNodes: [...nodes],
      graphEdges: [...edges],
      sortedIndices: nodes.map((_, idx) => idx),
      codeLines: L(5),
      variables: { insertedWord: word },
      explanation: `Trie insertion complete for "${word}".`,
    });
    return builder.build(nodes.map((n) => n.id));
  },
};

export const segmentTreesTopic: AlgorithmDefinition = {
  id: 'segment-trees',
  name: 'Segment Trees',
  category: 'trees',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Binary tree storing range aggregates (sum/min/max) for O(log n) updates and range queries.',
  shortDescriptionTe: 'O(log n) అప్‌డేట్ మరియు శ్రేణి ప్రశ్నల కోసం శ్రేణి మొత్తాలను నిల్వ చేసే సెగ్మెంట్ ట్రీ.',
  complexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)', space: 'O(4n)' },
  defaultInput: { array: [2, 5, 1, 4] },
  validateInput: (i) => validateArrayInput(i.array, { minLen: 2, maxLen: 8 }),
  code: code3(
    `build(node, l, r):\n  if l == r: tree[node] = arr[l]\n  else:\n    mid = (l + r) / 2\n    tree[node] = build(2*node+1) + build(2*node+2)`,
    `def build(node, l, r):\n    if l == r: tree[node] = arr[l]\n    else:\n        mid = (l + r) // 2\n        tree[node] = build(2*node+1, l, mid) + build(2*node+2, mid+1, r)`,
    `function build(node, l, r) {\n  if (l === r) return (tree[node] = arr[l]);\n  const mid = (l + r) >> 1;\n  return (tree[node] = build(2*node+1, l, mid) + build(2*node+2, mid+1, r));\n}`
  ),
  learning: learn(
    'A Segment Tree supports both dynamic point updates and arbitrary range queries in O(log n) time.',
    'A binary tree over array intervals where each internal node merges its two children.',
    ['Leaves store single elements.', 'Internal nodes store sum of left + right children.'],
    ['Dynamic Range Sum / Min / Max queries', 'Competitive programming'],
    ['prefix-sums', 'binary-trees']
  ),
  execute: (input: AlgorithmInput, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const arr = [...input.array].slice(0, 4);
    const tree: (number | null)[] = new Array(7).fill(0);
    const builder = new StepBuilder(maxSteps);

    function build(node: number, l: number, r: number): number {
      if (l === r) {
        tree[node] = arr[l] ?? 0;
        return tree[node]!;
      }
      const m = Math.floor((l + r) / 2);
      const sum = build(2 * node + 1, l, m) + build(2 * node + 2, m + 1, r);
      tree[node] = sum;
      return sum;
    }
    build(0, 0, arr.length - 1);
    const layout = buildBinaryTreeLayout(tree);

    builder.addStep({
      operation: 'init',
      visualMode: 'tree',
      array: tree.map((v) => v ?? 0),
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      codeLines: L(1),
      variables: { input: `[${arr.join(',')}]`, rootSum: tree[0] },
      explanation: `Built Segment Tree for [${arr.join(', ')}]. Root stores total sum = ${tree[0]}.`,
      incrementWrite: true,
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'tree',
      array: tree.map((v) => v ?? 0),
      graphNodes: layout.nodes,
      graphEdges: layout.edges,
      sortedIndices: layout.nodes.map((n) => n.id),
      codeLines: L(5),
      variables: { totalSum: tree[0] },
      explanation: `Segment Tree ready for O(log n) range queries and updates.`,
    });
    return builder.build(tree.map((v) => v ?? 0));
  },
};

export const TREES_ALGORITHMS: AlgorithmDefinition[] = [
  binaryTreesTopic,
  treeTraversalsTopic,
  lcaTopic,
  bstTopic,
  bstDeletionTopic,
  balancedTreesTopic,
  triesTopic,
  segmentTreesTopic,
];

