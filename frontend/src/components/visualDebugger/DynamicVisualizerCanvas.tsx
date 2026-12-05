import React from 'react';
import type {
  InputParam,
  SerializedObject,
  SerializedValue,
  StaticAstPreview,
  TraceSnapshot,
  VisualizationMode,
} from '../../visualDebugger/types';
import { FlowchartSvg } from './FlowchartSvg';

interface DynamicVisualizerCanvasProps {
  mode: VisualizationMode;
  snapshot: TraceSnapshot | null;
  params: InputParam[];
  astPreview: StaticAstPreview | null;
}

function formatVal(v: SerializedValue | undefined, objects: Record<string, SerializedObject>): string {
  if (!v) return 'None';
  if (v.kind === 'primitive') return String(v.value);
  if (v.refId && objects[v.refId]) return objects[v.refId].repr;
  return v.typeName ?? 'obj';
}

const NON_INDEX_VAR_NAMES = new Set([
  'target',
  'k',
  'n',
  'm',
  'x',
  'y',
  'val',
  'num',
  'ans',
  'res',
  'best',
  'sum',
  'total',
  'curr',
  'win_sum',
  'count',
  'cnt',
  'diff',
  'need',
  'temp',
  'max_val',
  'min_val',
]);

function isLikelyIndexVar(varName: string, val: SerializedValue, arrayLen: number): boolean {
  if (NON_INDEX_VAR_NAMES.has(varName.toLowerCase())) return false;
  return (
    val.kind === 'primitive' &&
    typeof val.value === 'number' &&
    Number.isInteger(val.value) &&
    val.value >= 0 &&
    val.value < arrayLen
  );
}

function detectAutoMode(
  snapshot: TraceSnapshot | null,
  params: InputParam[]
): Exclude<VisualizationMode, 'auto'> {
  if (!snapshot) {
    const first = params[0];
    if (!first) return 'object-refs';
    if (first.type === 'linked-list') return 'linked-list';
    if (first.type === 'tree') return 'tree';
    if (first.type === 'graph') return 'graph';
    if (first.type === 'matrix') return 'matrix';
    if (first.type === 'dict' || first.type === 'set') return 'hash-map';
    if (first.type === 'string') return 'string';
    if (first.type === 'array') return 'array';
    return 'object-refs';
  }

  const objs = Object.values(snapshot.objects);
  if (objs.some((o) => o.kind === 'linked-node')) return 'linked-list';
  if (objs.some((o) => o.kind === 'tree-node')) return 'tree';

  const dictObj = objs.find((o) => o.kind === 'dict');
  if (dictObj && dictObj.entries?.some(([, v]) => v.kind === 'ref')) return 'graph';

  const listObj = objs.find((o) => o.kind === 'list');
  if (listObj) {
    const hasNested = listObj.items?.some(
      (it) => it.kind === 'ref' && it.refId && snapshot.objects[it.refId]?.kind === 'list'
    );
    if (hasNested) return 'matrix';

    const len = listObj.items?.length ?? 0;
    const intLocals = Object.entries(snapshot.locals).filter(([name, v]) =>
      isLikelyIndexVar(name, v, len)
    );
    if (intLocals.length >= 2) return 'two-pointers';
    if (listObj.type === 'deque') return 'queue';
    return 'array';
  }

  if (objs.some((o) => o.kind === 'dict' || o.kind === 'set')) return 'hash-map';

  if (snapshot.callStack.length >= 2) return 'recursion';

  const hasStr = Object.values(snapshot.locals).some(
    (v) => v.kind === 'primitive' && typeof v.value === 'string' && v.value.length > 1
  );
  if (hasStr) return 'string';

  return 'object-refs';
}

export const DynamicVisualizerCanvas: React.FC<DynamicVisualizerCanvasProps> = ({
  mode,
  snapshot,
  params,
  astPreview,
}) => {
  const effectiveMode = mode === 'auto' ? detectAutoMode(snapshot, params) : mode;

  // 1. FLOWCHART MODE
  if (effectiveMode === 'flowchart') {
    return (
      <FlowchartSvg
        flowchart={astPreview?.flowchart}
        activeLine={snapshot?.line ?? null}
      />
    );
  }

  // 2. INITIAL PRE-RUN VISUALIZATION FROM USER INPUTS
  if (!snapshot) {
    return (
      <div className="space-y-3">
        <div className="rounded border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
          Initial representation generated from your supplied inputs (mode:{' '}
          <strong className="font-mono">{effectiveMode}</strong>). Click <strong>Run &amp; Trace</strong>{' '}
          to step through actual execution.
        </div>
        <div className="space-y-2">
          {params.map((p) => {
            let items: string[] = [];
            try {
              const parsed = JSON.parse(p.value);
              if (Array.isArray(parsed)) items = parsed.map((x) => JSON.stringify(x));
            } catch {
              items = p.value.split(',').map((s) => s.trim());
            }

            if (
              p.type === 'array' ||
              p.type === 'linked-list' ||
              p.type === 'tree' ||
              p.type === 'set'
            ) {
              return (
                <div
                  key={p.id}
                  className="rounded border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="mb-2 font-mono text-xs font-bold text-[#172B4D] dark:text-white">
                    {p.name} ({p.type})
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {items.map((val, idx) => (
                      <React.Fragment key={idx}>
                        <div className="flex flex-col items-center rounded border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-900">
                          <span>{val}</span>
                          <span className="text-[9px] text-slate-400">[{idx}]</span>
                        </div>
                        {p.type === 'linked-list' && idx < items.length - 1 && (
                          <span className="font-mono text-slate-400">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={p.id}
                className="flex items-center justify-between rounded border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <span className="font-bold text-[#172B4D] dark:text-white">
                  {p.name} ({p.type})
                </span>
                <span className="text-slate-700 dark:text-slate-300">{p.value}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const objects = snapshot.objects;
  const locals = snapshot.locals;

  // 3. RECURSION / CALL STACK MODE
  if (effectiveMode === 'recursion') {
    return (
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-500 uppercase">
          Live Call Stack (Depth {snapshot.callStack.length})
        </div>
        <div className="flex flex-col-reverse gap-2">
          {snapshot.callStack.map((frame, idx) => (
            <div
              key={idx}
              className={`rounded border p-3 font-mono text-xs ${
                idx === snapshot.callStack.length - 1
                  ? 'border-[#2563EB] bg-blue-50/70 dark:border-sky-500 dark:bg-sky-950/30'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>
                  #{idx + 1} {frame.funcName}()
                </span>
                <span className="text-slate-500">Line {frame.line}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                {Object.entries(frame.args).map(([k, v]) => (
                  <span key={k}>
                    {k}={formatVal(v, objects)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. LINKED LIST MODE
  if (effectiveMode === 'linked-list') {
    const linkedNodes = Object.values(objects).filter((o) => o.kind === 'linked-node');
    const pointerRefs = new Map<string, string[]>();
    for (const [varName, val] of Object.entries(locals)) {
      if (val.kind === 'ref' && val.refId) {
        const list = pointerRefs.get(val.refId) ?? [];
        list.push(varName);
        pointerRefs.set(val.refId, list);
      }
    }

    return (
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-500 uppercase">
          Linked List Nodes &amp; References
        </div>
        {linkedNodes.length === 0 ? (
          <div className="text-xs text-slate-500">No ListNode objects in current scope.</div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 overflow-x-auto rounded border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30">
            {linkedNodes.map((nd) => {
              const ptrs = pointerRefs.get(nd.id) ?? [];
              return (
                <div key={nd.id} className="flex items-center gap-2">
                  <div className="flex flex-col items-center">
                    <div className="mb-1 flex min-h-[18px] flex-wrap gap-1">
                      {ptrs.map((p) => (
                        <span
                          key={p}
                          className="rounded bg-[#2563EB] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center rounded border-2 border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold dark:border-slate-600 dark:bg-slate-900">
                      <span>{formatVal(nd.val, objects)}</span>
                    </div>
                  </div>
                  <span className="mt-4 font-mono text-sm text-slate-400">
                    {nd.nextId ? '→' : '→ None'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 5. TREE MODE
  if (effectiveMode === 'tree') {
    const treeNodes = Object.values(objects).filter((o) => o.kind === 'tree-node');
    const rootNode = treeNodes[0];
    const pointerRefs = new Map<string, string[]>();
    for (const [varName, val] of Object.entries(locals)) {
      if (val.kind === 'ref' && val.refId) {
        const list = pointerRefs.get(val.refId) ?? [];
        list.push(varName);
        pointerRefs.set(val.refId, list);
      }
    }

    // BFS layout for tree
    const layoutNodes: { node: SerializedObject; x: number; y: number }[] = [];
    const layoutEdges: { x1: number; y1: number; x2: number; y2: number }[] = [];
    if (rootNode) {
      const queue: { id: string; x: number; y: number; spread: number }[] = [
        { id: rootNode.id, x: 240, y: 36, spread: 110 },
      ];
      const visited = new Set<string>();
      while (queue.length > 0 && layoutNodes.length < 31) {
        const cur = queue.shift()!;
        if (visited.has(cur.id)) continue;
        visited.add(cur.id);
        const nd = objects[cur.id];
        if (!nd) continue;
        layoutNodes.push({ node: nd, x: cur.x, y: cur.y });
        if (nd.leftId && objects[nd.leftId]) {
          const lx = cur.x - cur.spread;
          const ly = cur.y + 60;
          layoutEdges.push({ x1: cur.x, y1: cur.y, x2: lx, y2: ly });
          queue.push({ id: nd.leftId, x: lx, y: ly, spread: Math.max(30, cur.spread / 2) });
        }
        if (nd.rightId && objects[nd.rightId]) {
          const rx = cur.x + cur.spread;
          const ry = cur.y + 60;
          layoutEdges.push({ x1: cur.x, y1: cur.y, x2: rx, y2: ry });
          queue.push({ id: nd.rightId, x: rx, y: ry, spread: Math.max(30, cur.spread / 2) });
        }
      }
    }

    return (
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-500 uppercase">Binary Tree Structure</div>
        {layoutNodes.length === 0 ? (
          <div className="text-xs text-slate-500">No TreeNode objects in current scope.</div>
        ) : (
          <svg
            viewBox="0 0 480 250"
            className="w-full rounded border border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40"
          >
            {layoutEdges.map((e, i) => (
              <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#94A3B8" strokeWidth={1.5} />
            ))}
            {layoutNodes.map(({ node, x, y }) => {
              const ptrs = pointerRefs.get(node.id) ?? [];
              const active = ptrs.length > 0;
              return (
                <g key={node.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={18}
                    fill={active ? '#2563EB' : '#FFFFFF'}
                    stroke={active ? '#1D4ED8' : '#64748B'}
                    strokeWidth={2}
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={active ? '#FFFFFF' : '#0F172A'}
                    className="font-mono text-[12px] font-bold"
                  >
                    {formatVal(node.val, objects)}
                  </text>
                  {active && (
                    <text
                      x={x}
                      y={y - 23}
                      textAnchor="middle"
                      fill="#2563EB"
                      className="font-mono text-[10px] font-bold"
                    >
                      {ptrs.join(',')}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    );
  }

  // 6. GRAPH MODE
  if (effectiveMode === 'graph') {
    const dictObj = Object.values(objects).find((o) => o.kind === 'dict');
    const entries = dictObj?.entries ?? [];
    const nodeKeys = entries.map(([k]) => k);
    const radius = 90;
    const cx = 200;
    const cy = 125;
    const pos = new Map<string, { x: number; y: number }>();
    nodeKeys.forEach((k, idx) => {
      const ang = (idx / Math.max(1, nodeKeys.length)) * Math.PI * 2 - Math.PI / 2;
      pos.set(k, { x: cx + Math.cos(ang) * radius, y: cy + Math.sin(ang) * radius });
    });

    const visitedSetObj = Object.values(objects).find((o) => o.kind === 'set');
    const visitedVals = new Set(
      (visitedSetObj?.items ?? []).map((it) => formatVal(it, objects))
    );

    return (
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-500 uppercase">Graph Adjacency View</div>
        <svg
          viewBox="0 0 400 250"
          className="w-full rounded border border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40"
        >
          {entries.map(([fromKey, val]) => {
            const p1 = pos.get(fromKey);
            const listObj = val.refId ? objects[val.refId] : null;
            if (!p1 || !listObj?.items) return null;
            return listObj.items.map((nbr, ni) => {
              const toKey = formatVal(nbr, objects);
              const p2 = pos.get(toKey);
              if (!p2) return null;
              return (
                <line
                  key={`${fromKey}-${toKey}-${ni}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#94A3B8"
                  strokeWidth={1.5}
                />
              );
            });
          })}
          {nodeKeys.map((k) => {
            const p = pos.get(k)!;
            const isVis = visitedVals.has(k);
            return (
              <g key={k}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={18}
                  fill={isVis ? '#10B981' : '#FFFFFF'}
                  stroke={isVis ? '#047857' : '#64748B'}
                  strokeWidth={2}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fill={isVis ? '#FFFFFF' : '#0F172A'}
                  className="font-mono text-[12px] font-bold"
                >
                  {k}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // 7. MATRIX MODE
  if (effectiveMode === 'matrix') {
    const outer = Object.values(objects).find((o) => o.kind === 'list');
    const rows = (outer?.items ?? []).map((r) =>
      r.refId && objects[r.refId]?.items ? objects[r.refId].items! : [r]
    );
    return (
      <div className="space-y-2 overflow-x-auto">
        <div className="text-xs font-bold text-slate-500 uppercase">2D Matrix</div>
        <div className="inline-block rounded border border-slate-200 p-2 dark:border-slate-700">
          {rows.map((row, r) => (
            <div key={r} className="flex gap-1">
              {row.map((cell, c) => (
                <div
                  key={c}
                  className="flex h-9 w-9 items-center justify-center rounded border border-slate-200 bg-slate-50 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                >
                  {formatVal(cell, objects)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 8. HASH MAP / SET MODE
  if (effectiveMode === 'hash-map') {
    const dicts = Object.values(objects).filter((o) => o.kind === 'dict');
    const sets = Object.values(objects).filter((o) => o.kind === 'set');
    return (
      <div className="space-y-3">
        {dicts.map((d) => (
          <div key={d.id} className="rounded border border-slate-200 p-3 dark:border-slate-800">
            <div className="mb-2 font-mono text-xs font-bold text-slate-500 uppercase">
              Dictionary ({d.entries?.length ?? 0} entries)
            </div>
            <div className="flex flex-wrap gap-2">
              {(d.entries ?? []).map(([k, v]) => (
                <div
                  key={k}
                  className="rounded border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-xs dark:border-sky-800 dark:bg-sky-950/40"
                >
                  <span className="font-bold text-[#2563EB] dark:text-sky-300">{k}</span>
                  <span className="mx-1 text-slate-400">→</span>
                  <span>{formatVal(v, objects)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {sets.map((s) => (
          <div key={s.id} className="rounded border border-slate-200 p-3 dark:border-slate-800">
            <div className="mb-2 font-mono text-xs font-bold text-slate-500 uppercase">
              Set ({s.items?.length ?? 0} items)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(s.items ?? []).map((it, idx) => (
                <span
                  key={idx}
                  className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  {formatVal(it, objects)}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // 9. ARRAY / STRING / TWO POINTERS / SLIDING WINDOW / STACK / QUEUE
  // Also include list objects referenced in outer stack frames (e.g. nums in searchRange -> find_bound)
  const allListVars = Object.entries(locals).filter(
    ([, v]) => v.kind === 'ref' && v.refId && objects[v.refId]?.kind === 'list'
  );
  if (allListVars.length === 0 && snapshot.callStack.length > 0) {
    for (const frame of snapshot.callStack) {
      for (const [k, v] of Object.entries(frame.args)) {
        if (v.kind === 'ref' && v.refId && objects[v.refId]?.kind === 'list') {
          allListVars.push([k, v]);
        }
      }
    }
  }
  const allStringVars = Object.entries(locals).filter(
    ([, v]) => v.kind === 'primitive' && typeof v.value === 'string'
  );

  if (allListVars.length > 0 || allStringVars.length > 0) {
    return (
      <div className="space-y-3">
        {snapshot.callStack.length >= 2 && (
          <div className="flex flex-wrap items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <span className="font-semibold text-slate-400">Call Stack:</span>
            {snapshot.callStack.map((f, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-slate-400">→</span>}
                <span className={idx === snapshot.callStack.length - 1 ? 'font-bold text-[#2563EB] dark:text-sky-300' : ''}>
                  {f.funcName}()
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
        {snapshot.event === 'return' && snapshot.returnValue !== undefined && (
          <div className="rounded border border-emerald-300 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            Return → {snapshot.returnValue}
          </div>
        )}

        {allStringVars.map(([strName, strVal]) => {
          const text = String(strVal.value ?? '');
          return (
            <div
              key={`str-${strName}`}
              className="rounded border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/30"
            >
              <div className="mb-1.5 font-mono text-xs font-bold text-slate-500 uppercase">
                string · {strName} (len={text.length})
              </div>
              <div className="font-mono text-sm font-semibold text-[#172B4D] dark:text-white">
                &quot;{text}&quot;
              </div>
            </div>
          );
        })}

        {allListVars.map(([listName, listRef]) => {
          const listObj = listRef.refId ? objects[listRef.refId] : null;
          const items = listObj?.items ?? [];

          const pointersByIdx = new Map<number, string[]>();
          const indexValues: number[] = [];
          for (const [varName, val] of Object.entries(locals)) {
            if (isLikelyIndexVar(varName, val, items.length)) {
              const idxNum = val.value as number;
              const list = pointersByIdx.get(idxNum) ?? [];
              list.push(varName);
              pointersByIdx.set(idxNum, list);
              indexValues.push(idxNum);
            }
          }

          const winMin = indexValues.length >= 2 ? Math.min(...indexValues) : -1;
          const winMax = indexValues.length >= 2 ? Math.max(...indexValues) : -1;

          return (
            <div key={`list-${listName}`} className="space-y-1.5">
              <div className="font-mono text-xs font-bold text-slate-500 uppercase">
                {effectiveMode} · {listName}[{items.length}]
              </div>
              <div className="flex flex-wrap items-end gap-2 rounded border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                {items.map((it, idx) => {
                  const ptrs = pointersByIdx.get(idx) ?? [];
                  const inWindow =
                    effectiveMode === 'sliding-window' &&
                    winMin >= 0 &&
                    idx >= winMin &&
                    idx <= winMax;

                  return (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="mb-1 flex min-h-[18px] flex-wrap justify-center gap-1">
                        {ptrs.map((p) => (
                          <span
                            key={p}
                            className="rounded bg-[#2563EB] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                      <div
                        className={`flex h-11 min-w-[44px] items-center justify-center rounded border px-2 font-mono text-sm font-bold transition-all ${
                          ptrs.length > 0
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-sky-950/60 dark:text-sky-300'
                            : inWindow
                              ? 'border-amber-400 bg-amber-50 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                              : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        {formatVal(it, objects)}
                      </div>
                      <span className="mt-1 font-mono text-[10px] text-slate-400">{idx}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 10. GENERAL OBJECT REFERENCES FALLBACK
  return (
    <div className="space-y-2">
      <div className="text-xs font-bold text-slate-500 uppercase">
        Object &amp; Variable State
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {Object.entries(locals).map(([k, v]) => (
          <div
            key={k}
            className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/50"
          >
            <span className="font-bold text-[#2563EB] dark:text-sky-300">{k}</span>
            <span className="truncate text-slate-700 dark:text-slate-200">
              {formatVal(v, objects)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

