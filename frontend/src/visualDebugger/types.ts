export type InputParamType =
  | 'int'
  | 'float'
  | 'string'
  | 'array'
  | 'matrix'
  | 'dict'
  | 'set'
  | 'linked-list'
  | 'tree'
  | 'graph'
  | 'json';

export interface InputParam {
  id: string;
  name: string;
  type: InputParamType;
  value: string;
}

export type VisualizationMode =
  | 'auto'
  | 'array'
  | 'string'
  | 'two-pointers'
  | 'sliding-window'
  | 'linked-list'
  | 'tree'
  | 'graph'
  | 'stack'
  | 'queue'
  | 'hash-map'
  | 'matrix'
  | 'recursion'
  | 'object-refs'
  | 'flowchart';

export interface FlowchartNode {
  id: string;
  line: number;
  kind:
    | 'start'
    | 'end'
    | 'assign'
    | 'io'
    | 'condition'
    | 'loop'
    | 'call'
    | 'return'
    | 'break'
    | 'continue'
    | 'except';
  label: string;
}

export interface FlowchartEdge {
  from: string;
  to: string;
  label?: string;
}

export interface StaticAstPreview {
  valid: boolean;
  error?: string;
  functions: string[];
  classes: { name: string; methods: string[] }[];
  variables: string[];
  loops: number;
  conditionals: number;
  dataStructures: string[];
  flowchart: {
    nodes: FlowchartNode[];
    edges: FlowchartEdge[];
  };
}

export interface SerializedValue {
  kind: 'primitive' | 'ref';
  value?: string | number | boolean | null;
  refId?: string;
  typeName?: string;
}

export interface SerializedObject {
  id: string;
  type: string;
  repr: string;
  kind: 'list' | 'dict' | 'set' | 'linked-node' | 'tree-node' | 'object';
  items?: SerializedValue[];
  entries?: [string, SerializedValue][];
  attrs?: Record<string, SerializedValue>;
  nextId?: string | null;
  leftId?: string | null;
  rightId?: string | null;
  val?: SerializedValue;
}

export interface CallFrameSnapshot {
  funcName: string;
  line: number;
  args: Record<string, SerializedValue>;
}

export interface TraceSnapshot {
  stepIndex: number;
  event: 'line' | 'call' | 'return' | 'exception';
  line: number;
  funcName: string;
  locals: Record<string, SerializedValue>;
  objects: Record<string, SerializedObject>;
  callStack: CallFrameSnapshot[];
  stdout: string;
  watchResults: Record<string, string>;
  returnValue?: string;
  error?: { type: string; message: string; line: number } | null;
}

export interface DebugSessionResult {
  snapshots: TraceSnapshot[];
  truncated: boolean;
  execTimeMs: number;
  totalOps: number;
  functionCalls: number;
  maxRecursionDepth: number;
  finalReturn: string;
  stdout: string;
  error: { type: string; message: string; line: number } | null;
}

export interface DebuggerTemplate {
  id: string;
  name: string;
  description: string;
  code: string;
  entryPoint: string;
  params: InputParam[];
  expectedOutput?: string;
  recommendedMode: VisualizationMode;
}

