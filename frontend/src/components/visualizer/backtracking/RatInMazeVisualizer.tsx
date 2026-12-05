import React from 'react';
import { Flag, MapPin } from 'lucide-react';
import type { ExecutionStep } from '../../../engine/types';

interface RatInMazeVisualizerProps {
  step: ExecutionStep;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Dark-grid Rat in a Maze visualizer matching the reference layout:
 * moves/backtracks/path pills, brick walls, numbered trail nodes connected by route segments,
 * taken-back dead ends, and legend.
 */
export const RatInMazeVisualizer: React.FC<RatInMazeVisualizerProps> = ({ step, svgRef }) => {
  const matrix = step.matrix ?? [
    [0, 0, -1, -1, -1, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, -1, -1, 0, 0],
    [0, 0, -1, 0, -1, -1],
    [-1, 0, 0, -1, -1, -1],
    [0, -1, 0, 0, 0, 0],
  ];
  const N = matrix.length;
  const moves = typeof step.variables.moves === 'number' ? step.variables.moves : 0;
  const backtracks =
    typeof step.variables.backtracks === 'number' ? step.variables.backtracks : 0;
  const pathLen =
    typeof step.variables.pathLength === 'number' ? step.variables.pathLength : 0;
  const trailRaw = typeof step.variables.trail === 'string' ? step.variables.trail : '';
  const trailList = trailRaw ? trailRaw.split('|') : [];
  const trailOrder = new Map<string, number>();
  trailList.forEach((k, idx) => trailOrder.set(k, idx));

  const ratR = typeof step.variables.ratRow === 'number' ? step.variables.ratRow : 0;
  const ratC = typeof step.variables.ratCol === 'number' ? step.variables.ratCol : 0;
  const isSolved = step.variables.action === 'solved' || step.operation === 'complete';

  const cellSize = 54;
  const svgSize = N * cellSize;

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Top pills */}
      <div className="mb-2 flex flex-wrap items-center justify-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">moves</span>
          <span className="font-mono text-base font-bold text-[#172B4D] dark:text-white">
            {moves}
          </span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-4 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">backtracks</span>
          <span className="font-mono text-base font-bold text-rose-600 dark:text-rose-400">
            {backtracks}
          </span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1 text-xs dark:border-emerald-500/40 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">path</span>
          <span className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-400">
            {Math.max(0, pathLen - 1)}
          </span>
        </div>
      </div>

      {/* Subtitle */}
      <div className="mb-3 text-center font-mono text-xs text-slate-500 dark:text-slate-400">
        {isSolved
          ? `${Math.max(0, pathLen - 1)}-step route, ${backtracks === 0 ? 'no dead ends' : `${backtracks} dead end(s) backed out`}`
          : step.explanation}
      </div>

      {/* Maze SVG */}
      <div className="flex justify-center overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="h-auto w-full max-w-[360px] rounded-lg border border-slate-300 bg-slate-50 shadow-xs dark:border-slate-700 dark:bg-slate-950"
          role="img"
          aria-label="Rat in a Maze backtracking visualization"
        >
          {/* Grid cells */}
          {matrix.map((row, r) =>
            row.map((val, c) => {
              const x = c * cellSize;
              const y = r * cellSize;
              const isWall = val === -1;
              const isTakenBack = val === -2;
              const isGoal = r === N - 1 && c === N - 1;
              const isRat = r === ratR && c === ratC;

              return (
                <g key={`mz-${r}-${c}`}>
                  <rect
                    x={x}
                    y={y}
                    width={cellSize}
                    height={cellSize}
                    fill={
                      isWall
                        ? '#64748B'
                        : isTakenBack
                          ? '#FFE4E6'
                          : isGoal && isSolved
                            ? '#D1FAE5'
                            : '#FFFFFF'
                    }
                    stroke={isRat ? '#2563EB' : '#CBD5E1'}
                    strokeWidth={isRat ? 2.2 : 1}
                  />
                  {/* Subtle brick lines for walls */}
                  {isWall && (
                    <g stroke="#475569" strokeWidth={1.2}>
                      <line x1={x} y1={y + cellSize / 2} x2={x + cellSize} y2={y + cellSize / 2} />
                      <line x1={x + cellSize / 2} y1={y} x2={x + cellSize / 2} y2={y + cellSize / 2} />
                      <line
                        x1={x + cellSize / 4}
                        y1={y + cellSize / 2}
                        x2={x + cellSize / 4}
                        y2={y + cellSize}
                      />
                    </g>
                  )}
                </g>
              );
            })
          )}

          {/* Connecting route polyline */}
          {trailList.length >= 2 && (
            <polyline
              fill="none"
              stroke="#059669"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity={0.75}
              points={trailList
                .map((k) => {
                  const [r, c] = k.split(',').map(Number);
                  return `${c * cellSize + cellSize / 2},${r * cellSize + cellSize / 2}`;
                })
                .join(' ')}
            />
          )}

          {/* Numbered trail nodes + Start + Goal */}
          {matrix.map((row, r) =>
            row.map((_, c) => {
              const cx = c * cellSize + cellSize / 2;
              const cy = r * cellSize + cellSize / 2;
              const k = `${r},${c}`;
              const orderIdx = trailOrder.get(k);
              const isStart = r === 0 && c === 0;
              const isGoal = r === N - 1 && c === N - 1;
              const isRat = r === ratR && c === ratC;

              if (orderIdx !== undefined && !isStart && !(isGoal && isSolved)) {
                return (
                  <g key={`tn-${k}`}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={14}
                      fill="#FFFFFF"
                      stroke={isRat ? '#2563EB' : orderIdx === 1 ? '#059669' : '#D97706'}
                      strokeWidth={2.2}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fill={isRat ? '#2563EB' : orderIdx === 1 ? '#059669' : '#B45309'}
                      className="font-mono text-[12px] font-bold"
                    >
                      {orderIdx}
                    </text>
                  </g>
                );
              }

              if (isStart) {
                return (
                  <g key={`start-${k}`} transform={`translate(${cx - 9}, ${cy - 9})`}>
                    <MapPin className="h-[18px] w-[18px] text-emerald-600" />
                  </g>
                );
              }

              if (isGoal) {
                return (
                  <g key={`goal-${k}`} transform={`translate(${cx - 9}, ${cy - 9})`}>
                    <Flag className="h-[18px] w-[18px] text-amber-600" />
                  </g>
                );
              }

              return null;
            })
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[10px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
          Rat (Cell Now)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Trail (On the Stack)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          Taken Back
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          Route
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-slate-500" />
          Wall
        </span>
      </div>
    </div>
  );
};

