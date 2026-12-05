/// <reference lib="webworker" />

/* eslint-disable no-restricted-globals */

import { analyzeCppJavaStatic, executeCppJava } from './cppJavaEngine';

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs';
const MAX_OUTPUT_CHARS = 65536;

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, val: unknown) => void;
    get: (key: string) => unknown;
    delete: (key: string) => void;
  };
}

let pyodideInstance: PyodideInstance | null = null;
let pyodideInitTimeMs = 0;

async function ensurePyodide(): Promise<{ py: PyodideInstance; initMs: number }> {
  if (pyodideInstance) {
    return { py: pyodideInstance, initMs: 0 };
  }
  const t0 = performance.now();
  const mod = await import(/* @vite-ignore */ PYODIDE_CDN);
  const py = (await mod.loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  })) as PyodideInstance;
  pyodideInitTimeMs = Number((performance.now() - t0).toFixed(2));
  pyodideInstance = py;
  return { py, initMs: pyodideInitTimeMs };
}

const PYTHON_AST_ANALYZER = `
import ast, json

def __pv_analyze_ast(source_code):
    tree = ast.parse(source_code)
    lines = source_code.splitlines()
    loops = 0
    max_depth = 0
    has_log_loop = False
    conditionals = 0
    func_calls = 0
    collection_ops = 0
    sorting_ops = 0
    aux_ds = set()
    recursion_detected = False
    max_rec_branching = 0
    line_insights = []
    seen_lines = set()

    func_names = {node.name for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)}

    def add_insight(lineno, role, explanation, suggestion=None):
        if lineno in seen_lines or lineno < 1 or lineno > len(lines):
            return
        seen_lines.add(lineno)
        item = {
            "line": lineno,
            "code": lines[lineno - 1].strip(),
            "role": role,
            "explanation": explanation,
        }
        if suggestion:
            item["suggestion"] = suggestion
        line_insights.append(item)

    def count_self_calls(fn_node, fn_name):
        cnt = 0
        for child in ast.walk(fn_node):
            if isinstance(child, ast.Call):
                if isinstance(child.func, ast.Name) and child.func.id == fn_name:
                    cnt += 1
        return cnt

    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef):
            sc = count_self_calls(node, node.name)
            if sc > 0:
                recursion_detected = True
                if sc > max_rec_branching:
                    max_rec_branching = sc
                add_insight(
                    node.lineno,
                    "recursion",
                    f"Recursive function '{node.name}' makes {sc} self-call(s), contributing O(depth) stack frames.",
                    "Consider memoization or bottom-up DP if subproblems overlap." if sc >= 2 else None,
                )

    def is_halving_or_doubling_loop(loop_node):
        src = ast.unparse(loop_node)
        return ("// 2" in src) or ("//= 2" in src) or (">> 1" in src) or (">>= 1" in src) or ("*= 2" in src) or ("<< 1" in src)

    def walk_depth(node, depth, current_fn=None):
        nonlocal loops, max_depth, has_log_loop, conditionals, func_calls, collection_ops, sorting_ops
        for child in ast.iter_child_nodes(node):
            next_depth = depth
            next_fn = child.name if isinstance(child, ast.FunctionDef) else current_fn

            if isinstance(child, (ast.For, ast.While)):
                loops += 1
                next_depth = depth + 1
                if next_depth > max_depth:
                    max_depth = next_depth
                if next_depth >= 2:
                    add_insight(
                        child.lineno,
                        "nested-loop",
                        f"Nested loop at depth {next_depth}: multiplies iteration count with outer loop.",
                        "Check if a hash map, sorting, or two-pointer scan can eliminate the inner loop." if next_depth == 2 else None,
                    )
                elif isinstance(child, ast.While) and is_halving_or_doubling_loop(child):
                    has_log_loop = True
                    add_insight(
                        child.lineno,
                        "linear-loop",
                        "Logarithmic halving/doubling loop (O(log n)): search space shrinks or grows by a factor of 2 each step.",
                    )
                else:
                    add_insight(
                        child.lineno,
                        "linear-loop",
                        "Loop whose runtime scales with the number of iterations (often input size n).",
                    )
            elif isinstance(child, ast.If):
                conditionals += 1
                add_insight(child.lineno, "condition", "Conditional branch executes in O(1) time per visit.")
            elif isinstance(child, ast.Call):
                func_calls += 1
                if isinstance(child.func, ast.Name):
                    if child.func.id in ("sorted",):
                        sorting_ops += 1
                        add_insight(
                            child.lineno,
                            "sort",
                            "Built-in sorted() uses Timsort in O(n log n) time and O(n) space.",
                        )
                    elif child.func.id in ("len", "enumerate", "range", "sum", "min", "max"):
                        collection_ops += 1
                    elif child.func.id in ("dict", "set", "list"):
                        aux_ds.add(child.func.id)
                elif isinstance(child.func, ast.Attribute):
                    if child.func.attr == "sort":
                        sorting_ops += 1
                        add_insight(
                            child.lineno,
                            "sort",
                            "In-place .sort() uses Timsort in O(n log n) time.",
                        )
                    elif child.func.attr in ("append", "pop", "insert", "extend", "remove", "index", "count"):
                        collection_ops += 1
                        if child.func.attr in ("insert", "remove", "index") and depth >= 1:
                            add_insight(
                                child.lineno,
                                "data-structure",
                                f"List .{child.func.attr}() inside a loop can cost O(n) per call.",
                                "Consider collections.deque or a set/dict for O(1) operations.",
                            )
            elif isinstance(child, (ast.Dict, ast.DictComp)):
                aux_ds.add("dict")
                add_insight(child.lineno, "data-structure", "Allocates a hash map (dict) contributing auxiliary space.")
            elif isinstance(child, (ast.Set, ast.SetComp)):
                aux_ds.add("set")
                add_insight(child.lineno, "data-structure", "Allocates a hash set contributing auxiliary space.")
            elif isinstance(child, (ast.List, ast.ListComp)) and depth == 0 and isinstance(node, ast.FunctionDef):
                aux_ds.add("list")

            walk_depth(child, next_depth, next_fn)

    walk_depth(tree, 0)

    # Heuristic static complexity estimate
    if recursion_detected and max_rec_branching >= 2 and sorting_ops == 0:
        est_time = "O(2ⁿ)"
        est_space = "O(n)"
    elif max_depth >= 3:
        est_time = "O(n³)"
        est_space = "O(n)" if aux_ds else "O(1)"
    elif max_depth == 2:
        est_time = "O(n²)"
        est_space = "O(n)" if aux_ds else "O(1)"
    elif sorting_ops > 0 or (recursion_detected and max_depth >= 1):
        est_time = "O(n log n)"
        est_space = "O(n)"
    elif max_depth == 1 and has_log_loop and loops <= 2:
        est_time = "O(log n)"
        est_space = "O(1)"
    elif max_depth == 1:
        est_time = "O(n)"
        est_space = "O(n)" if ("dict" in aux_ds or "set" in aux_ds or "list" in aux_ds) else "O(1)"
    elif recursion_detected:
        est_time = "O(n)"
        est_space = "O(n)"
    else:
        est_time = "O(1)"
        est_space = "O(1)"

    suggestions = []
    if max_depth >= 2:
        suggestions.append("Nested loops detected: evaluate whether a hash table (dict/set) or sorting + two pointers can reduce O(n²) to O(n) or O(n log n).")
    if recursion_detected and max_rec_branching >= 2:
        suggestions.append("Multiple recursive calls per frame detected: memoization (@functools.lru_cache) or tabulation can prevent exponential recomputation.")
    if not suggestions:
        suggestions.append("No obvious asymptotic bottlenecks detected by static AST inspection.")

    line_insights.sort(key=lambda x: x["line"])

    return json.dumps({
        "loops": loops,
        "maxLoopDepth": max_depth,
        "recursionDetected": recursion_detected,
        "recursionBranching": max_rec_branching,
        "conditionals": conditionals,
        "functionCalls": func_calls,
        "collectionOps": collection_ops,
        "sortingOps": sorting_ops,
        "auxDataStructures": sorted(list(aux_ds)),
        "estimatedTimeComplexity": est_time,
        "estimatedSpaceComplexity": est_space,
        "bestCaseHint": "O(1)" if loops >= 1 and conditionals >= 1 else est_time,
        "averageCaseHint": est_time,
        "worstCaseHint": est_time,
        "confidence": "Medium" if (loops > 0 or recursion_detected) else "Low",
        "limitations": [
            "Static AST analysis inspects control-flow structure without knowing input data distribution or early-exit conditions.",
            "Halving loops (e.g., while l <= r: mid = (l+r)//2) may appear as O(n) statically while running in O(log n) empirically.",
        ],
        "lineInsights": line_insights,
        "optimizationSuggestions": suggestions,
    })

class __PvOpsInstrumenter(ast.NodeTransformer):
    def _inc(self):
        return ast.AugAssign(
            target=ast.Name(id="__pv_ops__", ctx=ast.Store()),
            op=ast.Add(),
            value=ast.Constant(value=1),
        )

    def visit_For(self, node):
        self.generic_visit(node)
        node.body.insert(0, self._inc())
        return node

    def visit_While(self, node):
        self.generic_visit(node)
        node.body.insert(0, self._inc())
        return node

    def visit_FunctionDef(self, node):
        self.generic_visit(node)
        node.body.insert(0, ast.Global(names=["__pv_ops__"]))
        node.body.insert(1, self._inc())
        return node

def __pv_instrument_source(source_code):
    tree = ast.parse(source_code)
    tree = __PvOpsInstrumenter().visit(tree)
    ast.fix_missing_locations(tree)
    return ast.unparse(tree)

def __pv_make_ns():
    from typing import Any, Callable, Dict, Iterable, List, Mapping, Optional, Sequence, Set, Tuple, Union
    from collections import Counter, OrderedDict, defaultdict, deque
    import bisect, functools, heapq, itertools, math, re
    class ListNode:
        def __init__(self, val=0, next=None):
            self.val = val; self.next = next
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val; self.left = left; self.right = right
    return {
        "__name__": "__main__",
        "List": List, "Dict": Dict, "Set": Set, "Tuple": Tuple,
        "Optional": Optional, "Any": Any, "Union": Union, "Callable": Callable,
        "Sequence": Sequence, "Iterable": Iterable, "Mapping": Mapping,
        "deque": deque, "defaultdict": defaultdict, "Counter": Counter, "OrderedDict": OrderedDict,
        "heapq": heapq, "bisect": bisect, "itertools": itertools,
        "functools": functools, "lru_cache": functools.lru_cache,
        "math": math, "re": re, "ListNode": ListNode, "TreeNode": TreeNode,
    }

def __pv_resolve_entry(ns, source_code):
    if "solve" in ns and callable(ns["solve"]):
        return ns["solve"]
    tree = ast.parse(source_code)
    for node in tree.body:
        if isinstance(node, ast.ClassDef):
            cls = ns.get(node.name)
            if isinstance(cls, type):
                for m in node.body:
                    if isinstance(m, ast.FunctionDef) and m.name != "__init__":
                        inst = cls()
                        fn = getattr(inst, m.name, None)
                        if callable(fn):
                            return fn
    for node in tree.body:
        if isinstance(node, ast.FunctionDef):
            fn = ns.get(node.name)
            if callable(fn):
                return fn
    return None
`;

function truncateOutput(str: string): string {
  if (str.length <= MAX_OUTPUT_CHARS) return str;
  return `${str.slice(0, MAX_OUTPUT_CHARS)}\n... [Output truncated at ${MAX_OUTPUT_CHARS} chars]`;
}

function getBrowserHeapBytes(): number | null {
  const perf = performance as unknown as { memory?: { usedJSHeapSize?: number } };
  return typeof perf?.memory?.usedJSHeapSize === 'number'
    ? perf.memory.usedJSHeapSize
    : null;
}

self.onmessage = async (event: MessageEvent) => {
  const msg = event.data;
  const { id, action } = msg;

  try {
    if (action === 'analyze-static') {
      const { code, language } = msg;
      if (language === 'cpp' || language === 'java') {
        const res = analyzeCppJavaStatic(code, language);
        self.postMessage({ id, ok: true, result: res });
        return;
      }
      if (language !== 'python') {
        self.postMessage({
          id,
          ok: true,
          result: {
            loops: (code.match(/\b(for|while)\b/g) ?? []).length,
            maxLoopDepth: 1,
            recursionDetected: false,
            recursionBranching: 0,
            conditionals: (code.match(/\b(if|else)\b/g) ?? []).length,
            functionCalls: 0,
            collectionOps: 0,
            sortingOps: 0,
            auxDataStructures: [],
            estimatedTimeComplexity: 'Unable to determine reliably',
            estimatedSpaceComplexity: 'O(1)',
            bestCaseHint: 'N/A',
            averageCaseHint: 'N/A',
            worstCaseHint: 'N/A',
            confidence: 'Low',
            limitations: [`Full AST static analysis is currently implemented for Python; basic lexical scan used for ${language}.`],
            lineInsights: [],
            optimizationSuggestions: ['Switch to Python for full AST line-by-line inspection.'],
          },
        });
        return;
      }

      const { py } = await ensurePyodide();
      self.postMessage({ id, type: 'pyodide-ready' });
      await py.runPythonAsync(PYTHON_AST_ANALYZER);
      py.globals.set('__pv_src', code);
      const jsonStr = (await py.runPythonAsync('__pv_analyze_ast(__pv_src)')) as string;
      self.postMessage({ id, ok: true, result: JSON.parse(jsonStr) });
      return;
    }

    if (action === 'run-custom') {
      const { code, language, inputArg, targetArg, stdinText, instrumentOps } = msg;

      if (language === 'cpp' || language === 'java') {
        const args = targetArg !== null && targetArg !== undefined ? [inputArg, targetArg] : [inputArg];
        const res = executeCppJava({ code, lang: language, args, recordTrace: false });
        self.postMessage({
          id,
          ok: true,
          result: {
            stdout: truncateOutput(res.stdout),
            stderr: '',
            returnValue: res.finalReturn,
            initTimeMs: 0,
            compileTimeMs: 0.2,
            execTimeMs: res.execTimeMs,
            opsCount: res.totalOps,
            peakPythonBytes: null,
            browserHeapBytes: getBrowserHeapBytes(),
            error: res.error ? `${res.error.type} (Line ${res.error.line}): ${res.error.message}` : null,
          },
        });
        return;
      }

      if (language === 'javascript') {
        const tCompile0 = performance.now();
        const runner = new Function(
          'inputArg',
          'targetArg',
          `"use strict";\n${code}\nif (typeof solve === 'function') return solve(inputArg, targetArg);\nreturn undefined;`
        );
        const compileTimeMs = Number((performance.now() - tCompile0).toFixed(3));
        const tExec0 = performance.now();
        const ret = runner(inputArg, targetArg);
        const execTimeMs = Number((performance.now() - tExec0).toFixed(3));
        self.postMessage({
          id,
          ok: true,
          result: {
            stdout: '',
            stderr: '',
            returnValue: ret === undefined ? 'undefined' : JSON.stringify(ret),
            initTimeMs: 0,
            compileTimeMs,
            execTimeMs,
            opsCount: null,
            peakPythonBytes: null,
            browserHeapBytes: getBrowserHeapBytes(),
            error: null,
          },
        });
        return;
      }

      const { py, initMs } = await ensurePyodide();
      self.postMessage({ id, type: 'pyodide-ready' });
      await py.runPythonAsync(PYTHON_AST_ANALYZER);

      const tCompile0 = performance.now();
      py.globals.set('__pv_raw_code', code);
      py.globals.set('__pv_input_json', JSON.stringify(inputArg));
      py.globals.set('__pv_target_json', JSON.stringify(targetArg ?? null));
      py.globals.set('__pv_stdin_text', stdinText ?? '');
      py.globals.set('__pv_use_ops', Boolean(instrumentOps));

      const execScript = `
import io, sys, json, time, tracemalloc

__pv_ops__ = 0
__pv_src_exec = __pv_instrument_source(__pv_raw_code) if __pv_use_ops else __pv_raw_code
__pv_compiled = compile(__pv_src_exec, "<user_code>", "exec")
__pv_compile_done = time.perf_counter()

__pv_in = json.loads(__pv_input_json)
__pv_tgt = json.loads(__pv_target_json)
__pv_ns = __pv_make_ns()
__pv_ns["__pv_ops__"] = 0

__pv_old_stdout, __pv_old_stderr, __pv_old_stdin = sys.stdout, sys.stderr, sys.stdin
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
sys.stdin = io.StringIO(__pv_stdin_text)

tracemalloc.start()
__pv_t0 = time.perf_counter()
__pv_ret = None
__pv_err = None
try:
    exec(__pv_compiled, __pv_ns)
    __pv_fn = __pv_resolve_entry(__pv_ns, __pv_raw_code)
    if callable(__pv_fn):
        try:
            __pv_ret = __pv_fn(__pv_in, __pv_tgt)
        except TypeError:
            __pv_ret = __pv_fn(__pv_in)
except Exception as e:
    import traceback
    __pv_err = traceback.format_exc()
__pv_t1 = time.perf_counter()
__pv_cur_mem, __pv_peak_mem = tracemalloc.get_traced_memory()
tracemalloc.stop()

__pv_out = sys.stdout.getvalue()
__pv_serr = sys.stderr.getvalue()
sys.stdout, sys.stderr, sys.stdin = __pv_old_stdout, __pv_old_stderr, __pv_old_stdin

json.dumps({
    "stdout": __pv_out,
    "stderr": __pv_serr,
    "returnValue": repr(__pv_ret) if __pv_ret is not None else "None",
    "execTimeMs": round((__pv_t1 - __pv_t0) * 1000, 4),
    "opsCount": __pv_ns.get("__pv_ops__", 0) if __pv_use_ops else None,
    "peakPythonBytes": int(__pv_peak_mem),
    "error": __pv_err,
})
`;
      const compileTimeMs = Number((performance.now() - tCompile0).toFixed(3));
      const resJson = (await py.runPythonAsync(execScript)) as string;
      const parsed = JSON.parse(resJson);

      self.postMessage({
        id,
        ok: true,
        result: {
          stdout: truncateOutput(parsed.stdout ?? ''),
          stderr: truncateOutput(parsed.stderr ?? ''),
          returnValue: parsed.returnValue ?? 'None',
          initTimeMs: initMs,
          compileTimeMs,
          execTimeMs: parsed.execTimeMs,
          opsCount: parsed.opsCount,
          peakPythonBytes: parsed.peakPythonBytes,
          browserHeapBytes: getBrowserHeapBytes(),
          error: parsed.error,
        },
      });
      return;
    }

    if (action === 'run-benchmark') {
      const { code, language, sizes, repetitions, seed, pattern, customGeneratorCode, instrumentOps } =
        msg;

      if (language === 'cpp' || language === 'java') {
        const points = [];
        for (const n of sizes as number[]) {
          const times: number[] = [];
          const opsArr: number[] = [];
          let lastOut = '';
          for (let r = 0; r < repetitions; r++) {
            const arr = Array.from({ length: n }, (_, idx) =>
              pattern === 'sorted' || pattern === 'best-case'
                ? idx + 1
                : pattern === 'reverse' || pattern === 'worst-case'
                  ? n - idx
                  : ((idx * 1103515245 + seed + r) % 10000)
            );
            const res = executeCppJava({
              code,
              lang: language,
              args: [arr, arr[arr.length - 1]],
              recordTrace: false,
            });
            times.push(res.execTimeMs);
            opsArr.push(res.totalOps);
            if (r === 0) lastOut = res.finalReturn.slice(0, 60);
          }
          times.sort((a, b) => a - b);
          const point = {
            n,
            medianTimeMs: Number(times[Math.floor(times.length / 2)].toFixed(4)),
            minTimeMs: Number(times[0].toFixed(4)),
            maxTimeMs: Number(times[times.length - 1].toFixed(4)),
            totalTimeMs: Number(times.reduce((a, b) => a + b, 0).toFixed(4)),
            avgOps: Number((opsArr.reduce((a, b) => a + b, 0) / opsArr.length).toFixed(2)),
            peakPythonBytes: null,
            browserHeapBytes: getBrowserHeapBytes(),
            repetitions,
            outputPreview: lastOut,
          };
          points.push(point);
          self.postMessage({ id, type: 'progress', point });
        }
        self.postMessage({ id, ok: true, result: { points } });
        return;
      }

      if (language === 'javascript') {
        const runner = new Function(
          'inputArg',
          'targetArg',
          `"use strict";\n${code}\nif (typeof solve === 'function') return solve(inputArg, targetArg);\nreturn undefined;`
        );
        const points = [];
        for (const n of sizes as number[]) {
          const times: number[] = [];
          let lastOut = '';
          for (let r = 0; r < repetitions; r++) {
            const arr = Array.from({ length: n }, (_, idx) =>
              pattern === 'sorted' || pattern === 'best-case'
                ? idx + 1
                : pattern === 'reverse' || pattern === 'worst-case'
                  ? n - idx
                  : ((idx * 1103515245 + seed + r) % 10000)
            );
            const t0 = performance.now();
            const ret = runner(arr, arr[arr.length - 1]);
            times.push(performance.now() - t0);
            if (r === 0) lastOut = String(ret).slice(0, 60);
          }
          times.sort((a, b) => a - b);
          const point = {
            n,
            medianTimeMs: Number(times[Math.floor(times.length / 2)].toFixed(4)),
            minTimeMs: Number(times[0].toFixed(4)),
            maxTimeMs: Number(times[times.length - 1].toFixed(4)),
            totalTimeMs: Number(times.reduce((a, b) => a + b, 0).toFixed(4)),
            avgOps: null,
            peakPythonBytes: null,
            browserHeapBytes: getBrowserHeapBytes(),
            repetitions,
            outputPreview: lastOut,
          };
          points.push(point);
          self.postMessage({ id, type: 'progress', point });
        }
        self.postMessage({ id, ok: true, result: { points } });
        return;
      }

      const { py } = await ensurePyodide();
      self.postMessage({ id, type: 'pyodide-ready' });
      await py.runPythonAsync(PYTHON_AST_ANALYZER);

      py.globals.set('__pv_raw_code', code);
      py.globals.set('__pv_use_ops', Boolean(instrumentOps));
      py.globals.set('__pv_gen_code', customGeneratorCode ?? '');
      py.globals.set('__pv_pattern', pattern ?? 'random');
      py.globals.set('__pv_seed', Number(seed ?? 42));

      await py.runPythonAsync(`
import time, random, json, tracemalloc, inspect
__pv_ops__ = 0
__pv_src_exec = __pv_instrument_source(__pv_raw_code) if __pv_use_ops else __pv_raw_code
__pv_compiled = compile(__pv_src_exec, "<benchmark>", "exec")
__pv_ns = __pv_make_ns()
__pv_ns["__pv_ops__"] = 0
exec(__pv_compiled, __pv_ns)
__pv_solve_fn = __pv_resolve_entry(__pv_ns, __pv_raw_code)
if not callable(__pv_solve_fn):
    raise ValueError("Define a function or class Solution method to run Performance Analysis.")

__pv_expects_str_list = False
__pv_expects_str = False
try:
    __sig = inspect.signature(__pv_solve_fn)
    __params = list(__sig.parameters.values())
    if __params:
        __ann = str(__params[0].annotation)
        if "List[str]" in __ann or "list[str]" in __ann:
            __pv_expects_str_list = True
        elif __ann == "<class 'str'>" or __ann == "str":
            __pv_expects_str = True
except Exception:
    pass

__pv_gen_fn = None
if __pv_pattern == "custom-generator" and __pv_gen_code.strip():
    __pv_gen_ns = {}
    exec(__pv_gen_code, __pv_gen_ns)
    __pv_gen_fn = __pv_gen_ns.get("generate")

def __pv_make_input(n, rep):
    rng = random.Random(__pv_seed + rep)
    if __pv_gen_fn is not None:
        return __pv_gen_fn(n, __pv_seed + rep)
    if __pv_expects_str_list:
        return [f"pre_{rng.randint(1, max(5, n))}" for _ in range(n)]
    if __pv_expects_str:
        return "".join(chr(97 + (i % 26)) for i in range(n))
    if __pv_pattern in ("sorted", "best-case"):
        return list(range(1, n + 1))
    if __pv_pattern in ("reverse", "worst-case"):
        return list(range(n, 0, -1))
    return [rng.randint(1, max(10, n * 2)) for _ in range(n)]
`);

      const points = [];
      for (const n of sizes as number[]) {
        py.globals.set('__pv_n', n);
        py.globals.set('__pv_reps', repetitions);
        const pointJson = (await py.runPythonAsync(`
__pv_times = []
__pv_ops_list = []
__pv_peak_max = 0
__pv_out_preview = ""

for __r in range(__pv_reps):
    __inp = __pv_make_input(__pv_n, __r)
    __tgt = __inp[-1] if isinstance(__inp, list) and len(__inp) > 0 else None
    __pv_ns["__pv_ops__"] = 0
    __use_mem = (__r == 0 and __pv_n <= 2000)
    if __use_mem:
        tracemalloc.start()
    __t0 = time.perf_counter()
    try:
        __res = __pv_solve_fn(__inp, __tgt)
    except TypeError:
        __res = __pv_solve_fn(__inp)
    __t1 = time.perf_counter()
    if __use_mem:
        _, __pk = tracemalloc.get_traced_memory()
        tracemalloc.stop()
        if __pk > __pv_peak_max:
            __pv_peak_max = __pk
    __pv_times.append((__t1 - __t0) * 1000.0)
    if __pv_use_ops:
        __pv_ops_list.append(__pv_ns.get("__pv_ops__", 0))
    if __r == 0:
        __pv_out_preview = repr(__res)[:60]

__pv_times.sort()
json.dumps({
    "n": __pv_n,
    "medianTimeMs": round(__pv_times[len(__pv_times) // 2], 4),
    "minTimeMs": round(__pv_times[0], 4),
    "maxTimeMs": round(__pv_times[-1], 4),
    "totalTimeMs": round(sum(__pv_times), 4),
    "avgOps": round(sum(__pv_ops_list) / len(__pv_ops_list), 2) if __pv_ops_list else None,
    "peakPythonBytes": int(__pv_peak_max),
    "repetitions": __pv_reps,
    "outputPreview": __pv_out_preview,
})
`)) as string;

        const pt = {
          ...JSON.parse(pointJson),
          browserHeapBytes: getBrowserHeapBytes(),
        };
        points.push(pt);
        self.postMessage({ id, type: 'progress', point: pt });
      }

      self.postMessage({ id, ok: true, result: { points } });
      return;
    }
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};

