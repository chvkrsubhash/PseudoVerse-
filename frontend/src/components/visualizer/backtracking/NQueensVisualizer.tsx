import React from 'react';
import type { ExecutionStep } from '../../../engine/types';

interface NQueensVisualizerProps {
  step: ExecutionStep;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Theme-aware SVG N-Queens chessboard visualizer with row tray,
 * placed/tries/backtracks pills, attacked (×) markers, conflict beam,
 * and full SVG export support.
 */
export const NQueensVisualizer: React.FC<NQueensVisualizerProps> = ({ step, svgRef }) => {
  const N = typeof step.variables.N === 'number' ? step.variables.N : 4;
  const board =
    step.matrix && step.matrix.length === N
      ? step.matrix
      : Array.from({ length: N }, (_, r) => step.array.slice(r * N, (r + 1) * N));

  const placed =
    typeof step.variables.placed === 'number'
      ? step.variables.placed
      : board.flat().filter((v) => v === 1).length;
  const tries = typeof step.variables.tries === 'number' ? step.variables.tries : 0;
  const backtracks =
    typeof step.variables.backtracks === 'number' ? step.variables.backtracks : 0;
  const conflict = typeof step.variables.conflict === 'string' ? step.variables.conflict : '';
  const action = typeof step.variables.action === 'string' ? step.variables.action : '';

  const activeR = step.activeCell ? step.activeCell[0] : -1;
  const activeC = step.activeCell ? step.activeCell[1] : -1;
  const conflictR =
    typeof step.variables.conflictRow === 'number' ? step.variables.conflictRow : -1;
  const conflictC =
    typeof step.variables.conflictCol === 'number' ? step.variables.conflictCol : -1;

  const cellSize = 68;
  const trayX = 34;
  const boardX = 96;
  const boardY = 16;
  const boardSize = N * cellSize;
  const svgW = boardX + boardSize + 20;
  const svgH = boardY + boardSize + 16;

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Top counters */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-1 text-xs dark:border-amber-500/40 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">placed</span>
          <span className="font-mono text-base font-bold text-amber-600 dark:text-amber-400">
            {placed}
          </span>
          <span className="font-mono text-slate-400">/ {N}</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">tries</span>
          <span className="font-mono text-base font-bold text-[#172B4D] dark:text-white">
            {tries}
          </span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-4 py-1 text-xs dark:border-rose-500/40 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">backtracks</span>
          <span className="font-mono text-base font-bold text-rose-600 dark:text-rose-400">
            {backtracks}
          </span>
        </div>
      </div>

      {/* Conflict message */}
      <div className="mb-2 h-5 text-center font-mono text-xs font-semibold text-rose-600 dark:text-rose-400">
        {conflict ? conflict : step.operation === 'complete' ? 'All queens placed safely ✓' : ''}
      </div>

      {/* SVG Chessboard + Row Tray */}
      <div className="flex justify-center overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-auto w-full max-w-[420px]"
          role="img"
          aria-label="N-Queens chessboard visualization"
        >
          {/* Left row-by-row tray */}
          {Array.from({ length: N }, (_, r) => {
            const cy = boardY + r * cellSize + cellSize / 2;
            const rowHasQueen = board[r]?.some((v) => v === 1);
            return (
              <g key={`tray-${r}`}>
                <text
                  x={12}
                  y={cy + 4}
                  textAnchor="middle"
                  fill="#64748B"
                  className="font-mono text-[12px] font-bold"
                >
                  {r + 1}
                </text>
                <circle
                  cx={trayX + 16}
                  cy={cy}
                  r={18}
                  fill={rowHasQueen ? '#ECFDF5' : '#F8FAFC'}
                  stroke={rowHasQueen ? '#10B981' : '#CBD5E1'}
                  strokeDasharray={rowHasQueen ? undefined : '4 3'}
                  strokeWidth={1.5}
                />
                <text
                  x={trayX + 16}
                  y={cy + 5}
                  textAnchor="middle"
                  fill={rowHasQueen ? '#059669' : '#475569'}
                  className="font-mono text-[14px] font-bold"
                >
                  {rowHasQueen ? '✓' : '♛'}
                </text>
              </g>
            );
          })}

          {/* Board border */}
          <rect
            x={boardX - 2}
            y={boardY - 2}
            width={boardSize + 4}
            height={boardSize + 4}
            rx={6}
            fill="none"
            stroke="#94A3B8"
            strokeWidth={2}
          />

          {/* Chessboard cells */}
          {board.map((row, r) =>
            row.map((cell, c) => {
              const x = boardX + c * cellSize;
              const y = boardY + r * cellSize;
              const cx = x + cellSize / 2;
              const cy = y + cellSize / 2;
              const isDark = (r + c) % 2 === 1;
              const isQueen = cell === 1;
              const isActive = r === activeR && c === activeC;
              const isConflictQueen = r === conflictR && c === conflictC;
              const isAttackedRow = action === 'attacked' && r === activeR && c < activeC;

              let fill = isDark ? '#E2E8F0' : '#F8FAFC';
              if (isAttackedRow || (isActive && action === 'attacked')) {
                fill = '#FFE4E6';
              }

              return (
                <g key={`nq-${r}-${c}`}>
                  <rect
                    x={x}
                    y={y}
                    width={cellSize}
                    height={cellSize}
                    fill={fill}
                    stroke="#CBD5E1"
                    strokeWidth={0.8}
                  />

                  {isAttackedRow && (
                    <text
                      x={cx}
                      y={cy + 6}
                      textAnchor="middle"
                      fill="#E11D48"
                      className="font-mono text-[20px] font-bold"
                    >
                      ×
                    </text>
                  )}

                  {isQueen && (
                    <g>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={22}
                        fill="#FBBF24"
                        stroke={isConflictQueen ? '#E11D48' : '#D97706'}
                        strokeWidth={isConflictQueen ? 3 : 2}
                      />
                      <text
                        x={cx}
                        y={cy + 7}
                        textAnchor="middle"
                        fill="#0F172A"
                        className="text-[22px] select-none"
                      >
                        ♛
                      </text>
                    </g>
                  )}

                  {isActive && action === 'attacked' && !isQueen && (
                    <g>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={22}
                        fill="#DBEAFE"
                        stroke="#2563EB"
                        strokeWidth={2.2}
                      />
                      <text
                        x={cx}
                        y={cy + 7}
                        textAnchor="middle"
                        fill="#1E40AF"
                        className="text-[22px] select-none"
                      >
                        ♛
                      </text>
                    </g>
                  )}
                </g>
              );
            })
          )}

          {/* Conflict beam between attacking queen and active cell */}
          {action === 'attacked' && conflictR >= 0 && conflictC >= 0 && activeR >= 0 && activeC >= 0 && (
            <line
              x1={boardX + conflictC * cellSize + cellSize / 2}
              y1={boardY + conflictR * cellSize + cellSize / 2}
              x2={boardX + activeC * cellSize + cellSize / 2}
              y2={boardY + activeR * cellSize + cellSize / 2}
              stroke="#E11D48"
              strokeWidth={2.5}
              strokeDasharray="5 4"
            />
          )}
        </svg>
      </div>

      {/* Bottom explanation */}
      <div className="mt-3 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
        {step.explanation}
      </div>
    </div>
  );
};
