import type { ComplexityClass, LineInsight, StaticAnalysisResult } from './types';
import type {
  CallFrameSnapshot,
  DebugSessionResult,
  FlowchartEdge,
  FlowchartNode,
  SerializedObject,
  SerializedValue,
  TraceSnapshot,
} from '../visualDebugger/types';

export type CppJavaLang = 'cpp' | 'java';

interface ParsedStatement {
  line: number;
  kind: 'block-if' | 'for' | 'for-each' | 'while' | 'return' | 'break' | 'continue' | 'print' | 'stmt';
  raw: string;
  cond?: string;
  forInit?: string;
  forCond?: string;
  forUpdate?: string;
  iterVar?: string;
  iterExpr?: string;
  body?: ParsedStatement[];
  elseBody?: ParsedStatement[];
}

interface ParsedFunction {
  name: string;
  params: string[];
  body: ParsedStatement[];
  startLine: number;
}

class ReturnSignal {
  value: unknown;
  constructor(value: unknown) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

function stripCommentsPreserveLines(code: string): string {
  // Replace /* ... */ preserving newlines, and // ... to end of line
  let out = code.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  out = out.replace(/\/\/[^\n]*/g, '');
  return out;
}

function findMatchingBrace(lines: string[], startLineIdx: number): number {
  let depth = 0;
  let seenOpen = false;
  for (let i = startLineIdx; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (ch === '{') {
        depth++;
        seenOpen = true;
      } else if (ch === '}') {
        depth--;
        if (seenOpen && depth === 0) return i;
      }
    }
  }
  return lines.length - 1;
}

function parseBlock(lines: string[], fromIdx: number, toIdx: number): ParsedStatement[] {
  const stmts: ParsedStatement[] = [];
  let i = fromIdx;

  while (i <= toIdx) {
    const rawLine = lines[i].trim();
    if (!rawLine || rawLine === '{' || rawLine === '}' || rawLine.startsWith('#') || rawLine.startsWith('import ') || rawLine.startsWith('using ')) {
      i++;
      continue;
    }

    // Remove trailing '{' for header inspection
    const clean = rawLine.replace(/\{$/, '').trim();

    if (clean.startsWith('if') && /\bif\s*\((.*)\)$/.test(clean)) {
      const cond = clean.match(/\bif\s*\((.*)\)$/)![1];
      const endBrace = rawLine.includes('{') ? findMatchingBrace(lines, i) : i + 1;
      const body = rawLine.includes('{')
        ? parseBlock(lines, i + 1, endBrace - 1)
        : parseBlock(lines, i + 1, i + 1);
      let nextIdx = endBrace + 1;
      let elseBody: ParsedStatement[] | undefined;

      // Check for else / else if
      if (nextIdx <= toIdx) {
        const nextTrim = lines[nextIdx].trim();
        if (nextTrim.startsWith('else if')) {
          const rewritten = nextTrim.replace(/^else\s+/, '');
          const tempLines = [...lines];
          tempLines[nextIdx] = rewritten;
          const elseEnd = nextTrim.includes('{') ? findMatchingBrace(tempLines, nextIdx) : nextIdx + 1;
          elseBody = parseBlock(tempLines, nextIdx, elseEnd);
          nextIdx = elseEnd + 1;
        } else if (nextTrim.startsWith('else')) {
          const elseEnd = nextTrim.includes('{') ? findMatchingBrace(lines, nextIdx) : nextIdx + 1;
          elseBody = nextTrim.includes('{')
            ? parseBlock(lines, nextIdx + 1, elseEnd - 1)
            : parseBlock(lines, nextIdx + 1, nextIdx + 1);
          nextIdx = elseEnd + 1;
        }
      }

      stmts.push({ line: i + 1, kind: 'block-if', raw: clean, cond, body, elseBody });
      i = nextIdx;
      continue;
    }

    if (clean.startsWith('for') && /\bfor\s*\((.*)\)$/.test(clean)) {
      const inner = clean.match(/\bfor\s*\((.*)\)$/)![1];
      const endBrace = rawLine.includes('{') ? findMatchingBrace(lines, i) : i + 1;
      const body = rawLine.includes('{')
        ? parseBlock(lines, i + 1, endBrace - 1)
        : parseBlock(lines, i + 1, i + 1);

      if (inner.includes(':') && !inner.includes(';')) {
        const [lhs, rhs] = inner.split(':').map((s) => s.trim());
        const iterVar = lhs.split(/\s+/).pop()!;
        stmts.push({
          line: i + 1,
          kind: 'for-each',
          raw: clean,
          iterVar,
          iterExpr: rhs,
          body,
        });
      } else {
        const parts = inner.split(';').map((s) => s.trim());
        stmts.push({
          line: i + 1,
          kind: 'for',
          raw: clean,
          forInit: parts[0] ?? '',
          forCond: parts[1] ?? 'true',
          forUpdate: parts[2] ?? '',
          body,
        });
      }
      i = endBrace + 1;
      continue;
    }

    if (clean.startsWith('while') && /\bwhile\s*\((.*)\)$/.test(clean)) {
      const cond = clean.match(/\bwhile\s*\((.*)\)$/)![1];
      const endBrace = rawLine.includes('{') ? findMatchingBrace(lines, i) : i + 1;
      const body = rawLine.includes('{')
        ? parseBlock(lines, i + 1, endBrace - 1)
        : parseBlock(lines, i + 1, i + 1);
      stmts.push({ line: i + 1, kind: 'while', raw: clean, cond, body });
      i = endBrace + 1;
      continue;
    }

    const noSemi = clean.replace(/;$/, '').trim();
    if (noSemi === 'break') {
      stmts.push({ line: i + 1, kind: 'break', raw: noSemi });
    } else if (noSemi === 'continue') {
      stmts.push({ line: i + 1, kind: 'continue', raw: noSemi });
    } else if (noSemi === 'return' || noSemi.startsWith('return ')) {
      stmts.push({ line: i + 1, kind: 'return', raw: noSemi });
    } else if (
      noSemi.startsWith('cout') ||
      noSemi.startsWith('std::cout') ||
      noSemi.startsWith('System.out.print')
    ) {
      stmts.push({ line: i + 1, kind: 'print', raw: noSemi });
    } else {
      stmts.push({ line: i + 1, kind: 'stmt', raw: noSemi });
    }
    i++;
  }

  return stmts;
}

export function extractCppJavaFunctions(code: string): ParsedFunction[] {
  const stripped = stripCommentsPreserveLines(code);
  const lines = stripped.split('\n');
  const funcs: ParsedFunction[] = [];

  const fnRegex =
    /(?:public\s+|private\s+|protected\s+|static\s+|inline\s+|virtual\s+)*[\w:<>\[\]&*\s]+\s+(\w+)\s*\(([^)]*)\)\s*\{/;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (
      !trimmed ||
      trimmed.startsWith('if') ||
      trimmed.startsWith('for') ||
      trimmed.startsWith('while') ||
      trimmed.startsWith('class ') ||
      trimmed.startsWith('struct ')
    ) {
      continue;
    }
    const m = trimmed.match(fnRegex);
    if (m) {
      const name = m[1];
      if (['if', 'for', 'while', 'switch', 'catch'].includes(name)) continue;
      const rawParams = m[2].trim();
      const params = rawParams
        ? rawParams.split(',').map((p) => {
            const cleaned = p.trim().replace(/=.*$/, '').trim();
            const tokens = cleaned.split(/\s+/);
            return tokens[tokens.length - 1].replace(/^[&*]+/, '').replace(/\[\]$/, '');
          })
        : [];
      const endLine = findMatchingBrace(lines, i);
      const body = parseBlock(lines, i + 1, endLine - 1);
      funcs.push({ name, params, body, startLine: i + 1 });
      i = endLine;
    }
  }

  return funcs;
}

export function analyzeCppJavaStatic(
  code: string,
  lang: CppJavaLang
): StaticAnalysisResult & {
  functions: string[];
  flowchart: { nodes: FlowchartNode[]; edges: FlowchartEdge[] };
} {
  const funcs = extractCppJavaFunctions(code);
  let loops = 0;
  let maxDepth = 0;
  let conditionals = 0;
  let hasLogLoop = false;
  let sortingOps = 0;
  let recursionDetected = false;
  const auxDs = new Set<string>();
  const lineInsights: LineInsight[] = [];

  const fnNames = new Set(funcs.map((f) => f.name));

  function walk(stmts: ParsedStatement[], depth: number, currentFn: string) {
    for (const s of stmts) {
      if (s.kind === 'for' || s.kind === 'for-each' || s.kind === 'while') {
        loops++;
        const nextDepth = depth + 1;
        if (nextDepth > maxDepth) maxDepth = nextDepth;
        const bodyText = JSON.stringify(s.body ?? []);
        const isHalving =
          s.kind === 'while' &&
          (bodyText.includes('/ 2') ||
            bodyText.includes('/= 2') ||
            bodyText.includes('>> 1') ||
            bodyText.includes('*= 2'));
        if (isHalving && nextDepth === 1) hasLogLoop = true;

        lineInsights.push({
          line: s.line,
          code: s.raw,
          role: nextDepth >= 2 ? 'nested-loop' : 'linear-loop',
          explanation:
            nextDepth >= 2
              ? `Nested loop at depth ${nextDepth}: multiplies iterations with outer loop.`
              : isHalving
                ? 'Logarithmic halving/doubling loop (O(log n)).'
                : 'Loop scaling with iteration count.',
        });
        if (s.body) walk(s.body, nextDepth, currentFn);
      } else if (s.kind === 'block-if') {
        conditionals++;
        lineInsights.push({
          line: s.line,
          code: s.raw,
          role: 'condition',
          explanation: 'Conditional branch executes in O(1) time per visit.',
        });
        if (s.body) walk(s.body, depth, currentFn);
        if (s.elseBody) walk(s.elseBody, depth, currentFn);
      } else {
        if (s.raw.includes('sort(') || s.raw.includes('Arrays.sort') || s.raw.includes('Collections.sort')) {
          sortingOps++;
          lineInsights.push({
            line: s.line,
            code: s.raw,
            role: 'sort',
            explanation: 'Sorting operation runs in O(n log n) time.',
          });
        }
        if (/unordered_map|HashMap|map</.test(s.raw)) auxDs.add(lang === 'java' ? 'HashMap' : 'unordered_map');
        if (/unordered_set|HashSet|set</.test(s.raw)) auxDs.add(lang === 'java' ? 'HashSet' : 'unordered_set');
        if (/vector<|ArrayList/.test(s.raw)) auxDs.add(lang === 'java' ? 'ArrayList' : 'vector');
        if (currentFn && new RegExp(`\\b${currentFn}\\s*\\(`).test(s.raw)) {
          recursionDetected = true;
          lineInsights.push({
            line: s.line,
            code: s.raw,
            role: 'recursion',
            explanation: `Recursive call to ${currentFn}() adds O(depth) stack frames.`,
          });
        }
      }
    }
  }

  for (const fn of funcs) {
    walk(fn.body, 0, fn.name);
  }

  let estTime: ComplexityClass = 'O(1)';
  if (recursionDetected && maxDepth === 0) estTime = 'O(2ⁿ)';
  else if (maxDepth >= 3) estTime = 'O(n³)';
  else if (maxDepth === 2) estTime = 'O(n²)';
  else if (sortingOps > 0) estTime = 'O(n log n)';
  else if (maxDepth === 1 && hasLogLoop && loops <= 2) estTime = 'O(log n)';
  else if (maxDepth === 1) estTime = 'O(n)';

  const estSpace = auxDs.size > 0 || recursionDetected ? 'O(n)' : 'O(1)';

  // Build flowchart from first non-main function or first function
  const primaryFn = funcs.find((f) => f.name !== 'main') ?? funcs[0];
  const nodes: FlowchartNode[] = [{ id: 'n_start', line: 1, kind: 'start', label: 'Start' }];
  const edges: FlowchartEdge[] = [];
  let seq = 0;

  function buildCfg(stmts: ParsedStatement[], prevIds: string[]): string[] {
    let curPrev = [...prevIds];
    for (const s of stmts) {
      if (nodes.length > 40) break;
      const nid = `n_${++seq}`;
      if (s.kind === 'for' || s.kind === 'for-each' || s.kind === 'while') {
        nodes.push({ id: nid, line: s.line, kind: 'loop', label: s.raw.slice(0, 34) });
        curPrev.forEach((p) => edges.push({ from: p, to: nid }));
        const ends = buildCfg(s.body ?? [], [nid]);
        ends.forEach((be) => edges.push({ from: be, to: nid, label: 'loop' }));
        curPrev = [nid];
      } else if (s.kind === 'block-if') {
        nodes.push({ id: nid, line: s.line, kind: 'condition', label: s.raw.slice(0, 34) });
        curPrev.forEach((p) => edges.push({ from: p, to: nid }));
        const tEnds = buildCfg(s.body ?? [], [nid]);
        const fEnds = s.elseBody ? buildCfg(s.elseBody, [nid]) : [nid];
        curPrev = [...tEnds, ...fEnds];
      } else if (s.kind === 'return') {
        nodes.push({ id: nid, line: s.line, kind: 'return', label: s.raw.slice(0, 34) });
        curPrev.forEach((p) => edges.push({ from: p, to: nid }));
        curPrev = [];
      } else {
        nodes.push({
          id: nid,
          line: s.line,
          kind: s.kind === 'print' ? 'io' : 'assign',
          label: s.raw.slice(0, 34),
        });
        curPrev.forEach((p) => edges.push({ from: p, to: nid }));
        curPrev = [nid];
      }
    }
    return curPrev;
  }

  const tail = primaryFn ? buildCfg(primaryFn.body, ['n_start']) : ['n_start'];
  nodes.push({ id: 'n_end', line: code.split('\n').length, kind: 'end', label: 'End' });
  tail.forEach((p) => edges.push({ from: p, to: 'n_end' }));

  return {
    loops,
    maxLoopDepth: maxDepth,
    recursionDetected,
    recursionBranching: recursionDetected ? 1 : 0,
    conditionals,
    functionCalls: funcs.length,
    collectionOps: 0,
    sortingOps,
    auxDataStructures: Array.from(auxDs),
    estimatedTimeComplexity: estTime,
    estimatedSpaceComplexity: estSpace,
    bestCaseHint: loops >= 1 && conditionals >= 1 ? 'O(1)' : estTime,
    averageCaseHint: estTime,
    worstCaseHint: estTime,
    confidence: loops > 0 || recursionDetected ? 'Medium' : 'Low',
    limitations: [
      `Static analysis for ${lang.toUpperCase()} inspects loop depth, halving patterns, sorting calls, and auxiliary containers.`,
    ],
    lineInsights,
    optimizationSuggestions:
      maxDepth >= 2
        ? ['Nested loops detected: consider hashing or sorting + two pointers to reduce O(n²).']
        : ['No obvious nested-loop bottleneck detected.'],
    functions: Array.from(fnNames),
    flowchart: { nodes, edges },
  };
}

function serializeToDebuggerVal(
  val: unknown,
  objects: Record<string, SerializedObject>,
  idPrefix: string
): SerializedValue {
  if (val === null || val === undefined || typeof val === 'number' || typeof val === 'boolean' || typeof val === 'string') {
    return { kind: 'primitive', value: val === undefined ? null : (val as string | number | boolean | null) };
  }
  const oid = idPrefix;
  if (Array.isArray(val)) {
    const items = val.slice(0, 40).map((it, idx) => serializeToDebuggerVal(it, objects, `${oid}_${idx}`));
    objects[oid] = {
      id: oid,
      type: 'list',
      repr: JSON.stringify(val).slice(0, 80),
      kind: 'list',
      items,
    };
    return { kind: 'ref', refId: oid, typeName: 'list' };
  }
  if (val instanceof Set) {
    const arr = Array.from(val);
    const items = arr.slice(0, 30).map((it, idx) => serializeToDebuggerVal(it, objects, `${oid}_${idx}`));
    objects[oid] = {
      id: oid,
      type: 'set',
      repr: `{${arr.join(', ')}}`.slice(0, 80),
      kind: 'set',
      items,
    };
    return { kind: 'ref', refId: oid, typeName: 'set' };
  }
  if (val instanceof Map) {
    const entries: [string, SerializedValue][] = Array.from(val.entries())
      .slice(0, 30)
      .map(([k, v], idx) => [String(k), serializeToDebuggerVal(v, objects, `${oid}_${idx}`)]);
    objects[oid] = {
      id: oid,
      type: 'dict',
      repr: `{${entries.map(([k, v]) => `${k}: ${v.value ?? v.typeName}`).join(', ')}}`.slice(0, 80),
      kind: 'dict',
      entries,
    };
    return { kind: 'ref', refId: oid, typeName: 'dict' };
  }
  return { kind: 'primitive', value: String(val).slice(0, 80) };
}

/**
 * Executes a C++ or Java function/Solution method in-memory in the Web Worker,
 * returning return value, stdout, operation count, and optional TraceSnapshot[] for Visual Debugger.
 */
export function executeCppJava(params: {
  code: string;
  lang: CppJavaLang;
  args: unknown[];
  entryPoint?: string;
  recordTrace?: boolean;
  maxSteps?: number;
}): DebugSessionResult {
  const funcs = extractCppJavaFunctions(params.code);
  const fnMap = new Map(funcs.map((f) => [f.name, f]));

  const cleanEntry = params.entryPoint?.includes('.')
    ? params.entryPoint.split('.').pop()!
    : params.entryPoint;
  const entryFn =
    (cleanEntry && fnMap.get(cleanEntry)) ||
    funcs.find((f) => f.name !== 'main') ||
    funcs[0];

  if (!entryFn) {
    return {
      snapshots: [],
      truncated: false,
      execTimeMs: 0,
      totalOps: 0,
      functionCalls: 0,
      maxRecursionDepth: 0,
      finalReturn: 'None',
      stdout: '',
      error: { type: 'ParseError', message: `No ${params.lang.toUpperCase()} function found.`, line: 1 },
    };
  }

  const maxSteps = params.maxSteps ?? 1200;
  const snapshots: TraceSnapshot[] = [];
  let truncated = false;
  let totalOps = 0;
  let functionCalls = 0;
  let maxRecursionDepth = 0;
  let stdout = '';
  let error: { type: string; message: string; line: number } | null = null;
  const callStack: { funcName: string; line: number; env: Record<string, unknown> }[] = [];

  const t0 = performance.now();

  function recordSnap(event: TraceSnapshot['event'], line: number, funcName: string, retVal?: unknown) {
    if (!params.recordTrace) return;
    if (snapshots.length >= maxSteps) {
      truncated = true;
      return;
    }
    const objects: Record<string, SerializedObject> = {};
    const curEnv = callStack[callStack.length - 1]?.env ?? {};
    const locals: Record<string, SerializedValue> = {};
    for (const [k, v] of Object.entries(curEnv)) {
      locals[k] = serializeToDebuggerVal(v, objects, `obj_${snapshots.length}_${k}`);
    }
    const stackSnap: CallFrameSnapshot[] = callStack.map((f) => {
      const fArgs: Record<string, SerializedValue> = {};
      for (const [k, v] of Object.entries(f.env)) {
        fArgs[k] = serializeToDebuggerVal(v, objects, `stk_${snapshots.length}_${f.funcName}_${k}`);
      }
      return { funcName: f.funcName, line: f.line, args: fArgs };
    });

    snapshots.push({
      stepIndex: snapshots.length,
      event,
      line,
      funcName,
      locals,
      objects,
      callStack: stackSnap,
      stdout: stdout.slice(-2000),
      watchResults: {},
      returnValue: retVal !== undefined ? JSON.stringify(retVal) : undefined,
      error,
    });
  }

  function evalExpr(expr: string, env: Record<string, unknown>): unknown {
    let js = expr.trim();
    if (!js) return undefined;

    // Translate C++/Java expressions to JS helpers
    js = js
      .replace(/\btrue\b/g, 'true')
      .replace(/\bfalse\b/g, 'false')
      .replace(/\bnull\b|\bnullptr\b/g, 'null')
      .replace(/\.size\(\)/g, '.length')
      .replace(/\.length\(\)/g, '.length')
      .replace(/\.length\b/g, '.length')
      .replace(/(\w+)\.containsKey\(([^)]+)\)/g, '$1.has($2)')
      .replace(/(\w+)\.contains\(([^)]+)\)/g, '$1.has($2)')
      .replace(/(\w+)\.count\(([^)]+)\)/g, '($1.has($2) ? 1 : 0)')
      .replace(/(\w+)\.get\(([^)]+)\)/g, '$1.get($2)')
      .replace(/(\w+)\.empty\(\)/g, '($1.length === 0)')
      .replace(/(\w+)\.isEmpty\(\)/g, '($1.length === 0)')
      .replace(/Math\.max/g, 'Math.max')
      .replace(/Math\.min/g, 'Math.min')
      .replace(/Math\.abs/g, 'Math.abs')
      .replace(/\bmax\(/g, 'Math.max(')
      .replace(/\bmin\(/g, 'Math.min(')
      .replace(/\babs\(/g, 'Math.abs(');

    // Handle bracket indexing on Map: mp[key] -> mp.get(key)
    for (const [k, v] of Object.entries(env)) {
      if (v instanceof Map) {
        const re = new RegExp(`\\b${k}\\[([^\\]]+)\\]`, 'g');
        js = js.replace(re, `${k}.get($1)`);
      }
    }

    // Handle integer division in C++/Java when dividing by 2 (common in binary search)
    js = js.replace(/\(([^()]+)\)\s*\/\s*2\b/g, 'Math.trunc(($1) / 2)');

    const keys = Object.keys(env);
    const vals = Object.values(env);

    // Expose user functions as callable JS functions inside expressions
    for (const f of funcs) {
      if (!keys.includes(f.name)) {
        keys.push(f.name);
        vals.push((...a: unknown[]) => invokeFn(f, a));
      }
    }

    const fn = new Function(...keys, `return (${js});`);
    return fn(...vals);
  }

  function execSimpleStmt(raw: string, env: Record<string, unknown>, line: number, fnName: string) {
    let s = raw.trim();
    if (!s) return;

    // C++ sort(v.begin(), v.end()) or Java Arrays.sort(v)
    const cppSort = s.match(/^sort\(\s*(\w+)\.begin\(\)\s*,\s*\w+\.end\(\)\s*\)$/);
    if (cppSort && Array.isArray(env[cppSort[1]])) {
      (env[cppSort[1]] as unknown[]).sort((a, b) => Number(a) - Number(b));
      return;
    }
    const javaSort = s.match(/^(?:Arrays|Collections)\.sort\(\s*(\w+)\s*\)$/);
    if (javaSort && Array.isArray(env[javaSort[1]])) {
      (env[javaSort[1]] as unknown[]).sort((a, b) => Number(a) - Number(b));
      return;
    }

    // swap(a[i], a[j])
    const swapArr = s.match(/^swap\(\s*(\w+)\[([^\]]+)\]\s*,\s*(\w+)\[([^\]]+)\]\s*\)$/);
    if (swapArr) {
      const a1 = env[swapArr[1]] as unknown[];
      const i1 = Number(evalExpr(swapArr[2], env));
      const a2 = env[swapArr[3]] as unknown[];
      const i2 = Number(evalExpr(swapArr[4], env));
      const tmp = a1[i1];
      a1[i1] = a2[i2];
      a2[i2] = tmp;
      return;
    }

    // Container mutations: push_back / add / put / insert / pop_back
    const pushM = s.match(/^(\w+)\.(?:push_back|add|insert)\((.+)\)$/);
    if (pushM) {
      const target = env[pushM[1]];
      const val = evalExpr(pushM[2], env);
      if (Array.isArray(target)) target.push(val);
      else if (target instanceof Set) target.add(val);
      return;
    }
    const putM = s.match(/^(\w+)\.put\(([^,]+),(.+)\)$/);
    if (putM && env[putM[1]] instanceof Map) {
      (env[putM[1]] as Map<unknown, unknown>).set(evalExpr(putM[2], env), evalExpr(putM[3], env));
      return;
    }

    // Type declarations: unordered_map / HashMap / unordered_set / HashSet / vector / ArrayList
    if (/^(?:unordered_map|map)<.*>\s+(\w+)/.test(s) || /^Map<.*>\s+(\w+)\s*=\s*new\s+HashMap/.test(s) || /^HashMap<.*>\s+(\w+)/.test(s)) {
      const m = s.match(/(\w+)\s*(?:=|$)/);
      if (m) env[m[1]] = new Map();
      return;
    }
    if (/^(?:unordered_set|set)<.*>\s+(\w+)/.test(s) || /^(?:Hash)?Set<.*>\s+(\w+)/.test(s)) {
      const m = s.match(/(\w+)\s*(?:=|$)/);
      if (m) env[m[1]] = new Set();
      return;
    }
    if (/^(?:vector<.*>|ArrayList<.*>|List<.*>)\s+(\w+)\s*(?:\(([^)]*)\)|=\s*new\s+ArrayList.*)?$/.test(s) && !s.includes('{')) {
      const m = s.match(/(\w+)\s*(?:\(|=|$)/);
      if (m) env[m[1]] = [];
      return;
    }

    // Increment / Decrement: i++, i--, ++i, --i
    const incM = s.match(/^(?:\+\+(\w+)|(\w+)\+\+)$/);
    if (incM) {
      const v = incM[1] || incM[2];
      env[v] = Number(env[v] ?? 0) + 1;
      return;
    }
    const decM = s.match(/^(?:--(\w+)|(\w+)--)$/);
    if (decM) {
      const v = decM[1] || decM[2];
      env[v] = Number(env[v] ?? 0) - 1;
      return;
    }

    // Strip leading C++/Java type keywords for variable declarations (e.g. int low = 0, high = n - 1)
    s = s.replace(/^(?:const\s+)?(?:int|long|long long|double|float|bool|boolean|char|String|string|auto|var)\s+/, '');

    // Handle multiple comma-separated assignments like `low = 0, high = n - 1`
    if (s.includes(',') && !s.includes('(') && !s.includes('[') && !s.includes('{')) {
      for (const part of s.split(',')) {
        execSimpleStmt(part, env, line, fnName);
      }
      return;
    }

    // Array / Map element assignment: arr[idx] = val or mp[key] = val
    const idxAssign = s.match(/^(\w+)\[([^\]]+)\]\s*([+\-*/]?=)\s*(.+)$/);
    if (idxAssign) {
      const [, name, idxExpr, op, rhs] = idxAssign;
      const container = env[name];
      const k = evalExpr(idxExpr, env);
      const val = evalExpr(rhs, env);
      if (container instanceof Map) {
        const prev = Number(container.get(k) ?? 0);
        container.set(k, op === '+=' ? prev + Number(val) : val);
      } else if (Array.isArray(container)) {
        const i = Number(k);
        if (op === '+=') container[i] = Number(container[i]) + Number(val);
        else container[i] = val;
      }
      return;
    }

    // Standard variable assignment: x = expr, x += expr, etc.
    const assignM = s.match(/^(\w+)\s*([+\-*/%]?=)\s*(.+)$/);
    if (assignM) {
      const [, name, op, rhs] = assignM;
      const val = evalExpr(rhs, env);
      if (op === '=') env[name] = val;
      else if (op === '+=') env[name] = typeof env[name] === 'string' ? String(env[name]) + String(val) : Number(env[name] ?? 0) + Number(val);
      else if (op === '-=') env[name] = Number(env[name] ?? 0) - Number(val);
      else if (op === '*=') env[name] = Number(env[name] ?? 0) * Number(val);
      else if (op === '/=') env[name] = Math.trunc(Number(env[name] ?? 0) / Number(val));
      return;
    }

    // Uninitialized declaration
    if (/^\w+$/.test(s)) {
      env[s] = 0;
      return;
    }

    // Standalone expression (e.g. function call)
    evalExpr(s, env);
  }

  function execStmts(stmts: ParsedStatement[], env: Record<string, unknown>, fnName: string) {
    for (const s of stmts) {
      if (totalOps > 250000) {
        throw new Error('Operation limit exceeded (250,000 steps). Possible infinite loop.');
      }
      totalOps++;
      if (callStack.length > 0) callStack[callStack.length - 1].line = s.line;

      if (s.kind === 'stmt') {
        recordSnap('line', s.line, fnName);
        execSimpleStmt(s.raw, env, s.line, fnName);
      } else if (s.kind === 'print') {
        recordSnap('line', s.line, fnName);
        if (s.raw.startsWith('System.out.print')) {
          const inner = s.raw.match(/System\.out\.print(?:ln)?\((.*)\)$/)?.[1] ?? '';
          const val = inner ? evalExpr(inner, env) : '';
          stdout += String(val) + (s.raw.includes('println') ? '\n' : '');
        } else {
          const parts = s.raw
            .replace(/^(?:std::)?cout\s*<<\s*/, '')
            .split('<<')
            .map((p) => p.trim());
          for (const p of parts) {
            if (p === 'endl' || p === 'std::endl') stdout += '\n';
            else stdout += String(evalExpr(p, env));
          }
        }
      } else if (s.kind === 'return') {
        recordSnap('line', s.line, fnName);
        const expr = s.raw.replace(/^return\s*/, '').trim();
        let val: unknown;
        if (expr.startsWith('{') && expr.endsWith('}')) {
          val = evalExpr(`[${expr.slice(1, -1)}]`, env);
        } else if (expr.startsWith('new int[]')) {
          const inner = expr.match(/\{(.*)\}/)?.[1] ?? '';
          val = evalExpr(`[${inner}]`, env);
        } else if (expr) {
          val = evalExpr(expr, env);
        }
        throw new ReturnSignal(val);
      } else if (s.kind === 'break') {
        recordSnap('line', s.line, fnName);
        throw new BreakSignal();
      } else if (s.kind === 'continue') {
        recordSnap('line', s.line, fnName);
        throw new ContinueSignal();
      } else if (s.kind === 'block-if') {
        recordSnap('line', s.line, fnName);
        const condVal = Boolean(evalExpr(s.cond ?? 'false', env));
        if (condVal && s.body) execStmts(s.body, env, fnName);
        else if (!condVal && s.elseBody) execStmts(s.elseBody, env, fnName);
      } else if (s.kind === 'while') {
        while (true) {
          totalOps++;
          if (totalOps > 250000) throw new Error('Operation limit exceeded in while loop.');
          recordSnap('line', s.line, fnName);
          if (!Boolean(evalExpr(s.cond ?? 'false', env))) break;
          try {
            if (s.body) execStmts(s.body, env, fnName);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
      } else if (s.kind === 'for') {
        if (s.forInit) execSimpleStmt(s.forInit, env, s.line, fnName);
        while (true) {
          totalOps++;
          if (totalOps > 250000) throw new Error('Operation limit exceeded in for loop.');
          recordSnap('line', s.line, fnName);
          if (s.forCond && !Boolean(evalExpr(s.forCond, env))) break;
          try {
            if (s.body) execStmts(s.body, env, fnName);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) {
              if (s.forUpdate) execSimpleStmt(s.forUpdate, env, s.line, fnName);
              continue;
            }
            throw sig;
          }
          if (s.forUpdate) execSimpleStmt(s.forUpdate, env, s.line, fnName);
        }
      } else if (s.kind === 'for-each') {
        const iterable = evalExpr(s.iterExpr ?? '[]', env);
        const arr = Array.isArray(iterable) ? iterable : iterable instanceof Set ? Array.from(iterable) : [];
        for (const item of arr) {
          totalOps++;
          env[s.iterVar!] = item;
          recordSnap('line', s.line, fnName);
          try {
            if (s.body) execStmts(s.body, env, fnName);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
      }
    }
  }

  function invokeFn(fn: ParsedFunction, args: unknown[]): unknown {
    functionCalls++;
    const env: Record<string, unknown> = {};
    fn.params.forEach((p, idx) => {
      // Clone arrays so caller mutations don't alias unexpectedly across test runs
      const val = args[idx];
      env[p] = Array.isArray(val) ? [...val] : val;
    });
    callStack.push({ funcName: fn.name, line: fn.startLine, env });
    if (callStack.length > maxRecursionDepth) maxRecursionDepth = callStack.length;
    recordSnap('call', fn.startLine, fn.name);

    try {
      execStmts(fn.body, env, fn.name);
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        recordSnap('return', callStack[callStack.length - 1]?.line ?? fn.startLine, fn.name, sig.value);
        callStack.pop();
        return sig.value;
      }
      callStack.pop();
      throw sig;
    }

    recordSnap('return', fn.startLine, fn.name, undefined);
    callStack.pop();
    return undefined;
  }

  let finalReturnVal: unknown;
  try {
    finalReturnVal = invokeFn(entryFn, params.args);
  } catch (err) {
    error = {
      type: 'RuntimeError',
      message: err instanceof Error ? err.message : String(err),
      line: callStack[callStack.length - 1]?.line ?? entryFn.startLine,
    };
  }

  const execTimeMs = Number((performance.now() - t0).toFixed(3));
  return {
    snapshots,
    truncated,
    execTimeMs,
    totalOps,
    functionCalls,
    maxRecursionDepth,
    finalReturn: finalReturnVal === undefined ? 'None' : JSON.stringify(finalReturnVal),
    stdout,
    error,
  };
}
