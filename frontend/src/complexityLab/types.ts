export type LabLanguage = 'python' | 'javascript' | 'c' | 'cpp' | 'java';

export type ExecutionMode = 'custom' | 'benchmark';

export type InputPattern =
  | 'random'
  | 'sorted'
  | 'reverse'
  | 'best-case'
  | 'worst-case'
  | 'custom-generator';

export type ComplexityClass =
  | 'O(1)'
  | 'O(log n)'
  | 'O(n)'
  | 'O(n log n)'
  | 'O(n²)'
  | 'O(n³)'
  | 'O(2ⁿ)'
  | 'O(n!)'
  | 'Unable to determine reliably';

export interface CustomInputConfig {
  rawInput: string;
  inputKind:
    | 'auto'
    | 'integer'
    | 'array'
    | 'sorted-array'
    | 'string'
    | 'matrix'
    | 'json'
    | 'multi-param';
  targetValue: string;
  stdinText: string;
}

export interface BenchmarkConfig {
  sizes: number[];
  startSize: number;
  maxSize: number;
  intervalStep: number;
  repetitions: number;
  seed: number;
  pattern: InputPattern;
  customGeneratorCode: string;
  timeoutMs: number;
  instrumentOps: boolean;
}

export interface LineInsight {
  line: number;
  code: string;
  role: 'once' | 'linear-loop' | 'nested-loop' | 'recursion' | 'sort' | 'data-structure' | 'condition';
  explanation: string;
  suggestion?: string;
}

export interface StaticAnalysisResult {
  loops: number;
  maxLoopDepth: number;
  recursionDetected: boolean;
  recursionBranching: number;
  conditionals: number;
  functionCalls: number;
  collectionOps: number;
  sortingOps: number;
  auxDataStructures: string[];
  estimatedTimeComplexity: ComplexityClass;
  estimatedSpaceComplexity: string;
  bestCaseHint: string;
  averageCaseHint: string;
  worstCaseHint: string;
  confidence: 'Low' | 'Medium' | 'High';
  limitations: string[];
  lineInsights: LineInsight[];
  optimizationSuggestions: string[];
}

export interface EmpiricalDataPoint {
  n: number;
  medianTimeMs: number;
  minTimeMs: number;
  maxTimeMs: number;
  totalTimeMs: number;
  avgOps: number | null;
  peakPythonBytes: number | null;
  browserHeapBytes: number | null;
  repetitions: number;
  outputPreview: string;
}

export interface CurveFitScore {
  complexity: Exclude<ComplexityClass, 'Unable to determine reliably'>;
  normalizedError: number;
  r2: number;
  scaleA: number;
  offsetB: number;
  predictedY: number[];
}

export interface EmpiricalAnalysisResult {
  points: EmpiricalDataPoint[];
  bestFit: ComplexityClass;
  allFits: CurveFitScore[];
  confidence: 'Low' | 'Medium' | 'High';
  limitations: string[];
}

export interface CustomRunResult {
  stdout: string;
  stderr: string;
  returnValue: string;
  initTimeMs: number;
  compileTimeMs: number;
  execTimeMs: number;
  opsCount: number | null;
  peakPythonBytes: number | null;
  browserHeapBytes: number | null;
  error: string | null;
}

export interface ComplexityReport {
  id: string;
  createdAt: string;
  algorithmName: string;
  language: LabLanguage;
  mode: ExecutionMode;
  estimatedTimeComplexity: string;
  estimatedSpaceComplexity: string;
  bestCase: string;
  averageCase: string;
  worstCase: string;
  totalTimeMs: number;
  medianTimeMs: number;
  minTimeMs: number;
  maxTimeMs: number;
  testCasesCount: number;
  inputSizes: number[];
  operationCounts: (number | null)[];
  memoryMeasurementsBytes: (number | null)[];
  confidence: string;
  staticAnalysis: StaticAnalysisResult | null;
  empiricalAnalysis: EmpiricalAnalysisResult | null;
  benchmarkEnvironment: string;
  warnings: string[];
}

export interface AlgorithmTemplate {
  id: string;
  name: string;
  language: LabLanguage;
  description: string;
  code: string;
  defaultInput: CustomInputConfig;
  defaultSizes: number[];
}

