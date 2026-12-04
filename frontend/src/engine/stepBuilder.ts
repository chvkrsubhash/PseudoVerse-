import type {
  ExecutionResult,
  ExecutionStep,
  GraphEdgeData,
  GraphNodeData,
  OperationCounters,
  OperationType,
  SupportedLanguage,
  VisualMode,
} from './types';

export const DEFAULT_MAX_STEPS = 5000;

export class StepBuilder {
  private steps: ExecutionStep[] = [];
  private counters: OperationCounters = {
    comparisons: 0,
    swaps: 0,
    writes: 0,
    steps: 0,
  };
  private readonly maxSteps: number;
  private truncated = false;
  private readonly startTime: number;

  constructor(maxSteps: number = DEFAULT_MAX_STEPS) {
    this.maxSteps = maxSteps;
    this.startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  }

  public canContinue(): boolean {
    return this.steps.length < this.maxSteps;
  }

  public addStep(params: {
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
    activeIndices?: number[];
    comparedIndices?: number[];
    modifiedIndices?: number[];
    sortedIndices?: number[];
    foundIndex?: number | null;
    pivotIndex?: number | null;
    range?: [number, number] | null;
    codeLines: Record<SupportedLanguage, number>;
    variables?: Record<string, string | number | boolean | null>;
    explanation: string;
    explanationTe?: string;
    incrementCompare?: boolean;
    incrementSwap?: boolean;
    incrementWrite?: boolean;
  }): void {
    if (this.steps.length >= this.maxSteps) {
      this.truncated = true;
      return;
    }

    if (params.incrementCompare) this.counters.comparisons += 1;
    if (params.incrementSwap) this.counters.swaps += 1;
    if (params.incrementWrite) this.counters.writes += 1;
    this.counters.steps += 1;

    this.steps.push({
      stepIndex: this.steps.length,
      operation: params.operation,
      visualMode: params.visualMode,
      array: [...params.array],
      labels: params.labels ? [...params.labels] : undefined,
      secondaryArray: params.secondaryArray ? [...params.secondaryArray] : undefined,
      auxArray: params.auxArray ? [...params.auxArray] : undefined,
      pointers: params.pointers ? { ...params.pointers } : undefined,
      matrix: params.matrix ? params.matrix.map((r) => [...r]) : undefined,
      activeCell: params.activeCell ?? null,
      intervals: params.intervals ? params.intervals.map((iv) => [iv[0], iv[1]]) : undefined,
      capacity: params.capacity,
      doubly: params.doubly,
      callStack: params.callStack ? [...params.callStack] : undefined,
      graphNodes: params.graphNodes ? params.graphNodes.map((n) => ({ ...n })) : undefined,
      graphEdges: params.graphEdges ? params.graphEdges.map((e) => ({ ...e })) : undefined,
      activeIndices: params.activeIndices ? [...params.activeIndices] : [],
      comparedIndices: params.comparedIndices ? [...params.comparedIndices] : [],
      modifiedIndices: params.modifiedIndices ? [...params.modifiedIndices] : [],
      sortedIndices: params.sortedIndices ? [...params.sortedIndices] : [],
      foundIndex: params.foundIndex ?? null,
      pivotIndex: params.pivotIndex ?? null,
      range: params.range ?? null,
      codeLines: { ...params.codeLines },
      variables: params.variables ? { ...params.variables } : {},
      explanation: params.explanation,
      explanationTe: params.explanationTe,
      counters: { ...this.counters },
    });
  }

  public build(finalArray: number[], foundIndex: number | null = null): ExecutionResult {
    const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      steps: this.steps,
      finalArray: [...finalArray],
      foundIndex,
      totalComparisons: this.counters.comparisons,
      totalSwaps: this.counters.swaps,
      totalWrites: this.counters.writes,
      computationTimeMs: Number((endTime - this.startTime).toFixed(4)),
      truncated: this.truncated,
    };
  }
}

export function validateArrayInput(
  arr: number[],
  options: { minLen?: number; maxLen?: number; requireSorted?: boolean } = {}
): { valid: boolean; error?: string; suggestion?: string } {
  const { minLen = 1, maxLen = 40, requireSorted = false } = options;

  if (!Array.isArray(arr) || arr.length === 0) {
    return {
      valid: false,
      error: 'Input array cannot be empty. Please provide at least 1 number.',
      suggestion: 'Try clicking "Random" or entering comma-separated numbers like: 24, 11, 45, 8, 32',
    };
  }

  if (arr.length < minLen) {
    return {
      valid: false,
      error: `Input array must contain at least ${minLen} element(s).`,
    };
  }

  if (arr.length > maxLen) {
    return {
      valid: false,
      error: `Input size (${arr.length}) exceeds the visualization limit of ${maxLen} elements to keep animations smooth on all devices.`,
      suggestion: `Reduce the array to ${maxLen} or fewer elements.`,
    };
  }

  for (let i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== 'number' || Number.isNaN(arr[i]) || !Number.isFinite(arr[i])) {
      return {
        valid: false,
        error: `Invalid number at position ${i + 1}. Only finite numeric values are allowed.`,
      };
    }
  }

  if (requireSorted) {
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] < arr[i - 1]) {
        return {
          valid: false,
          error: `Binary Search requires a sorted array in ascending order, but ${arr[i]} appears after ${arr[i - 1]}.`,
          suggestion: 'Click "Sort Input" to automatically sort your array, or use the Sorted generator.',
        };
      }
    }
  }

  return { valid: true };
}
