import type { AlgorithmDefinition, GraphEdgeData, GraphNodeData } from '../types';

export const L = (n: number) => ({
  pseudocode: n,
  python: n,
  javascript: n,
  typescript: n,
  java: n,
  cpp: n,
  c: n,
});

export function code3(pseudo: string, py: string, js: string): AlgorithmDefinition['code'] {
  return { pseudocode: pseudo, python: py, javascript: js, typescript: js, java: js, cpp: js, c: js };
}

export function learn(
  intro: string,
  def: string,
  steps: string[],
  apps: string[],
  related: string[],
  prereq = ['Arrays', 'Big O Notation']
): AlgorithmDefinition['learning'] {
  return {
    introduction: intro,
    introductionTe: intro,
    definition: def,
    definitionTe: def,
    workingPrinciple: steps,
    workingPrincipleTe: steps,
    realWorldApplications: apps,
    prerequisites: prereq,
    advantages: ['Structured data access with predictable asymptotic guarantees.'],
    disadvantages: ['Requires careful handling of edge cases and memory layout.'],
    commonMistakes: ['Ignoring boundary/null cases or off-by-one indexing.'],
    interviewQuestions: [
      {
        question: 'What is the key invariant that makes this structure/algorithm efficient?',
        answer: def,
      },
    ],
    relatedAlgorithmIds: related,
  };
}

/**
 * Generates clean 2D coordinates for a level-order binary tree array.
 */
export function buildBinaryTreeLayout(
  values: (number | string | null)[],
  badges?: Record<number, string>
): { nodes: GraphNodeData[]; edges: GraphEdgeData[] } {
  const nodes: GraphNodeData[] = [];
  const edges: GraphEdgeData[] = [];
  const idToPos = new Map<number, { x: number; y: number }>();

  for (let i = 0; i < values.length; i++) {
    if (values[i] === null || values[i] === undefined) continue;
    const level = Math.floor(Math.log2(i + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = i - levelStart;
    const nodesInLevel = Math.pow(2, level);
    const x = ((posInLevel + 0.5) / nodesInLevel) * 520 + 40;
    const y = 44 + level * 62;
    idToPos.set(i, { x, y });
    nodes.push({
      id: i,
      label: String(values[i]),
      x,
      y,
      badge: badges?.[i],
    });
    if (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (idToPos.has(parent)) {
        edges.push({ from: parent, to: i, directed: false });
      }
    }
  }
  return { nodes, edges };
}

