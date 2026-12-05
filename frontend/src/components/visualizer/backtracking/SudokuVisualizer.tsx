import React from 'react';
import type { ExecutionStep } from '../../../engine/types';

interface SudokuVisualizerProps {
  step: ExecutionStep;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Theme-aware SVG 9×9 Sudoku Solver visualizer with 3×3 subgrid borders,
 * filled/tries/backtracks pills, active cell highlight, undo highlight,
 * and full SVG export support.
 */
export const SudokuVisualizer: React.FC<SudokuVisualizerProps> = ({ step, svgRef }) => {
  const board =
    step.matrix && step.matrix.length === 9
      ? step.matrix
      : Array.from({ length: 9 }, (_, r) => step.array.slice(r * 9, (r + 1) * 9));

  const filled =
    typeof step.variables.filled === 'number'
      ? step.variables.filled
      : board.flat().filter((v) => v > 0).length;
  const tries = typeof step.variables.tries === 'number' ? step.variables.tries : 0;
  const backtracks =
    typeof step.variables.backtracks === 'number' ? step.variables.backtracks : 0;
  const action = typeof step.variables.action === 'string' ? step.variables.action : '';

  const activeR = step.activeCell ? step.activeCell[0] : -1;
  const activeC = step.activeCell ? step.activeCell[1] : -1;

  const cellSize = 40;
  const pad = 8;
  const gridSize = 9 * cellSize;
  const svgSize = gridSize + pad * 2;

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Top pills */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1 text-xs dark:border-emerald-500/40 dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">filled</span>
          <span className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-400">
            {filled}
          </span>
          <span className="font-mono text-slate-400">/ 81</span>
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

      {/* 9×9 Sudoku SVG Grid */}
      <div className="flex justify-center overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="h-auto w-full max-w-[380px]"
          role="img"
          aria-label="9x9 Sudoku Solver visualization"
        >
          {/* Cells */}
          {board.map((row, r) =>
            row.map((val, c) => {
              const x = pad + c * cellSize;
              const y = pad + r * cellSize;
              const isActive = r === activeR && c === activeC;
              const isUndo = isActive && action === 'undo';

              let fill = '#FFFFFF';
              let textColor = '#0F172A';
              let stroke = '#E2E8F0';
              let strokeW = 1;

              if (isUndo) {
                fill = '#FFE4E6';
                textColor = '#BE123C';
                stroke = '#E11D48';
                strokeW = 2;
              } else if (isActive) {
                fill = '#DBEAFE';
                textColor = '#1D4ED8';
                stroke = '#2563EB';
                strokeW = 2;
              } else if (step.operation === 'complete') {
                fill = '#ECFDF5';
                textColor = '#065F46';
              }

              return (
                <g key={`sdk-${r}-${c}`}>
                  <rect
                    x={x}
                    y={y}
                    width={cellSize}
                    height={cellSize}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeW}
                  />
                  {val > 0 && (
                    <text
                      x={x + cellSize / 2}
                      y={y + cellSize / 2 + 5}
                      textAnchor="middle"
                      fill={textColor}
                      className="font-mono text-[15px] font-bold select-none"
                    >
                      {val}
                    </text>
                  )}
                </g>
              );
            })
          )}

          {/* Bold 3×3 Subgrid Borders */}
          {[0, 3, 6, 9].map((idx) => (
            <React.Fragment key={`box-line-${idx}`}>
              <line
                x1={pad + idx * cellSize}
                y1={pad}
                x2={pad + idx * cellSize}
                y2={pad + gridSize}
                stroke="#475569"
                strokeWidth={idx === 0 || idx === 9 ? 2.5 : 2}
              />
              <line
                x1={pad}
                y1={pad + idx * cellSize}
                x2={pad + gridSize}
                y2={pad + idx * cellSize}
                stroke="#475569"
                strokeWidth={idx === 0 || idx === 9 ? 2.5 : 2}
              />
            </React.Fragment>
          ))}
        </svg>
      </div>

      <div className="mt-4 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
        {step.explanation}
      </div>
    </div>
  );
};
