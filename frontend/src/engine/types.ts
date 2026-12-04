export type OperationType =
  | 'init'
  | 'compare'
  | 'swap'
  | 'insert'
  | 'delete'
  | 'visit'
  | 'traverse'
  | 'push'
  | 'pop'
  | 'enqueue'
  | 'dequeue'
  | 'update'
  | 'merge'
  | 'partition'
  | 'relax'
  | 'mark'
  | 'complete';

export type SupportedLanguage =
  | 'pseudocode'
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'java'
  | 'cpp'
  | 'c';

export type AlgorithmCategory =
  | 'foundation'
  | 'arrays-strings'
  | 'linked-lists'
  | 'stacks-queues'
  | 'hashing'
  | 'trees'
  | 'heaps'
  | 'graphs'
  | 'sorting-searching'
  | 'sorting'
  | 'searching'
  | 'data-structures'
  | 'dynamic-programming'
  | 'recursion-backtracking'
  | 'greedy'
  | 'backtracking'
  | 'bit-manipulation'
  | 'hard-problems'
  | 'problem-solving'
  | 'math';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type VisualMode =
  | 'bars'
  | 'cells'
  | 'memory'
  | 'linked-list'
  | 'stack'
  | 'queue'
  | 'matrix'
  | 'intervals'
  | 'complexity'
  | 'tree'
  | 'graph';

export interface GraphNodeData {
  id: number;
  label: string;
  x: number;
  y: number;
  badge?: string;
}

export interface GraphEdgeData {
  from: number;
  to: number;
  weight?: number;
  directed?: boolean;
  active?: boolean;
  inMst?: boolean;
}

export interface OperationCounters {
  comparisons: number;
  swaps: number;
  writes: number;
  steps: number;
}

export interface ExecutionStep {
  stepIndex: number;
  operation: OperationType;
  visualMode?: VisualMode;
  array: number[];
  labels?: string[];
  secondaryArray?: number[];
  auxArray?: (number | null)[];
  pointers?: Record<number, string[]>;
  matrix?: number[][];
  activeCell?: [number, number] | null;
  intervals?: [number, number][];
  capacity?: number;
  doubly?: boolean;
  callStack?: string[];
  graphNodes?: GraphNodeData[];
  graphEdges?: GraphEdgeData[];
  activeIndices: number[];
  comparedIndices: number[];
  modifiedIndices: number[];
  sortedIndices: number[];
  foundIndex?: number | null;
  pivotIndex?: number | null;
  range?: [number, number] | null;
  codeLines: Record<SupportedLanguage, number>;
  variables: Record<string, string | number | boolean | null>;
  explanation: string;
  explanationTe?: string;
  counters: OperationCounters;
}

export interface ExecutionResult {
  steps: ExecutionStep[];
  finalArray: number[];
  foundIndex?: number | null;
  totalComparisons: number;
  totalSwaps: number;
  totalWrites: number;
  computationTimeMs: number;
  truncated: boolean;
}

export interface AlgorithmInput {
  array: number[];
  target?: number;
  text?: string;
  pattern?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  suggestion?: string;
}

export interface ComplexityInfo {
  best: string;
  average: string;
  worst: string;
  space: string;
  stable?: boolean;
  inPlace?: boolean;
}

export interface AlgorithmLearningContent {
  introduction: string;
  introductionTe: string;
  definition: string;
  definitionTe: string;
  workingPrinciple: string[];
  workingPrincipleTe: string[];
  realWorldApplications: string[];
  prerequisites: string[];
  advantages: string[];
  disadvantages: string[];
  commonMistakes: string[];
  interviewQuestions: { question: string; answer: string }[];
  relatedAlgorithmIds: string[];
}

export interface AlgorithmDefinition {
  id: string;
  name: string;
  category: AlgorithmCategory;
  difficulty: DifficultyLevel;
  available: boolean;
  featured?: boolean;
  recentlyAdded?: boolean;
  requiresTarget?: boolean;
  requiresSorted?: boolean;
  requiresText?: boolean;
  requiresPattern?: boolean;
  targetLabel?: string;
  shortDescription: string;
  shortDescriptionTe: string;
  complexity: ComplexityInfo;
  defaultInput: AlgorithmInput;
  code: Record<SupportedLanguage, string>;
  learning: AlgorithmLearningContent;
  validateInput?: (input: AlgorithmInput) => ValidationResult;
  execute: (input: AlgorithmInput, maxSteps?: number) => ExecutionResult;
}
