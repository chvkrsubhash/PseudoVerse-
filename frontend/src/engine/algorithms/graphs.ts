import { DEFAULT_MAX_STEPS, StepBuilder } from '../stepBuilder';
import type { AlgorithmDefinition, ExecutionResult, GraphEdgeData, GraphNodeData } from '../types';
import { L, code3, learn } from './helpers';

const SAMPLE_NODES: GraphNodeData[] = [
  { id: 0, label: 'A', x: 90, y: 120 },
  { id: 1, label: 'B', x: 210, y: 55 },
  { id: 2, label: 'C', x: 210, y: 185 },
  { id: 3, label: 'D', x: 350, y: 55 },
  { id: 4, label: 'E', x: 350, y: 185 },
  { id: 5, label: 'F', x: 470, y: 120 },
];

const SAMPLE_EDGES: GraphEdgeData[] = [
  { from: 0, to: 1, weight: 4 },
  { from: 0, to: 2, weight: 2 },
  { from: 1, to: 2, weight: 1 },
  { from: 1, to: 3, weight: 5 },
  { from: 2, to: 4, weight: 8 },
  { from: 3, to: 4, weight: 2 },
  { from: 3, to: 5, weight: 6 },
  { from: 4, to: 5, weight: 3 },
];

const DAG_EDGES: GraphEdgeData[] = [
  { from: 0, to: 1, directed: true },
  { from: 0, to: 2, directed: true },
  { from: 1, to: 3, directed: true },
  { from: 2, to: 3, directed: true },
  { from: 3, to: 4, directed: true },
  { from: 4, to: 5, directed: true },
];

function adjList(n: number, edges: GraphEdgeData[], directed = false) {
  const adj: { to: number; w: number; edgeIdx: number }[][] = Array.from({ length: n }, () => []);
  edges.forEach((e, idx) => {
    adj[e.from].push({ to: e.to, w: e.weight ?? 1, edgeIdx: idx });
    if (!directed) adj[e.to].push({ to: e.from, w: e.weight ?? 1, edgeIdx: idx });
  });
  return adj;
}

export const graphRepresentationTopic: AlgorithmDefinition = {
  id: 'graph-representation',
  name: 'Graph Representation',
  category: 'graphs',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Represents vertices V and edges E as an Adjacency Matrix or Adjacency List.',
  shortDescriptionTe: 'శీర్షాలు V మరియు అంచులు E లను Adjacency Matrix లేదా Adjacency List గా సూచిస్తుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V²)', space: 'O(V + E)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `adj[u].append(v)   // Adjacency List O(V + E)\nmatrix[u][v] = w   // Adjacency Matrix O(V^2)`,
    `adj = {i: [] for i in range(V)}\nfor u, v, w in edges: adj[u].append((v, w))`,
    `const adj = Array.from({ length: V }, () => []);\nfor (const [u, v, w] of edges) adj[u].push([v, w]);`
  ),
  learning: learn(
    'Sparse graphs use Adjacency Lists O(V + E); dense graphs or O(1) edge checks use an Adjacency Matrix O(V²).',
    'Standard graph storage formats: Adjacency List vs Adjacency Matrix.',
    ['Inspect vertices 0..5.', 'Map each edge (u, v) into adjacency structure.'],
    ['Social networks', 'Road maps', 'Web link graphs'],
    ['bfs', 'dfs']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const builder = new StepBuilder(maxSteps);
    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [0, 1, 2, 3, 4, 5],
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      codeLines: L(1),
      variables: { vertices: 6, edges: SAMPLE_EDGES.length },
      explanation: `Graph with |V| = 6 vertices and |E| = ${SAMPLE_EDGES.length} weighted edges.`,
    });
    for (let u = 0; u < SAMPLE_NODES.length; u++) {
      const activeEdges = SAMPLE_EDGES.map((e) => ({ ...e, active: e.from === u || e.to === u }));
      builder.addStep({
        operation: 'visit',
        visualMode: 'graph',
        array: [0, 1, 2, 3, 4, 5],
        graphNodes: SAMPLE_NODES,
        graphEdges: activeEdges,
        activeIndices: [u],
        codeLines: L(1),
        variables: { vertex: SAMPLE_NODES[u].label, degree: activeEdges.filter((e) => e.active).length },
        explanation: `Vertex ${SAMPLE_NODES[u].label} adjacency list has ${activeEdges.filter((e) => e.active).length} incident edge(s).`,
      });
    }
    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: [0, 1, 2, 3, 4, 5],
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(2),
      variables: { spaceList: 'O(V+E)', spaceMatrix: 'O(V²)' },
      explanation: 'Graph Representation overview complete.',
    });
    return builder.build([0, 1, 2, 3, 4, 5]);
  },
};

export const bfsTopic: AlgorithmDefinition = {
  id: 'bfs',
  name: 'Breadth-First Search (BFS)',
  category: 'graphs',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Explores a graph level by level using a FIFO Queue, finding unweighted shortest paths.',
  shortDescriptionTe: 'FIFO క్యూతో గ్రాఫ్‌ను స్థాయి వారీగా అన్వేషిస్తూ అతి తక్కువ అంచుల మార్గాన్ని కనుగొంటుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `queue = [start]; visited.add(start)\nwhile queue not empty:\n  u = queue.popFront()\n  for v in adj[u]:\n    if v not in visited: visited.add(v); queue.push(v)`,
    `q = deque([start]); visited = {start}\nwhile q:\n    u = q.popleft()\n    for v in adj[u]:\n        if v not in visited: visited.add(v); q.append(v)`,
    `const q = [start], visited = new Set([start]);\nwhile (q.length) {\n  const u = q.shift();\n  for (const v of adj[u]) if (!visited.has(v)) { visited.add(v); q.push(v); }\n}`
  ),
  learning: learn(
    'BFS visits all neighbors at distance d before moving to distance d + 1.',
    'Level-order graph traversal using a FIFO queue.',
    ['Enqueue start vertex A and mark visited.', 'Dequeue u, enqueue all unvisited neighbors v.'],
    ['Unweighted shortest path', 'Social network degrees of separation', 'Web crawlers'],
    ['dfs', 'shortest-paths-dijkstra', 'queues']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const adj = adjList(6, SAMPLE_EDGES);
    const q = [0];
    const visited = new Set([0]);
    const order: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [],
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      activeIndices: [0],
      codeLines: L(1),
      variables: { queue: '[A]', visited: '{A}' },
      explanation: 'Started BFS at vertex A.',
    });

    while (q.length > 0 && builder.canContinue()) {
      const u = q.shift()!;
      order.push(u);
      builder.addStep({
        operation: 'visit',
        visualMode: 'graph',
        array: [...order],
        graphNodes: SAMPLE_NODES,
        graphEdges: SAMPLE_EDGES,
        activeIndices: [u],
        sortedIndices: [...order],
        codeLines: L(3),
        variables: { current: SAMPLE_NODES[u].label, queue: `[${q.map((x) => SAMPLE_NODES[x].label).join(',')}]` },
        explanation: `Dequeued and visited ${SAMPLE_NODES[u].label}.`,
        incrementCompare: true,
      });

      for (const edge of adj[u]) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          q.push(edge.to);
          const edgesHi = SAMPLE_EDGES.map((e, i) => ({ ...e, active: i === edge.edgeIdx }));
          builder.addStep({
            operation: 'enqueue',
            visualMode: 'graph',
            array: [...order],
            graphNodes: SAMPLE_NODES,
            graphEdges: edgesHi,
            activeIndices: [u],
            comparedIndices: [edge.to],
            sortedIndices: [...order],
            codeLines: L(5),
            variables: { discovered: SAMPLE_NODES[edge.to].label, queue: `[${q.map((x) => SAMPLE_NODES[x].label).join(',')}]` },
            explanation: `Discovered ${SAMPLE_NODES[edge.to].label} from ${SAMPLE_NODES[u].label}; enqueued.`,
            incrementWrite: true,
          });
        }
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: order,
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      sortedIndices: order,
      codeLines: L(5),
      variables: { bfsOrder: order.map((x) => SAMPLE_NODES[x].label).join(' -> ') },
      explanation: `BFS complete: ${order.map((x) => SAMPLE_NODES[x].label).join(' -> ')}.`,
    });
    return builder.build(order);
  },
};

export const dfsTopic: AlgorithmDefinition = {
  id: 'dfs',
  name: 'Depth-First Search (DFS)',
  category: 'graphs',
  difficulty: 'Beginner',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Explores as deep as possible along each branch before backtracking via recursion/stack.',
  shortDescriptionTe: 'తిరిగి వెనక్కి వచ్చే ముందు ప్రతి శాఖలో వీలైనంత లోతుగా అన్వేషిస్తుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `procedure dfs(u)\n  visited.add(u)\n  for v in adj[u]:\n    if v not in visited: dfs(v)`,
    `def dfs(u):\n    visited.add(u)\n    for v in adj[u]:\n        if v not in visited: dfs(v)`,
    `function dfs(u) {\n  visited.add(u);\n  for (const v of adj[u]) if (!visited.has(v)) dfs(v);\n}`
  ),
  learning: learn(
    'DFS plunges deep down one path until hitting a dead end, then backtracks.',
    'Stack/recursion-driven O(V + E) graph traversal.',
    ['Mark u visited.', 'Recursively visit first unvisited neighbor v.'],
    ['Cycle detection', 'Topological sort', 'Maze solving & SCCs'],
    ['bfs', 'cycle-detection', 'topological-sort']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const adj = adjList(6, SAMPLE_EDGES);
    const visited = new Set<number>();
    const order: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [],
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      codeLines: L(1),
      variables: { start: 'A' },
      explanation: 'Started DFS from vertex A.',
    });

    function dfs(u: number) {
      visited.add(u);
      order.push(u);
      builder.addStep({
        operation: 'visit',
        visualMode: 'graph',
        array: [...order],
        graphNodes: SAMPLE_NODES,
        graphEdges: SAMPLE_EDGES,
        activeIndices: [u],
        sortedIndices: [...order],
        codeLines: L(2),
        variables: { current: SAMPLE_NODES[u].label, order: order.map((x) => SAMPLE_NODES[x].label).join(',') },
        explanation: `Visited ${SAMPLE_NODES[u].label}.`,
        incrementCompare: true,
      });
      for (const edge of adj[u]) {
        if (!visited.has(edge.to)) dfs(edge.to);
      }
    }
    dfs(0);

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: order,
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      sortedIndices: order,
      codeLines: L(4),
      variables: { dfsOrder: order.map((x) => SAMPLE_NODES[x].label).join(' -> ') },
      explanation: `DFS complete: ${order.map((x) => SAMPLE_NODES[x].label).join(' -> ')}.`,
    });
    return builder.build(order);
  },
};

export const connectedComponentsTopic: AlgorithmDefinition = {
  id: 'connected-components',
  name: 'Connected Components',
  category: 'graphs',
  difficulty: 'Beginner',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Counts and labels disjoint connected subgraphs using repeated DFS/BFS sweeps.',
  shortDescriptionTe: 'DFS/BFS ద్వారా వేర్వేరు అనుసంధానిత ఉప-గ్రాఫ్‌లను లెక్కించి లేబుల్ చేస్తుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `components = 0\nfor v in V:\n  if v not visited:\n    components++; dfs(v)`,
    `count = 0\nfor v in range(V):\n    if v not in visited: count += 1; dfs(v)`,
    `let count = 0;\nfor (let v = 0; v < V; v++) if (!visited.has(v)) { count++; dfs(v); }`
  ),
  learning: learn(
    'Running DFS from every unvisited vertex discovers each maximal connected component.',
    'O(V + E) partitioning of an undirected graph into connected components.',
    ['Loop over all vertices.', 'Start new component whenever an unvisited vertex is found.'],
    ['Number of Islands', 'Network segmentation'],
    ['dfs', 'union-find']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const compEdges: GraphEdgeData[] = [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 3, to: 4 },
    ];
    const adj = adjList(6, compEdges);
    const visited = new Set<number>();
    let comps = 0;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [],
      graphNodes: SAMPLE_NODES,
      graphEdges: compEdges,
      codeLines: L(1),
      variables: { components: 0 },
      explanation: 'Finding connected components in a 6-vertex graph.',
    });

    for (let v = 0; v < 6; v++) {
      if (!visited.has(v)) {
        comps++;
        const stack = [v];
        const compNodes: number[] = [];
        while (stack.length) {
          const u = stack.pop()!;
          if (visited.has(u)) continue;
          visited.add(u);
          compNodes.push(u);
          for (const e of adj[u]) if (!visited.has(e.to)) stack.push(e.to);
        }
        builder.addStep({
          operation: 'mark',
          visualMode: 'graph',
          array: [...compNodes],
          graphNodes: SAMPLE_NODES,
          graphEdges: compEdges,
          activeIndices: compNodes,
          sortedIndices: Array.from(visited),
          codeLines: L(4),
          variables: { componentId: comps, nodes: compNodes.map((x) => SAMPLE_NODES[x].label).join(',') },
          explanation: `Component #${comps}: {${compNodes.map((x) => SAMPLE_NODES[x].label).join(', ')}}.`,
          incrementCompare: true,
        });
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: [comps],
      graphNodes: SAMPLE_NODES,
      graphEdges: compEdges,
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(4),
      variables: { totalComponents: comps },
      explanation: `Found ${comps} connected component(s).`,
    });
    return builder.build([comps]);
  },
};

export const cycleDetectionTopic: AlgorithmDefinition = {
  id: 'cycle-detection',
  name: 'Cycle Detection',
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Detects back-edges in a graph using 3-color DFS (Unvisited, Visiting, Visited).',
  shortDescriptionTe: '3-రంగుల DFS (Unvisited, Visiting, Visited) ఉపయోగించి గ్రాఫ్‌లో సైకిళ్లను గుర్తిస్తుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2] },
  code: code3(
    `state[u] = VISITING\nfor v in adj[u]:\n  if state[v] == VISITING: return CYCLE_FOUND\n  if state[v] == UNVISITED and hasCycle(v): return true\nstate[u] = VISITED`,
    `# 3-color DFS: 0=unvisited, 1=visiting, 2=visited`,
    `// Back-edge to a VISITING (gray) node indicates a cycle!`
  ),
  learning: learn(
    'Encountering an edge to an ancestor currently on the recursion stack (VISITING) proves a directed cycle exists.',
    'O(V + E) DFS cycle detection via 3-state vertex coloring.',
    ['Color node VISITING on entry.', 'If neighbor is VISITING, cycle found!', 'Color VISITED on exit.'],
    ['Deadlock detection', 'Dependency loop checking'],
    ['dfs', 'topological-sort']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const cycEdges: GraphEdgeData[] = [
      { from: 0, to: 1, directed: true },
      { from: 1, to: 2, directed: true },
      { from: 2, to: 0, directed: true },
      { from: 2, to: 4, directed: true },
    ];
    const builder = new StepBuilder(maxSteps);
    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [0, 1, 2],
      graphNodes: SAMPLE_NODES,
      graphEdges: cycEdges,
      codeLines: L(1),
      variables: { start: 'A' },
      explanation: 'Running 3-color DFS cycle detection starting at A.',
    });
    builder.addStep({
      operation: 'visit',
      visualMode: 'graph',
      array: [0, 1],
      graphNodes: SAMPLE_NODES,
      graphEdges: cycEdges.map((e, i) => ({ ...e, active: i === 0 })),
      activeIndices: [0, 1],
      codeLines: L(2),
      variables: { path: 'A -> B', visiting: '{A,B}' },
      explanation: 'Visiting A -> B (both marked VISITING).',
    });
    builder.addStep({
      operation: 'visit',
      visualMode: 'graph',
      array: [0, 1, 2],
      graphNodes: SAMPLE_NODES,
      graphEdges: cycEdges.map((e, i) => ({ ...e, active: i <= 1 })),
      activeIndices: [0, 1, 2],
      codeLines: L(2),
      variables: { path: 'A -> B -> C', visiting: '{A,B,C}' },
      explanation: 'Visiting B -> C.',
    });
    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: [0, 1, 2],
      graphNodes: SAMPLE_NODES,
      graphEdges: cycEdges.map((e, i) => ({ ...e, active: i <= 2 })),
      modifiedIndices: [0, 2],
      codeLines: L(3),
      variables: { cycleDetected: true, backEdge: 'C -> A' },
      explanation: 'Cycle detected! Edge C -> A points to A which is still VISITING.',
      incrementCompare: true,
    });
    return builder.build([1]);
  },
};

export const topologicalSortTopic: AlgorithmDefinition = {
  id: 'topological-sort',
  name: 'Topological Sort (Kahn’s)',
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Orders vertices of a DAG linearly so every directed edge u -> v has u before v.',
  shortDescriptionTe: 'ప్రతి u -> v అంచు కోసం u ముందు వచ్చేలా DAG శీర్షాలను క్రమబద్ధీకరిస్తుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `q = [v for v in V if indegree[v] == 0]\nwhile q:\n  u = q.popFront(); order.append(u)\n  for v in adj[u]:\n    indegree[v]--; if indegree[v] == 0: q.push(v)`,
    `# Kahn's BFS using in-degree counts`,
    `// Repeatedly peel 0-indegree nodes from the DAG`
  ),
  learning: learn(
    'Kahn’s algorithm repeatedly removes vertices with in-degree 0 and decrements their neighbors’ in-degrees.',
    'Linear dependency ordering of a Directed Acyclic Graph (DAG).',
    ['Compute in-degree for every vertex.', 'Queue 0-indegree vertices.', 'Pop, append to order, decrement neighbors.'],
    ['Build systems (Make/Bazel)', 'Course prerequisites', 'Package managers'],
    ['dfs', 'cycle-detection']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const indeg = [0, 1, 1, 2, 1, 1];
    const adj = adjList(6, DAG_EDGES, true);
    const q = [0];
    const order: number[] = [];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [],
      graphNodes: SAMPLE_NODES,
      graphEdges: DAG_EDGES,
      activeIndices: [0],
      codeLines: L(1),
      variables: { indegrees: indeg.join(','), queue: '[A]' },
      explanation: 'Initialized Kahn’s Topological Sort. Only A has in-degree 0.',
    });

    while (q.length && builder.canContinue()) {
      const u = q.shift()!;
      order.push(u);
      for (const e of adj[u]) {
        indeg[e.to]--;
        if (indeg[e.to] === 0) q.push(e.to);
      }
      builder.addStep({
        operation: 'visit',
        visualMode: 'graph',
        array: [...order],
        graphNodes: SAMPLE_NODES,
        graphEdges: DAG_EDGES,
        activeIndices: [u],
        sortedIndices: [...order],
        codeLines: L(3),
        variables: { emitted: SAMPLE_NODES[u].label, order: order.map((x) => SAMPLE_NODES[x].label).join(' -> ') },
        explanation: `Emitted ${SAMPLE_NODES[u].label}; updated neighbor in-degrees.`,
        incrementCompare: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: order,
      graphNodes: SAMPLE_NODES,
      graphEdges: DAG_EDGES,
      sortedIndices: order,
      codeLines: L(5),
      variables: { topologicalOrder: order.map((x) => SAMPLE_NODES[x].label).join(' -> ') },
      explanation: `Topological Order: ${order.map((x) => SAMPLE_NODES[x].label).join(' -> ')}.`,
    });
    return builder.build(order);
  },
};

export const sccTopic: AlgorithmDefinition = {
  id: 'strongly-connected-components',
  name: 'Strongly Connected Components',
  category: 'graphs',
  difficulty: 'Advanced',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Finds maximal directed subgraphs where every vertex is mutually reachable (Kosaraju’s).',
  shortDescriptionTe: 'ప్రతి శీర్షం నుండి మిగతా శీర్షాలకు చేరుకోగల ఉప-గ్రాఫ్‌లను (SCC) కనుగొంటుంది.',
  complexity: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `1. DFS on G to push vertices by finish time\n2. Reverse all edges to form G^T\n3. DFS on G^T in stack order -> each tree is an SCC`,
    `# Kosaraju's Two-Pass DFS Algorithm in O(V + E)`,
    `// Pass 1: finish order stack; Pass 2: DFS on transposed graph`
  ),
  learning: learn(
    'Kosaraju’s algorithm uses two DFS passes—one on the original graph and one on the reversed graph—to isolate SCCs.',
    'O(V + E) decomposition of a directed graph into mutually reachable components.',
    ['Run DFS to record finish order.', 'Transpose edges.', 'Pop stack and run DFS to extract each SCC.'],
    ['2-SAT solvers', 'Call graph analysis'],
    ['dfs', 'topological-sort']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const sccEdges: GraphEdgeData[] = [
      { from: 0, to: 1, directed: true },
      { from: 1, to: 2, directed: true },
      { from: 2, to: 0, directed: true },
      { from: 2, to: 3, directed: true },
      { from: 3, to: 4, directed: true },
      { from: 4, to: 3, directed: true },
    ];
    const builder = new StepBuilder(maxSteps);
    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [0, 1, 2, 3, 4],
      graphNodes: SAMPLE_NODES.slice(0, 5),
      graphEdges: sccEdges,
      codeLines: L(1),
      variables: { pass: 1 },
      explanation: 'Pass 1: Computing DFS finish order on directed graph.',
    });
    builder.addStep({
      operation: 'mark',
      visualMode: 'graph',
      array: [0, 1, 2],
      graphNodes: SAMPLE_NODES.slice(0, 5),
      graphEdges: sccEdges,
      activeIndices: [0, 1, 2],
      codeLines: L(3),
      variables: { scc1: '{A, B, C}' },
      explanation: 'Pass 2 on transposed graph: extracted SCC #1 = {A, B, C}.',
      incrementCompare: true,
    });
    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: [3, 4],
      graphNodes: SAMPLE_NODES.slice(0, 5),
      graphEdges: sccEdges,
      sortedIndices: [0, 1, 2, 3, 4],
      codeLines: L(3),
      variables: { scc1: '{A,B,C}', scc2: '{D,E}' },
      explanation: 'SCCs identified: {A, B, C} and {D, E}.',
    });
    return builder.build([2]);
  },
};

export const dijkstraTopic: AlgorithmDefinition = {
  id: 'shortest-paths-dijkstra',
  name: "Shortest Paths (Dijkstra's)",
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  featured: true,
  recentlyAdded: true,
  shortDescription: 'Finds shortest paths from source A in a non-negative weighted graph using greedy relaxation.',
  shortDescriptionTe: 'రుణాత్మకం కాని బరువుల గ్రాఫ్‌లో మూలం A నుండి అతి తక్కువ దూర మార్గాలను కనుగొంటుంది.',
  complexity: { best: 'O((V + E) log V)', average: 'O((V + E) log V)', worst: 'O((V + E) log V)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `dist[start] = 0; pq.push((0, start))\nwhile pq:\n  (d, u) = pq.popMin()\n  for (v, w) in adj[u]:\n    if d + w < dist[v]: dist[v] = d + w; pq.push((dist[v], v))`,
    `# Greedy relaxation with Min-Priority Queue`,
    `// Rejects negative edge weights; relaxes nearest unvisited vertex`
  ),
  learning: learn(
    'Dijkstra’s algorithm greedily settles the closest unvisited vertex and relaxes its outgoing edges.',
    'Single-source shortest path in O((V + E) log V) for non-negative edge weights.',
    ['Initialize dist[A] = 0, others = ∞.', 'Pick minimum-distance unvisited vertex u.', 'Relax edges (u, v, w) if dist[u] + w < dist[v].'],
    ['GPS navigation', 'OSPF network routing'],
    ['bfs', 'bellman-ford', 'priority-queues']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const adj = adjList(6, SAMPLE_EDGES);
    const dist = [0, Infinity, Infinity, Infinity, Infinity, Infinity];
    const settled = new Set<number>();
    const builder = new StepBuilder(maxSteps);

    const nodesWithDist = () =>
      SAMPLE_NODES.map((n, i) => ({ ...n, badge: dist[i] === Infinity ? '∞' : `d=${dist[i]}` }));

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: dist.map((d) => (d === Infinity ? -1 : d)),
      graphNodes: nodesWithDist(),
      graphEdges: SAMPLE_EDGES,
      activeIndices: [0],
      codeLines: L(1),
      variables: { source: 'A', distA: 0 },
      explanation: 'Initialized Dijkstra from source A (dist[A] = 0, others = ∞).',
    });

    while (settled.size < 6 && builder.canContinue()) {
      let u = -1;
      for (let i = 0; i < 6; i++) {
        if (!settled.has(i) && (u === -1 || dist[i] < dist[u])) u = i;
      }
      if (u === -1 || dist[u] === Infinity) break;
      settled.add(u);

      for (const e of adj[u]) {
        if (dist[u] + e.w < dist[e.to]) {
          dist[e.to] = dist[u] + e.w;
          builder.addStep({
            operation: 'relax',
            visualMode: 'graph',
            array: dist.map((d) => (d === Infinity ? -1 : d)),
            graphNodes: nodesWithDist(),
            graphEdges: SAMPLE_EDGES.map((ed, idx) => ({ ...ed, active: idx === e.edgeIdx })),
            activeIndices: [u],
            modifiedIndices: [e.to],
            sortedIndices: Array.from(settled),
            codeLines: L(5),
            variables: { settled: SAMPLE_NODES[u].label, relaxed: SAMPLE_NODES[e.to].label, newDist: dist[e.to] },
            explanation: `Relaxed ${SAMPLE_NODES[u].label}->${SAMPLE_NODES[e.to].label}: dist[${SAMPLE_NODES[e.to].label}] = ${dist[e.to]}.`,
            incrementCompare: true,
            incrementWrite: true,
          });
        }
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: dist,
      graphNodes: nodesWithDist(),
      graphEdges: SAMPLE_EDGES,
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(5),
      variables: { distances: dist.join(',') },
      explanation: `Dijkstra complete! Shortest distances from A: [${dist.join(', ')}].`,
    });
    return builder.build(dist);
  },
};

export const bellmanFordTopic: AlgorithmDefinition = {
  id: 'bellman-ford',
  name: 'Bellman–Ford Algorithm',
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Relaxes all E edges V - 1 times, supporting negative edge weights and cycle detection.',
  shortDescriptionTe: 'రుణాత్మక అంచుల బరువులకు మద్దతు ఇస్తూ అన్ని E అంచులను V - 1 సార్లు రిలాక్స్ చేస్తుంది.',
  complexity: { best: 'O(V * E)', average: 'O(V * E)', worst: 'O(V * E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `for i = 1 to V - 1:\n  for (u, v, w) in edges:\n    if dist[u] + w < dist[v]: dist[v] = dist[u] + w`,
    `for _ in range(V - 1):\n    for u, v, w in edges:\n        if dist[u] + w < dist[v]: dist[v] = dist[u] + w`,
    `for (let i = 0; i < V - 1; i++)\n  for (const [u, v, w] of edges)\n    if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;`
  ),
  learning: learn(
    'Unlike Dijkstra, Bellman–Ford handles negative edge weights and detects negative-weight cycles on a V-th pass.',
    'O(VE) edge-relaxation shortest-path algorithm.',
    ['Relax all edges V - 1 times.', 'Check one more pass for negative cycles.'],
    ['Currency arbitrage detection', 'RIP routing protocol'],
    ['shortest-paths-dijkstra', 'floyd-warshall']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const dist = [0, Infinity, Infinity, Infinity, Infinity, Infinity];
    const edges: GraphEdgeData[] = SAMPLE_EDGES.map((e) => ({ ...e, directed: true }));
    const builder = new StepBuilder(maxSteps);
    const nodesWithDist = () =>
      SAMPLE_NODES.map((n, i) => ({ ...n, badge: dist[i] === Infinity ? '∞' : `d=${dist[i]}` }));

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [0, -1, -1, -1, -1, -1],
      graphNodes: nodesWithDist(),
      graphEdges: edges,
      codeLines: L(1),
      variables: { iterations: 5 },
      explanation: 'Initialized Bellman-Ford from source A.',
    });

    for (let iter = 1; iter < 6; iter++) {
      let changed = false;
      for (const e of edges) {
        const w = e.weight ?? 1;
        if (dist[e.from] !== Infinity && dist[e.from] + w < dist[e.to]) {
          dist[e.to] = dist[e.from] + w;
          changed = true;
        }
      }
      builder.addStep({
        operation: 'relax',
        visualMode: 'graph',
        array: dist.map((d) => (d === Infinity ? -1 : d)),
        graphNodes: nodesWithDist(),
        graphEdges: edges,
        codeLines: L(3),
        variables: { pass: iter, distances: dist.map((d) => (d === Infinity ? '∞' : d)).join(',') },
        explanation: changed ? `Pass ${iter}: updated shortest distance estimates.` : `Pass ${iter}: converged (no further updates).`,
        incrementCompare: true,
      });
      if (!changed) break;
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: dist,
      graphNodes: nodesWithDist(),
      graphEdges: edges,
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(3),
      variables: { finalDistances: dist.join(',') },
      explanation: `Bellman-Ford complete: [${dist.join(', ')}].`,
    });
    return builder.build(dist);
  },
};

export const floydWarshallTopic: AlgorithmDefinition = {
  id: 'floyd-warshall',
  name: 'Floyd–Warshall (All-Pairs)',
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Computes all-pairs shortest paths in O(V³) dynamic programming via intermediate vertices k.',
  shortDescriptionTe: 'మధ్యస్థ శీర్షం k ద్వారా అన్ని జతల అతి తక్కువ మార్గాలను O(V³) లో లెక్కిస్తుంది.',
  complexity: { best: 'O(V³)', average: 'O(V³)', worst: 'O(V³)', space: 'O(V²)' },
  defaultInput: { array: [0, 3, 8, 99, 99, 0, 99, 1, 99, 4, 0, 99, 2, 99, 5, 0] },
  code: code3(
    `for k = 0 to V - 1:\n  for i = 0 to V - 1:\n    for j = 0 to V - 1:\n      dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`,
    `for k in range(V):\n    for i in range(V):\n        for j in range(V):\n            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`,
    `for (let k = 0; k < V; k++)\n  for (let i = 0; i < V; i++)\n    for (let j = 0; j < V; j++)\n      dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);`
  ),
  learning: learn(
    'Floyd–Warshall iteratively allows each vertex k as an intermediate stop between every pair (i, j).',
    'O(V³) all-pairs shortest-path DP matrix algorithm.',
    ['Initialize 4×4 distance matrix.', 'For each pivot k = 0..3, relax dist[i][j].'],
    ['All-pairs distance tables', 'Transitive closure'],
    ['shortest-paths-dijkstra', 'bellman-ford']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const V = 4;
    const d = [
      [0, 3, 8, 99],
      [99, 0, 99, 1],
      [99, 4, 0, 99],
      [2, 99, 5, 0],
    ];
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'matrix',
      array: d.flat(),
      matrix: d,
      codeLines: L(1),
      variables: { V, k: null },
      explanation: 'Initialized 4×4 all-pairs distance matrix (99 = ∞).',
    });

    for (let k = 0; k < V; k++) {
      for (let i = 0; i < V; i++) {
        for (let j = 0; j < V; j++) {
          if (d[i][k] + d[k][j] < d[i][j]) {
            d[i][j] = d[i][k] + d[k][j];
            builder.addStep({
              operation: 'update',
              visualMode: 'matrix',
              array: d.flat(),
              matrix: d,
              activeCell: [i, j],
              codeLines: L(4),
              variables: { k, i, j, newDist: d[i][j] },
              explanation: `Via k=${k}: updated dist[${i}][${j}] = ${d[i][j]}.`,
              incrementCompare: true,
              incrementWrite: true,
            });
          }
        }
      }
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'matrix',
      array: d.flat(),
      matrix: d,
      codeLines: L(4),
      variables: { converged: true },
      explanation: 'Floyd–Warshall all-pairs shortest paths complete!',
    });
    return builder.build(d.flat());
  },
};

export const unionFindTopic: AlgorithmDefinition = {
  id: 'union-find',
  name: 'Union-Find (Disjoint Set)',
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Tracks disjoint sets with O(α(n)) ≈ O(1) Union-by-Rank and Path Compression.',
  shortDescriptionTe: 'పాత్ కంప్రెషన్ మరియు ర్యాంక్‌తో O(α(n)) లో విభక్త సెట్‌లను నిర్వహిస్తుంది.',
  complexity: { best: 'O(1)', average: 'O(α(n))', worst: 'O(α(n))', space: 'O(n)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `find(x):\n  if parent[x] != x: parent[x] = find(parent[x])\n  return parent[x]\nunion(a, b): parent[find(a)] = find(b)`,
    `def find(x):\n    if parent[x] != x: parent[x] = find(parent[x])\n    return parent[x]`,
    `const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));`
  ),
  learning: learn(
    'Disjoint Set Union (DSU) merges components and checks connectivity in nearly constant amortized time.',
    'Tree-based parent-array structure with path compression.',
    ['Initialize parent[i] = i.', 'Union pairs of vertices.', 'Find roots with path compression.'],
    ["Kruskal's MST", 'Dynamic connectivity', 'Percolation'],
    ['minimum-spanning-trees', 'connected-components']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const parent = [0, 1, 2, 3, 4, 5];
    const builder = new StepBuilder(maxSteps);
    const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));

    builder.addStep({
      operation: 'init',
      visualMode: 'cells',
      array: [...parent],
      codeLines: L(1),
      variables: { sets: 6 },
      explanation: 'Initialized 6 singleton sets: parent[i] = i.',
    });

    const unions: [number, number][] = [[0, 1], [1, 2], [3, 4], [2, 4]];
    for (const [a, b] of unions) {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) parent[ra] = rb;
      builder.addStep({
        operation: 'merge',
        visualMode: 'cells',
        array: [...parent],
        modifiedIndices: [ra],
        pointers: { [a]: [`u=${a}`], [b]: [`v=${b}`] },
        codeLines: L(4),
        variables: { union: `(${a}, ${b})`, rootA: ra, rootB: rb },
        explanation: `Union(${a}, ${b}): merged root ${ra} into ${rb}.`,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'cells',
      array: [...parent],
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(4),
      variables: { parents: `[${parent.join(',')}]` },
      explanation: `Union-Find complete! Parent array: [${parent.join(', ')}].`,
    });
    return builder.build(parent);
  },
};

export const mstKruskalTopic: AlgorithmDefinition = {
  id: 'minimum-spanning-trees',
  name: "Minimum Spanning Trees (Kruskal's)",
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Sorts edges by weight and greedily adds edges that do not form a cycle using Union-Find.',
  shortDescriptionTe: 'అంచులను బరువు ప్రకారం సార్ట్ చేసి, సైకిల్ ఏర్పడని అతి తక్కువ అంచులను కలుపుతుంది.',
  complexity: { best: 'O(E log E)', average: 'O(E log E)', worst: 'O(E log E)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `sort edges by weight\nfor (u, v, w) in edges:\n  if find(u) != find(v): union(u, v); mst.add((u, v, w))`,
    `edges.sort(key=lambda e: e.w)\nfor u, v, w in edges:\n    if find(u) != find(v): union(u, v); mst.append((u, v, w))`,
    `edges.sort((a, b) => a.w - b.w);\nfor (const e of edges) if (find(e.u) !== find(e.v)) { union(e.u, e.v); mst.push(e); }`
  ),
  learning: learn(
    'Kruskal’s algorithm builds a Minimum Spanning Tree of weight-minimal edges without cycles.',
    'Greedy O(E log E) MST construction backed by Union-Find.',
    ['Sort edges ascending by weight.', 'Add edge if endpoints belong to different DSU components.'],
    ['Fiber-optic network layout', 'Cluster analysis'],
    ['union-find', 'prims-algorithm']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const sortedEdges = [...SAMPLE_EDGES].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));
    const parent = [0, 1, 2, 3, 4, 5];
    const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const mstIdxs = new Set<number>();
    let totalWeight = 0;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [0],
      graphNodes: SAMPLE_NODES,
      graphEdges: sortedEdges,
      codeLines: L(1),
      variables: { totalWeight: 0, edgesInMst: 0 },
      explanation: 'Sorted edges by weight for Kruskal’s MST.',
    });

    sortedEdges.forEach((e, idx) => {
      const ra = find(e.from);
      const rb = find(e.to);
      if (ra !== rb) {
        parent[ra] = rb;
        mstIdxs.add(idx);
        totalWeight += e.weight ?? 1;
        builder.addStep({
          operation: 'insert',
          visualMode: 'graph',
          array: [totalWeight],
          graphNodes: SAMPLE_NODES,
          graphEdges: sortedEdges.map((ed, i) => ({ ...ed, inMst: mstIdxs.has(i), active: i === idx })),
          codeLines: L(3),
          variables: { addedEdge: `${SAMPLE_NODES[e.from].label}-${SAMPLE_NODES[e.to].label}`, weight: e.weight ?? 1, totalWeight },
          explanation: `Added edge ${SAMPLE_NODES[e.from].label}-${SAMPLE_NODES[e.to].label} (w=${e.weight}) -> MST weight = ${totalWeight}.`,
          incrementCompare: true,
          incrementWrite: true,
        });
      }
    });

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: [totalWeight],
      graphNodes: SAMPLE_NODES,
      graphEdges: sortedEdges.map((ed, i) => ({ ...ed, inMst: mstIdxs.has(i) })),
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(3),
      variables: { totalMstWeight: totalWeight },
      explanation: `Kruskal’s MST complete! Total weight = ${totalWeight}.`,
    });
    return builder.build([totalWeight]);
  },
};

export const primsAlgorithmTopic: AlgorithmDefinition = {
  id: 'prims-algorithm',
  name: "Prim's Algorithm",
  category: 'graphs',
  difficulty: 'Intermediate',
  available: true,
  recentlyAdded: true,
  shortDescription: 'Grows a Minimum Spanning Tree from a starting vertex by always picking the cheapest frontier edge.',
  shortDescriptionTe: 'ప్రారంభ శీర్షం నుండి అతి తక్కువ ఖర్చు గల సరిహద్దు అంచును ఎంచుకుంటూ MST ను నిర్మిస్తుంది.',
  complexity: { best: 'O(E log V)', average: 'O(E log V)', worst: 'O(E log V)', space: 'O(V)' },
  defaultInput: { array: [0, 1, 2, 3, 4, 5] },
  code: code3(
    `visited = {start}\nwhile |visited| < V:\n  pick min edge (u, v, w) with u in visited, v not in visited\n  visited.add(v); mst.add((u, v, w))`,
    `# Grow MST outward from start using a Min-Heap of frontier edges`,
    `// Always attach closest unvisited vertex to the growing MST`
  ),
  learning: learn(
    'Prim’s algorithm grows a single connected tree outward from a source vertex using a Priority Queue.',
    'Vertex-centric O(E log V) Minimum Spanning Tree algorithm.',
    ['Start with {A} in MST.', 'Pick minimum-weight edge crossing cut.', 'Repeat until all V vertices are in MST.'],
    ['Power grid design', 'Dense graph MST'],
    ['minimum-spanning-trees', 'shortest-paths-dijkstra']
  ),
  execute: (_input, maxSteps = DEFAULT_MAX_STEPS): ExecutionResult => {
    const inMst = new Set<number>([0]);
    const mstEdges = new Set<number>();
    let totalWeight = 0;
    const builder = new StepBuilder(maxSteps);

    builder.addStep({
      operation: 'init',
      visualMode: 'graph',
      array: [0],
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES,
      activeIndices: [0],
      codeLines: L(1),
      variables: { visited: '{A}', totalWeight: 0 },
      explanation: 'Started Prim’s MST at vertex A.',
    });

    while (inMst.size < 6 && builder.canContinue()) {
      let bestIdx = -1;
      let bestW = Infinity;
      let nextV = -1;
      SAMPLE_EDGES.forEach((e, idx) => {
        const w = e.weight ?? 1;
        if (inMst.has(e.from) && !inMst.has(e.to) && w < bestW) {
          bestW = w;
          bestIdx = idx;
          nextV = e.to;
        } else if (inMst.has(e.to) && !inMst.has(e.from) && w < bestW) {
          bestW = w;
          bestIdx = idx;
          nextV = e.from;
        }
      });
      if (bestIdx === -1) break;
      inMst.add(nextV);
      mstEdges.add(bestIdx);
      totalWeight += bestW;

      builder.addStep({
        operation: 'insert',
        visualMode: 'graph',
        array: [totalWeight],
        graphNodes: SAMPLE_NODES,
        graphEdges: SAMPLE_EDGES.map((e, i) => ({ ...e, inMst: mstEdges.has(i), active: i === bestIdx })),
        sortedIndices: Array.from(inMst),
        codeLines: L(4),
        variables: { attached: SAMPLE_NODES[nextV].label, edgeWeight: bestW, totalWeight },
        explanation: `Attached ${SAMPLE_NODES[nextV].label} via edge weight ${bestW} -> total = ${totalWeight}.`,
        incrementCompare: true,
        incrementWrite: true,
      });
    }

    builder.addStep({
      operation: 'complete',
      visualMode: 'graph',
      array: [totalWeight],
      graphNodes: SAMPLE_NODES,
      graphEdges: SAMPLE_EDGES.map((e, i) => ({ ...e, inMst: mstEdges.has(i) })),
      sortedIndices: [0, 1, 2, 3, 4, 5],
      codeLines: L(4),
      variables: { totalMstWeight: totalWeight },
      explanation: `Prim’s MST complete! Total weight = ${totalWeight}.`,
    });
    return builder.build([totalWeight]);
  },
};

export const GRAPHS_ALGORITHMS: AlgorithmDefinition[] = [
  graphRepresentationTopic,
  bfsTopic,
  dfsTopic,
  connectedComponentsTopic,
  cycleDetectionTopic,
  topologicalSortTopic,
  sccTopic,
  dijkstraTopic,
  bellmanFordTopic,
  floydWarshallTopic,
  unionFindTopic,
  mstKruskalTopic,
  primsAlgorithmTopic,
];

