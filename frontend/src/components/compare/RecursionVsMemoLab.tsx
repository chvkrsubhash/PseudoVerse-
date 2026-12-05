import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

interface CallNode {
  id: number;
  val: number;
  parentId: number | null;
  depth: number;
  x: number;
  y: number;
  cached: boolean;
}

interface TreeBuild {
  nodes: CallNode[];
  result: number;
}

function buildFibTree(n: number, memoized: boolean): TreeBuild {
  const nodes: CallNode[] = [];
  const memo = new Set<number>();
  let nextId = 0;

  // First pass: build raw structure and assign leaf x positions for clean layout
  interface RawNode {
    id: number;
    val: number;
    parentId: number | null;
    depth: number;
    cached: boolean;
    children: RawNode[];
    x: number;
  }

  function visit(k: number, parentId: number | null, depth: number): RawNode {
    const id = nextId++;
    const isCachedHit = memoized && memo.has(k);
    const node: RawNode = {
      id,
      val: k,
      parentId,
      depth,
      cached: isCachedHit,
      children: [],
      x: 0,
    };

    if (!isCachedHit && k > 1) {
      node.children.push(visit(k - 1, id, depth + 1));
      node.children.push(visit(k - 2, id, depth + 1));
    }

    if (memoized && !isCachedHit) {
      memo.add(k);
    }

    return node;
  }

  const root = visit(n, null, 0);

  // Assign x coordinates via in-order leaf spacing
  let leafCounter = 0;
  function layout(node: RawNode): void {
    if (node.children.length === 0) {
      node.x = leafCounter++;
      return;
    }
    node.children.forEach(layout);
    const first = node.children[0].x;
    const last = node.children[node.children.length - 1].x;
    node.x = (first + last) / 2;
  }
  layout(root);

  const totalLeaves = Math.max(1, leafCounter);
  const svgW = 460;
  const padX = 20;
  const usableW = svgW - padX * 2;
  const maxDepth = Math.max(1, n);
  const rowH = Math.min(44, 260 / maxDepth);

  // Flatten in pre-order (exact execution call order!)
  function flatten(node: RawNode) {
    const normX =
      totalLeaves === 1 ? svgW / 2 : padX + (node.x / (totalLeaves - 1)) * usableW;
    nodes.push({
      id: node.id,
      val: node.val,
      parentId: node.parentId,
      depth: node.depth,
      x: normX,
      y: 24 + node.depth * rowH,
      cached: node.cached,
    });
    node.children.forEach(flatten);
  }
  flatten(root);

  const fib = (k: number): number => (k <= 1 ? k : fib(k - 1) + fib(k - 2));
  return { nodes, result: fib(n) };
}

export const RecursionVsMemoLab: React.FC = () => {
  const [n, setN] = useState<number>(7);
  const [tick, setTick] = useState<number>(41); // Start complete or animate on Play
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const naiveTree = useMemo(() => buildFibTree(n, false), [n]);
  const memoTree = useMemo(() => buildFibTree(n, true), [n]);

  const maxTicks = Math.max(naiveTree.nodes.length, memoTree.nodes.length);

  // Keep tick synced when n changes
  useEffect(() => {
    setTick(maxTicks);
    setIsPlaying(false);
  }, [maxTicks]);

  useEffect(() => {
    if (!isPlaying) return;
    if (tick >= maxTicks) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setTick((p) => {
        if (p >= maxTicks) {
          setIsPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [isPlaying, tick, maxTicks]);

  const visibleNaive = naiveTree.nodes.slice(0, tick);
  const visibleMemo = memoTree.nodes.slice(0, tick);

  const naiveMap = useMemo(() => new Map(naiveTree.nodes.map((nd) => [nd.id, nd])), [naiveTree]);
  const memoMap = useMemo(() => new Map(memoTree.nodes.map((nd) => [nd.id, nd])), [memoTree]);

  const svgHeight = Math.max(220, 46 + n * Math.min(44, 260 / Math.max(1, n)));
  const nodeRadius = n >= 7 ? 10 : 12;

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
            Recursion vs Memoization
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Why saving each answer turns an exploding call tree into a straight line.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
            <span className="text-slate-500 dark:text-slate-400">fib(n):</span>
            {[4, 5, 6, 7].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setN(val)}
                className={`rounded px-2 py-0.5 font-mono font-bold transition-colors ${
                  n === val
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {val}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (tick >= maxTicks) setTick(1);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Animate'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTick((p) => Math.min(maxTicks, p + 1));
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTick(1);
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Side-by-side Trees */}
      <div className="mt-5 grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        {/* Plain Recursion */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded border border-blue-500/40 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2563EB] dark:bg-sky-500/15 dark:text-sky-300">
                PLAIN RECURSION
              </span>
              <span className="text-slate-500 dark:text-slate-400">recomputes every branch</span>
            </div>
            <span className="font-mono font-bold text-[#2563EB] dark:text-sky-400">O(2ⁿ)</span>
          </div>

          <svg viewBox={`0 0 460 ${svgHeight}`} className="w-full">
            {visibleNaive.map((nd) => {
              if (nd.parentId === null) return null;
              const p = naiveMap.get(nd.parentId);
              if (!p) return null;
              return (
                <line
                  key={`ne-${nd.id}`}
                  x1={p.x}
                  y1={p.y}
                  x2={nd.x}
                  y2={nd.y}
                  stroke="#94A3B8"
                  strokeOpacity={0.55}
                  strokeWidth={1.1}
                />
              );
            })}
            {visibleNaive.map((nd, idx) => {
              const isHead = idx === visibleNaive.length - 1 && tick < maxTicks;
              return (
                <g key={`nn-${nd.id}`}>
                  {nd.id === 0 && (
                    <circle
                      cx={nd.x}
                      cy={nd.y}
                      r={nodeRadius + 5}
                      fill="none"
                      stroke="#10B981"
                      strokeOpacity={0.45}
                      strokeWidth={1.2}
                    />
                  )}
                  <circle
                    cx={nd.x}
                    cy={nd.y}
                    r={nodeRadius}
                    fill={isHead ? '#F59E0B' : '#10B981'}
                    stroke={isHead ? '#D97706' : '#059669'}
                    strokeWidth={1.2}
                  />
                  <text
                    x={nd.x}
                    y={nd.y + 3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="font-mono text-[10px] font-bold select-none"
                  >
                    {nd.val}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-1 text-center">
            <div className="font-mono text-xs text-[#2563EB] dark:text-sky-300">
              fib({n}) = {naiveTree.result}. The same values, over and over
            </div>
            <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-800">
              <div className="text-[10px] font-bold tracking-wider text-[#2563EB] uppercase dark:text-sky-400">
                Naive Calls
              </div>
              <div className="font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {visibleNaive.length}
              </div>
            </div>
          </div>
        </div>

        {/* VS Divider */}
        <div className="flex flex-col items-center justify-center">
          <div className="hidden h-28 w-px bg-slate-200 lg:block dark:bg-slate-800" />
          <span className="my-2 font-mono text-xs font-bold tracking-widest text-slate-400 uppercase">
            vs
          </span>
          <div className="hidden h-28 w-px bg-slate-200 lg:block dark:bg-slate-800" />
        </div>

        {/* Memoized */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded border border-amber-500/40 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                MEMOIZED
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                answers a repeat from the cache
              </span>
            </div>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">O(n)</span>
          </div>

          <svg viewBox={`0 0 460 ${svgHeight}`} className="w-full">
            {visibleMemo.map((nd) => {
              if (nd.parentId === null) return null;
              const p = memoMap.get(nd.parentId);
              if (!p) return null;
              return (
                <line
                  key={`me-${nd.id}`}
                  x1={p.x}
                  y1={p.y}
                  x2={nd.x}
                  y2={nd.y}
                  stroke="#94A3B8"
                  strokeOpacity={0.55}
                  strokeWidth={1.2}
                />
              );
            })}
            {visibleMemo.map((nd, idx) => {
              const isHead = idx === visibleMemo.length - 1 && tick < memoTree.nodes.length;
              return (
                <g key={`mn-${nd.id}`}>
                  {(nd.cached || nd.id === 0) && (
                    <circle
                      cx={nd.x}
                      cy={nd.y}
                      r={nodeRadius + 5}
                      fill="none"
                      stroke="#10B981"
                      strokeOpacity={0.6}
                      strokeWidth={1.3}
                    />
                  )}
                  <circle
                    cx={nd.x}
                    cy={nd.y}
                    r={nodeRadius}
                    fill={isHead ? '#F59E0B' : '#10B981'}
                    stroke={isHead ? '#D97706' : '#059669'}
                    strokeWidth={1.2}
                  />
                  <text
                    x={nd.x}
                    y={nd.y + 3.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="font-mono text-[10px] font-bold select-none"
                  >
                    {nd.val}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-1 text-center">
            <div className="font-mono text-xs text-amber-600 dark:text-amber-300">
              fib({n}) = {memoTree.result}. Each value worked out once
            </div>
            <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-800">
              <div className="text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                Memo Calls
              </div>
              <div className="font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {visibleMemo.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

