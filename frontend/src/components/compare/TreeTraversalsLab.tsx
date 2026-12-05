import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, SkipForward } from 'lucide-react';

// 7-node complete BST in level-order indices:
//       0
//     /   \
//    1     2
//   / \   / \
//  3   4 5   6
const DEFAULT_BST = [41, 23, 67, 12, 35, 54, 89];

const NODE_COORDS: { x: number; y: number }[] = [
  { x: 110, y: 26 },
  { x: 58, y: 74 },
  { x: 162, y: 74 },
  { x: 32, y: 122 },
  { x: 84, y: 122 },
  { x: 136, y: 122 },
  { x: 188, y: 122 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
];

// Index traversal orders for a 7-node complete binary tree
const PRE_ORDER_IDX = [0, 1, 3, 4, 2, 5, 6];
const IN_ORDER_IDX = [3, 1, 4, 0, 5, 2, 6];
const POST_ORDER_IDX = [3, 4, 1, 5, 6, 2, 0];
const LEVEL_ORDER_IDX = [0, 1, 2, 3, 4, 5, 6];

function generateRandomBst7(): number[] {
  const nums = new Set<number>();
  while (nums.size < 7) {
    nums.add(Math.floor(Math.random() * 88) + 10);
  }
  const sorted = Array.from(nums).sort((a, b) => a - b);
  // Map sorted values into level-order slots so in-order [3,1,4,0,5,2,6] === sorted
  const bst = Array(7).fill(0);
  IN_ORDER_IDX.forEach((treeIdx, sortedPos) => {
    bst[treeIdx] = sorted[sortedPos];
  });
  return bst;
}

type TraversalConfig = {
  id: 'pre' | 'in' | 'post' | 'level';
  badge: string;
  shortLabel: string;
  rule: string;
  orderIndices: number[];
  accentBorder: string;
  badgeCls: string;
  activeFill: string;
  activeStroke: string;
  slotBorder: string;
  slotText: string;
};

const TRAVERSALS: TraversalConfig[] = [
  {
    id: 'pre',
    badge: 'PRE-ORDER',
    shortLabel: 'PRE',
    rule: 'root → left → right',
    orderIndices: PRE_ORDER_IDX,
    accentBorder: 'border-blue-200 dark:border-sky-500/40',
    badgeCls: 'border-blue-200 bg-blue-50 text-[#2563EB] dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300',
    activeFill: '#2563EB',
    activeStroke: '#1D4ED8',
    slotBorder: 'border-blue-300 bg-blue-50 text-[#2563EB] dark:border-sky-500/50 dark:bg-sky-950/50 dark:text-sky-200',
    slotText: 'text-[#2563EB] dark:text-sky-400',
  },
  {
    id: 'in',
    badge: 'IN-ORDER',
    shortLabel: 'IN',
    rule: 'left → root → right',
    orderIndices: IN_ORDER_IDX,
    accentBorder: 'border-amber-200 dark:border-amber-500/40',
    badgeCls: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
    activeFill: '#F59E0B',
    activeStroke: '#D97706',
    slotBorder: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/50 dark:bg-amber-950/50 dark:text-amber-200',
    slotText: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'post',
    badge: 'POST-ORDER',
    shortLabel: 'POST',
    rule: 'left → right → root',
    orderIndices: POST_ORDER_IDX,
    accentBorder: 'border-purple-200 dark:border-fuchsia-500/40',
    badgeCls: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-fuchsia-500/40 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
    activeFill: '#9333EA',
    activeStroke: '#7E22CE',
    slotBorder: 'border-purple-300 bg-purple-50 text-purple-800 dark:border-fuchsia-500/50 dark:bg-fuchsia-950/50 dark:text-fuchsia-200',
    slotText: 'text-purple-600 dark:text-fuchsia-400',
  },
  {
    id: 'level',
    badge: 'LEVEL-ORDER',
    shortLabel: 'LEVEL',
    rule: 'row by row',
    orderIndices: LEVEL_ORDER_IDX,
    accentBorder: 'border-indigo-200 dark:border-indigo-500/40',
    badgeCls: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300',
    activeFill: '#4F46E5',
    activeStroke: '#4338CA',
    slotBorder: 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-500/50 dark:bg-indigo-950/50 dark:text-indigo-200',
    slotText: 'text-indigo-600 dark:text-indigo-400',
  },
];

export const TreeTraversalsLab: React.FC = () => {
  const [tree, setTree] = useState<number[]>(DEFAULT_BST);
  const [beat, setBeat] = useState<number>(0); // 0..7
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    if (beat >= 7) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setBeat((p) => {
        if (p >= 7) {
          setIsPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, beat]);

  const inOrderSorted = useMemo(
    () => IN_ORDER_IDX.map((i) => tree[i]).join(', '),
    [tree]
  );

  const handleNewTree = () => {
    setTree(generateRandomBst7());
    setBeat(0);
    setIsPlaying(false);
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
            Tree Traversals: Pre, In, Post and Level Order
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Four ways to walk one tree, and why only in-order comes out sorted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (beat >= 7) setBeat(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Walk'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setBeat((p) => Math.min(7, p + 1));
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Beat</span>
          </button>

          <button
            type="button"
            onClick={handleNewTree}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>New BST</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setBeat(0);
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 4 Tree Cards */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {TRAVERSALS.map((t) => {
          const visitedSoFar = t.orderIndices.slice(0, beat);
          const currentNodeIdx = beat > 0 ? t.orderIndices[beat - 1] : -1;

          return (
            <div
              key={t.id}
              className={`rounded-md border ${t.accentBorder} bg-slate-50/60 p-3 dark:bg-slate-800/40`}
            >
              <div className="flex flex-col items-start gap-1">
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${t.badgeCls}`}
                >
                  {t.badge}
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {t.rule}
                </span>
              </div>

              <svg viewBox="0 0 220 150" className="mt-2 w-full">
                {EDGES.map(([u, v]) => (
                  <line
                    key={`${t.id}-e-${u}-${v}`}
                    x1={NODE_COORDS[u].x}
                    y1={NODE_COORDS[u].y}
                    x2={NODE_COORDS[v].x}
                    y2={NODE_COORDS[v].y}
                    stroke="#CBD5E1"
                    strokeWidth={1.5}
                  />
                ))}

                {tree.map((val, nodeIdx) => {
                  const pos = NODE_COORDS[nodeIdx];
                  const isCurrent = nodeIdx === currentNodeIdx;
                  const isVisited = visitedSoFar.includes(nodeIdx);

                  return (
                    <g key={`${t.id}-n-${nodeIdx}`}>
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={16}
                        fill={
                          isCurrent
                            ? t.activeFill
                            : isVisited
                              ? '#E2E8F0'
                              : '#FFFFFF'
                        }
                        stroke={
                          isCurrent
                            ? t.activeStroke
                            : isVisited
                              ? t.activeFill
                              : '#94A3B8'
                        }
                        strokeWidth={isCurrent ? 2.4 : 1.5}
                        style={{ transition: 'all 220ms ease' }}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + 4}
                        textAnchor="middle"
                        fill={isCurrent ? '#FFFFFF' : '#0F172A'}
                        className="font-mono text-[12px] font-bold select-none"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          );
        })}
      </div>

      {/* Output Sequences Matrix */}
      <div className="mt-5 flex flex-col items-center gap-2">
        {TRAVERSALS.map((t) => {
          const isSortedComplete = t.id === 'in' && beat === 7;
          return (
            <div key={`row-${t.id}`} className="flex items-center gap-3">
              <span
                className={`w-12 text-right font-mono text-[11px] font-bold ${t.slotText}`}
              >
                {t.shortLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {t.orderIndices.map((treeIdx, slotIdx) => {
                  const revealed = slotIdx < beat;
                  const isLatest = slotIdx === beat - 1;
                  return (
                    <div
                      key={`${t.id}-slot-${slotIdx}`}
                      className={`flex h-9 w-9 items-center justify-center rounded border font-mono text-xs font-bold transition-all ${
                        isSortedComplete
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : isLatest
                            ? `${t.slotBorder} ring-2 ring-slate-400/50`
                            : revealed
                              ? t.slotBorder
                              : 'border-dashed border-slate-300 bg-transparent text-transparent dark:border-slate-700'
                      }`}
                    >
                      {revealed ? tree[treeIdx] : '·'}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Prompt */}
      <div className="mt-5 text-center">
        <div className="text-sm font-bold text-[#172B4D] dark:text-white">
          {beat === 7
            ? `In-Order comes out sorted: [${inOrderSorted}]`
            : 'Which order comes out sorted?'}
        </div>
        <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
          7 nodes · one visit per beat ({beat}/7)
        </div>
      </div>
    </div>
  );
};

