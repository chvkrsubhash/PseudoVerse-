/// <reference lib="webworker" />
/* eslint-disable no-restricted-globals */

import { analyzeCppJavaStatic, executeCppJava } from '../complexityLab/cppJavaEngine';

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.mjs';
const MAX_STDOUT_CHARS = 32768;

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, val: unknown) => void;
  };
}

let pyodide: PyodideInstance | null = null;

async function ensurePyodide(): Promise<PyodideInstance> {
  if (pyodide) return pyodide;
  const mod = await import(/* @vite-ignore */ PYODIDE_CDN);
  pyodide = (await mod.loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  })) as PyodideInstance;
  return pyodide;
}

const PYTHON_DEBUGGER_ENGINE = `
import ast, json, sys, io, time, traceback
from collections import deque

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    def __repr__(self):
        return f"ListNode({self.val})"

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
    def __repr__(self):
        return f"TreeNode({self.val})"

def __pv_build_linked_list(vals):
    if not vals:
        return None
    dummy = ListNode(0)
    curr = dummy
    for v in vals:
        curr.next = ListNode(v)
        curr = curr.next
    return dummy.next

def __pv_build_tree(vals):
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    q = deque([root])
    i = 1
    while q and i < len(vals):
        node = q.popleft()
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i])
            q.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i])
            q.append(node.right)
        i += 1
    return root

def __pv_parse_ast_and_cfg(source_code):
    try:
        tree = ast.parse(source_code)
    except SyntaxError as e:
        return json.dumps({
            "valid": False,
            "error": f"SyntaxError on line {e.lineno}: {e.msg}",
            "functions": [],
            "classes": [],
            "variables": [],
            "loops": 0,
            "conditionals": 0,
            "dataStructures": [],
            "flowchart": {"nodes": [], "edges": []},
        })

    functions = []
    classes = []
    variables = set()
    loops = 0
    conditionals = 0
    ds = set()

    for node in tree.body:
        if isinstance(node, ast.FunctionDef):
            functions.append(node.name)
        elif isinstance(node, ast.ClassDef):
            methods = [m.name for m in node.body if isinstance(m, ast.FunctionDef)]
            classes.append({"name": node.name, "methods": methods})

    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for t in node.targets:
                if isinstance(t, ast.Name):
                    variables.add(t.id)
        elif isinstance(node, (ast.For, ast.While)):
            loops += 1
        elif isinstance(node, ast.If):
            conditionals += 1
        elif isinstance(node, (ast.List, ast.ListComp)):
            ds.add("list")
        elif isinstance(node, (ast.Dict, ast.DictComp)):
            ds.add("dict")
        elif isinstance(node, (ast.Set, ast.SetComp)):
            ds.add("set")
        elif isinstance(node, ast.Name) and node.id in ("ListNode", "TreeNode", "deque"):
            ds.add(node.id)

    # Build Control-Flow Flowchart
    nodes = [{"id": "n_start", "line": 1, "kind": "start", "label": "Start"}]
    edges = []
    counter = [0]

    def new_id():
        counter[0] += 1
        return f"n_{counter[0]}"

    def add_stmt_list(stmts, prev_ids):
        cur_prev = list(prev_ids)
        for st in stmts:
            if len(nodes) > 45:
                break
            nid = new_id()
            if isinstance(st, (ast.For, ast.While)):
                lbl = f"For {ast.unparse(st.target)}" if isinstance(st, ast.For) else f"While {ast.unparse(st.test)}"
                nodes.append({"id": nid, "line": st.lineno, "kind": "loop", "label": lbl[:36]})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                body_ends = add_stmt_list(st.body, [nid])
                for be in body_ends:
                    edges.append({"from": be, "to": nid, "label": "loop"})
                cur_prev = [nid]
            elif isinstance(st, ast.If):
                lbl = f"If {ast.unparse(st.test)}?"
                nodes.append({"id": nid, "line": st.lineno, "kind": "condition", "label": lbl[:36]})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                t_ends = add_stmt_list(st.body, [nid])
                f_ends = add_stmt_list(st.orelse, [nid]) if st.orelse else [nid]
                cur_prev = t_ends + f_ends
            elif isinstance(st, ast.Return):
                lbl = f"Return {ast.unparse(st.value)}" if st.value else "Return"
                nodes.append({"id": nid, "line": st.lineno, "kind": "return", "label": lbl[:36]})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                cur_prev = []
            elif isinstance(st, ast.Break):
                nodes.append({"id": nid, "line": st.lineno, "kind": "break", "label": "Break"})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                cur_prev = []
            elif isinstance(st, ast.Continue):
                nodes.append({"id": nid, "line": st.lineno, "kind": "continue", "label": "Continue"})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                cur_prev = []
            elif isinstance(st, ast.Try):
                nodes.append({"id": nid, "line": st.lineno, "kind": "except", "label": "Try / Except"})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                cur_prev = add_stmt_list(st.body, [nid])
            elif isinstance(st, (ast.FunctionDef, ast.ClassDef)):
                # Expand first function/method body into flowchart
                sub_stmts = st.body
                if isinstance(st, ast.ClassDef):
                    for m in st.body:
                        if isinstance(m, ast.FunctionDef):
                            sub_stmts = m.body
                            break
                cur_prev = add_stmt_list(sub_stmts, cur_prev)
            else:
                txt = ast.unparse(st)[:36]
                kind = "io" if ("print(" in txt or "input(" in txt) else ("call" if "(" in txt else "assign")
                nodes.append({"id": nid, "line": st.lineno, "kind": kind, "label": txt})
                for p in cur_prev:
                    edges.append({"from": p, "to": nid})
                cur_prev = [nid]
        return cur_prev

    tail_ids = add_stmt_list(tree.body, ["n_start"])
    nodes.append({"id": "n_end", "line": max(1, len(source_code.splitlines())), "kind": "end", "label": "End"})
    for p in tail_ids:
        edges.append({"from": p, "to": "n_end"})

    return json.dumps({
        "valid": True,
        "functions": functions,
        "classes": classes,
        "variables": sorted(list(variables)),
        "loops": loops,
        "conditionals": conditionals,
        "dataStructures": sorted(list(ds)),
        "flowchart": {"nodes": nodes, "edges": edges},
    })

def __pv_run_traced(source_code, entry_point, params_json, stdin_text, watches_json, max_steps=1200):
    params = json.loads(params_json)
    watches = json.loads(watches_json)

    from typing import Any, Callable, Dict, Iterable, List, Mapping, Optional, Sequence, Set, Tuple, Union
    from collections import Counter, OrderedDict, defaultdict, deque
    import bisect, functools, heapq, itertools, math, re

    ns = {
        "__name__": "__main__",
        "ListNode": ListNode,
        "TreeNode": TreeNode,
        "List": List,
        "Dict": Dict,
        "Set": Set,
        "Tuple": Tuple,
        "Optional": Optional,
        "Any": Any,
        "Union": Union,
        "Callable": Callable,
        "Sequence": Sequence,
        "Iterable": Iterable,
        "Mapping": Mapping,
        "deque": deque,
        "defaultdict": defaultdict,
        "Counter": Counter,
        "OrderedDict": OrderedDict,
        "heapq": heapq,
        "bisect": bisect,
        "itertools": itertools,
        "functools": functools,
        "lru_cache": functools.lru_cache,
        "math": math,
        "re": re,
    }

    compiled = compile(source_code, "<user_code>", "exec")

    # Build Python arguments from typed inputs
    call_args = []
    for p in params:
        ptype = p["type"]
        raw = p["value"]
        if ptype == "int":
            call_args.append(int(raw))
        elif ptype == "float":
            call_args.append(float(raw))
        elif ptype == "string":
            call_args.append(str(raw))
        elif ptype == "linked-list":
            vals = json.loads(raw) if raw.strip().startswith("[") else [int(x.strip()) for x in raw.split(",") if x.strip()]
            call_args.append(__pv_build_linked_list(vals))
        elif ptype == "tree":
            vals = json.loads(raw)
            call_args.append(__pv_build_tree(vals))
        elif ptype == "set":
            vals = json.loads(raw) if raw.strip().startswith("[") else [x.strip() for x in raw.split(",") if x.strip()]
            call_args.append(set(vals))
        else:
            try:
                call_args.append(json.loads(raw))
            except Exception:
                call_args.append(ast.literal_eval(raw))

    snapshots = []
    truncated = [False]
    total_ops = [0]
    func_calls = [0]
    max_depth = [0]
    recorded_error = [None]

    def serialize_val(val, objects_map, depth=0, seen=None):
        if seen is None:
            seen = set()
        if val is None or isinstance(val, (bool, int, float, str)):
            if isinstance(val, str) and len(val) > 120:
                val = val[:120] + "..."
            return {"kind": "primitive", "value": val}

        oid = str(id(val))
        if oid in seen or depth > 5:
            return {"kind": "ref", "refId": oid, "typeName": type(val).__name__}

        seen = seen | {oid}
        if oid not in objects_map:
            if isinstance(val, (list, tuple)):
                items = [serialize_val(x, objects_map, depth + 1, seen) for x in list(val)[:40]]
                objects_map[oid] = {
                    "id": oid,
                    "type": type(val).__name__,
                    "repr": repr(val)[:80],
                    "kind": "list",
                    "items": items,
                }
            elif isinstance(val, deque):
                items = [serialize_val(x, objects_map, depth + 1, seen) for x in list(val)[:40]]
                objects_map[oid] = {
                    "id": oid,
                    "type": "deque",
                    "repr": repr(val)[:80],
                    "kind": "list",
                    "items": items,
                }
            elif isinstance(val, dict):
                entries = [[str(k), serialize_val(v, objects_map, depth + 1, seen)] for k, v in list(val.items())[:30]]
                objects_map[oid] = {
                    "id": oid,
                    "type": "dict",
                    "repr": repr(val)[:80],
                    "kind": "dict",
                    "entries": entries,
                }
            elif isinstance(val, set):
                items = [serialize_val(x, objects_map, depth + 1, seen) for x in list(val)[:30]]
                objects_map[oid] = {
                    "id": oid,
                    "type": "set",
                    "repr": repr(val)[:80],
                    "kind": "set",
                    "items": items,
                }
            elif hasattr(val, "next") and hasattr(val, "val"):
                nxt_id = str(id(val.next)) if val.next is not None else None
                if val.next is not None and depth < 5:
                    serialize_val(val.next, objects_map, depth + 1, seen)
                objects_map[oid] = {
                    "id": oid,
                    "type": type(val).__name__,
                    "repr": repr(val)[:60],
                    "kind": "linked-node",
                    "val": serialize_val(val.val, objects_map, depth + 1, seen),
                    "nextId": nxt_id,
                }
            elif hasattr(val, "left") and hasattr(val, "right"):
                l_id = str(id(val.left)) if val.left is not None else None
                r_id = str(id(val.right)) if val.right is not None else None
                if val.left is not None and depth < 5:
                    serialize_val(val.left, objects_map, depth + 1, seen)
                if val.right is not None and depth < 5:
                    serialize_val(val.right, objects_map, depth + 1, seen)
                v_attr = getattr(val, "val", getattr(val, "data", None))
                objects_map[oid] = {
                    "id": oid,
                    "type": type(val).__name__,
                    "repr": repr(val)[:60],
                    "kind": "tree-node",
                    "val": serialize_val(v_attr, objects_map, depth + 1, seen),
                    "leftId": l_id,
                    "rightId": r_id,
                }
            elif hasattr(val, "__dict__"):
                attrs = {}
                for ak, av in list(vars(val).items())[:12]:
                    if not ak.startswith("__"):
                        attrs[ak] = serialize_val(av, objects_map, depth + 1, seen)
                objects_map[oid] = {
                    "id": oid,
                    "type": type(val).__name__,
                    "repr": repr(val)[:80],
                    "kind": "object",
                    "attrs": attrs,
                }
            else:
                return {"kind": "primitive", "value": repr(val)[:80]}

        return {"kind": "ref", "refId": oid, "typeName": type(val).__name__}

    old_stdout, old_stdin = sys.stdout, sys.stdin
    buf_out = io.StringIO()
    sys.stdout = buf_out
    sys.stdin = io.StringIO(stdin_text or "")

    def build_stack(frame, objects_map, include_module=False):
        frames = []
        f = frame
        while f is not None and len(frames) < 20:
            if f.f_code.co_filename == "<user_code>" and (include_module or f.f_code.co_name != "<module>"):
                args_ser = {}
                for k, v in list(f.f_locals.items())[:8]:
                    if k != "self" and not k.startswith("__") and not callable(v):
                        args_ser[k] = serialize_val(v, objects_map)
                frames.append({
                    "funcName": f.f_code.co_name,
                    "line": f.f_lineno,
                    "args": args_ser,
                })
            f = f.f_back
        frames.reverse()
        return frames

    trace_module = [False]

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<user_code>":
            return tracer
        if not trace_module[0] and frame.f_code.co_name == "<module>":
            return tracer
        if len(snapshots) >= max_steps:
            truncated[0] = True
            return None

        if event == "call":
            func_calls[0] += 1
        if event in ("line", "call", "return", "exception"):
            total_ops[0] += 1
            objects_map = {}
            locals_ser = {}
            for k, v in list(frame.f_locals.items())[:25]:
                if k == "self" or k.startswith("__") or callable(v):
                    continue
                locals_ser[k] = serialize_val(v, objects_map)

            stack = build_stack(frame, objects_map, trace_module[0])
            if len(stack) > max_depth[0]:
                max_depth[0] = len(stack)

            watch_res = {}
            for w in watches:
                w = w.strip()
                if not w:
                    continue
                try:
                    watch_res[w] = repr(eval(w, frame.f_globals, frame.f_locals))[:80]
                except Exception as we:
                    watch_res[w] = f"<{type(we).__name__}>"

            err_obj = None
            ret_str = None
            if event == "return":
                ret_str = repr(arg)[:120]
            elif event == "exception" and arg is not None:
                exc_type, exc_val, _ = arg
                err_obj = {
                    "type": exc_type.__name__ if exc_type else "Error",
                    "message": str(exc_val),
                    "line": frame.f_lineno,
                }
                recorded_error[0] = err_obj

            snapshots.append({
                "stepIndex": len(snapshots),
                "event": event,
                "line": frame.f_lineno,
                "funcName": frame.f_code.co_name,
                "locals": locals_ser,
                "objects": objects_map,
                "callStack": stack,
                "stdout": buf_out.getvalue()[-2000:],
                "watchResults": watch_res,
                "returnValue": ret_str,
                "error": err_obj,
            })
        return tracer

    t0 = time.perf_counter()
    final_ret = None
    try:
        # Check AST for user-defined functions/classes first
        import inspect
        parsed_ast = ast.parse(source_code)
        user_funcs = [n.name for n in parsed_ast.body if isinstance(n, ast.FunctionDef)]
        user_classes = [
            (n.name, [m.name for m in n.body if isinstance(m, ast.FunctionDef) and m.name != "__init__"])
            for n in parsed_ast.body if isinstance(n, ast.ClassDef)
        ]

        has_callable_entry = bool(user_funcs or any(ms for _, ms in user_classes))
        if entry_point == "<module>" or not has_callable_entry:
            # Top-level script mode: inject input params as globals and trace <module> directly
            for p, val in zip(params, call_args):
                ns[p["name"]] = val
            trace_module[0] = True
            sys.settrace(tracer)
            exec(compiled, ns)
        else:
            exec(compiled, ns)
            target_fn = None
            if entry_point and "." in entry_point:
                cls_name, meth_name = entry_point.split(".", 1)
                if cls_name in ns and isinstance(ns[cls_name], type):
                    inst = ns[cls_name]()
                    target_fn = getattr(inst, meth_name, None)
            elif entry_point and entry_point in ns and callable(ns[entry_point]):
                target_fn = ns[entry_point]

            # Auto-fallback if user renamed function without changing dropdown
            if target_fn is None and user_funcs:
                target_fn = ns.get(user_funcs[0])
            if target_fn is None:
                for cls_name, meths in user_classes:
                    if meths and cls_name in ns and isinstance(ns[cls_name], type):
                        inst = ns[cls_name]()
                        target_fn = getattr(inst, meths[0], None)
                        if target_fn is not None:
                            break

            if callable(target_fn):
                sig = inspect.signature(target_fn)
                pos_params = [
                    sp for sp in sig.parameters.values()
                    if sp.kind in (inspect.Parameter.POSITIONAL_ONLY, inspect.Parameter.POSITIONAL_OR_KEYWORD)
                ]
                has_varargs = any(sp.kind == inspect.Parameter.VAR_POSITIONAL for sp in sig.parameters.values())
                args_to_pass = call_args if has_varargs else call_args[:len(pos_params)]
                sys.settrace(tracer)
                final_ret = target_fn(*args_to_pass)
    except Exception as e:
        if recorded_error[0] is None:
            tb = traceback.extract_tb(e.__traceback__)
            err_line = tb[-1].lineno if tb else 1
            recorded_error[0] = {
                "type": type(e).__name__,
                "message": str(e),
                "line": err_line,
            }
    finally:
        sys.settrace(None)
        out_str = buf_out.getvalue()
        sys.stdout, sys.stdin = old_stdout, old_stdin

    exec_ms = round((time.perf_counter() - t0) * 1000, 3)

    return json.dumps({
        "snapshots": snapshots,
        "truncated": truncated[0],
        "execTimeMs": exec_ms,
        "totalOps": total_ops[0],
        "functionCalls": func_calls[0],
        "maxRecursionDepth": max_depth[0],
        "finalReturn": repr(final_ret)[:200] if final_ret is not None else "None",
        "stdout": out_str[:32768],
        "error": recorded_error[0],
    })
`;

self.onmessage = async (event: MessageEvent) => {
  const { id, action } = event.data;
  try {
    const lang = event.data.language ?? 'python';

    if (lang === 'cpp' || lang === 'java') {
      if (action === 'parse-ast') {
        const res = analyzeCppJavaStatic(event.data.code, lang);
        self.postMessage({
          id,
          ok: true,
          result: {
            valid: true,
            functions: res.functions,
            classes: [],
            variables: [],
            loops: res.loops,
            conditionals: res.conditionals,
            dataStructures: res.auxDataStructures,
            flowchart: res.flowchart,
          },
        });
        return;
      }

      if (action === 'trace-execute') {
        const { code, entryPoint, params, maxSteps } = event.data;
        const args = (params ?? []).map((p: { type: string; value: string }) => {
          if (p.type === 'int') return parseInt(p.value, 10);
          if (p.type === 'float') return parseFloat(p.value);
          if (p.type === 'string') return String(p.value);
          try {
            return JSON.parse(p.value);
          } catch {
            return p.value;
          }
        });
        const res = executeCppJava({
          code,
          lang,
          args,
          entryPoint,
          recordTrace: true,
          maxSteps: maxSteps ?? 1200,
        });
        self.postMessage({ id, ok: true, result: res });
        return;
      }
    }

    const py = await ensurePyodide();
    await py.runPythonAsync(PYTHON_DEBUGGER_ENGINE);

    if (action === 'parse-ast') {
      py.globals.set('__pv_src', event.data.code);
      const res = (await py.runPythonAsync('__pv_parse_ast_and_cfg(__pv_src)')) as string;
      self.postMessage({ id, ok: true, result: JSON.parse(res) });
      return;
    }

    if (action === 'trace-execute') {
      const { code, entryPoint, params, stdinText, watches, maxSteps } = event.data;
      py.globals.set('__pv_src', code);
      py.globals.set('__pv_entry', entryPoint ?? '');
      py.globals.set('__pv_params_json', JSON.stringify(params ?? []));
      py.globals.set('__pv_stdin', stdinText ?? '');
      py.globals.set('__pv_watches_json', JSON.stringify(watches ?? []));
      py.globals.set('__pv_max_steps', maxSteps ?? 1200);

      const res = (await py.runPythonAsync(
        '__pv_run_traced(__pv_src, __pv_entry, __pv_params_json, __pv_stdin, __pv_watches_json, __pv_max_steps)'
      )) as string;
      const parsed = JSON.parse(res);
      if (parsed.stdout && parsed.stdout.length > MAX_STDOUT_CHARS) {
        parsed.stdout = parsed.stdout.slice(0, MAX_STDOUT_CHARS);
      }
      self.postMessage({ id, ok: true, result: parsed });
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

