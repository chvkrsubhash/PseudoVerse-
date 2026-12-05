import React from 'react';
import type { ExecutionStep } from '../../engine/types';

interface TwoPointersArcVisualizerProps {
  step: ExecutionStep;
  target?: number;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Interactive Two-Pointers arc visualizer inspired by the dark-grid pair-sum view.
 * Renders eliminated outer elements with diagonal hatching, an arc connecting left/right
 * pointers with live sum comparison, and a summary pill.
 */
export const TwoPointersArcVisualizer: React.FC<TwoPointersArcVisualizerProps> = ({
  step,
  target,
  svgRef,
}) => {
  const arr = step.array;
  const n = arr.length;

  const lVar = typeof step.variables.L === 'number' ? step.variables.L : 0;
  const rVar = typeof step.variables.R === 'number' ? step.variables.R : Math.max(0, n - 1);
  const L = Math.max(0, Math.min(n - 1, lVar));
  const R = Math.max(0, Math.min(n - 1, rVar));

  const resolvedTarget =
    typeof step.variables.target === 'number'
      ? step.variables.target
      : target ?? (n >= 2 ? arr[0] + arr[n - 1] : 0);

  const currentSum =
    typeof step.variables.sum === 'number'
      ? step.variables.sum
      : n > 0
        ? arr[L] + arr[R]
        : 0;

  const isFound =
    step.variables.found === true ||
    (step.operation === 'complete' && step.sortedIndices.length >= 2);
  const isNotFound = step.operation === 'complete' && step.variables.found === false;

  const moves = step.counters.comparisons;

  // Layout geometry for SVG
  const boxSize = n > 12 ? 44 : 54;
  const gap = n > 12 ? 8 : 10;
  const padX = 28;
  const totalWidth = Math.max(540, padX * 2 + n * boxSize + Math.max(0, n - 1) * gap);
  const boxY = 78;
  const totalHeight = 200;

  const getCenterX = (idx: number) => padX + idx * (boxSize + gap) + boxSize / 2;
  const leftX = getCenterX(L);
  const rightX = getCenterX(R);
  const arcMidX = (leftX + rightX) / 2;
  const arcTopY = Math.max(22, boxY - Math.min(54, 24 + (R - L) * 3));

  const arcColor = isFound ? '#059669' : isNotFound ? '#E11D48' : '#2563EB';
  const sumLabel = isFound
    ? `${arr[L]} + ${arr[R]} = ${resolvedTarget} ✓`
    : isNotFound
      ? `No pair = ${resolvedTarget}`
      : `${arr[L]} + ${arr[R]} = ${currentSum} ${currentSum < resolvedTarget ? '<' : currentSum > resolvedTarget ? '>' : '='} ${resolvedTarget}`;

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white p-4 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Top pills */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Target sum</span>
          <span className="text-[#2563EB] dark:text-sky-400">•</span>
          <span className="font-mono text-base font-bold text-[#2563EB] dark:text-sky-300">
            {resolvedTarget}
          </span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="text-slate-500 dark:text-slate-400">moves:</span>
          <span className="font-mono text-base font-bold text-[#172B4D] dark:text-white">
            {moves}
          </span>
        </div>
      </div>

      {/* SVG Arc + Array */}
      <div className="overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${totalWidth} ${totalHeight}`}
          className="mx-auto block w-full max-w-4xl"
          role="img"
          aria-label="Two Pointers array visualization"
        >
          <defs>
            <pattern
              id="tp-eliminated-hatch"
              width="8"
              height="8"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke="#CBD5E1" strokeWidth="2.5" />
            </pattern>
          </defs>

          {/* Active search window container */}
          {n > 0 && L <= R && (
            <rect
              x={padX + L * (boxSize + gap) - 6}
              y={boxY - 6}
              width={(R - L + 1) * boxSize + Math.max(0, R - L) * gap + 12}
              height={boxSize + 12}
              rx={10}
              fill="rgba(37, 99, 235, 0.04)"
              stroke="rgba(37, 99, 235, 0.3)"
              strokeDasharray="4 3"
              strokeWidth={1.2}
            />
          )}

          {/* Connecting Arc */}
          {n >= 2 && L < R && (
            <g>
              <path
                d={`M ${leftX} ${boxY - 4} Q ${arcMidX} ${arcTopY} ${rightX} ${boxY - 4}`}
                fill="none"
                stroke={arcColor}
                strokeWidth={2}
              />
              <text
                x={arcMidX}
                y={Math.max(16, arcTopY + 6)}
                textAnchor="middle"
                fill={arcColor}
                className="font-mono text-[12px] font-bold"
              >
                {sumLabel}
              </text>
            </g>
          )}

          {/* Array cells */}
          {arr.map((val, idx) => {
            const x = padX + idx * (boxSize + gap);
            const isLeft = idx === L;
            const isRight = idx === R;
            const isEliminated = idx < L || idx > R;

            let fill = '#F8FAFC';
            let stroke = '#CBD5E1';
            let textColor = '#0F172A';

            if (isEliminated) {
              fill = 'url(#tp-eliminated-hatch)';
              stroke = '#E2E8F0';
              textColor = '#94A3B8';
            } else if (isFound && (isLeft || isRight)) {
              fill = '#059669';
              stroke = '#047857';
              textColor = '#FFFFFF';
            } else if (isLeft) {
              fill = '#2563EB';
              stroke = '#1D4ED8';
              textColor = '#FFFFFF';
            } else if (isRight) {
              fill = '#F59E0B';
              stroke = '#D97706';
              textColor = '#0F172A';
            }

            return (
              <g key={`${idx}-${val}`} style={{ transition: 'all 200ms ease' }}>
                <rect
                  x={x}
                  y={boxY}
                  width={boxSize}
                  height={boxSize}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isLeft || isRight ? 2 : 1.2}
                  opacity={isEliminated ? 0.6 : 1}
                />
                <text
                  x={x + boxSize / 2}
                  y={boxY + boxSize / 2 + 5}
                  textAnchor="middle"
                  fill={textColor}
                  className="font-mono text-[15px] font-bold select-none"
                >
                  {val}
                </text>

                {/* Pointer badges */}
                {isLeft && (
                  <g>
                    <line
                      x1={x + boxSize / 2}
                      y1={boxY + boxSize}
                      x2={x + boxSize / 2}
                      y2={boxY + boxSize + 14}
                      stroke={isFound ? '#059669' : '#2563EB'}
                      strokeWidth={1.5}
                    />
                    <rect
                      x={x + boxSize / 2 - 20}
                      y={boxY + boxSize + 14}
                      width={40}
                      height={20}
                      rx={5}
                      fill="#FFFFFF"
                      stroke={isFound ? '#059669' : '#2563EB'}
                      strokeWidth={1.2}
                    />
                    <text
                      x={x + boxSize / 2}
                      y={boxY + boxSize + 28}
                      textAnchor="middle"
                      fill={isFound ? '#059669' : '#2563EB'}
                      className="font-mono text-[11px] font-semibold"
                    >
                      left
                    </text>
                  </g>
                )}

                {isRight && (
                  <g>
                    <line
                      x1={x + boxSize / 2}
                      y1={boxY + boxSize}
                      x2={x + boxSize / 2}
                      y2={boxY + boxSize + 14}
                      stroke="#D97706"
                      strokeWidth={1.5}
                    />
                    <rect
                      x={x + boxSize / 2 - 22}
                      y={boxY + boxSize + 14}
                      width={44}
                      height={20}
                      rx={5}
                      fill="#FFFFFF"
                      stroke="#D97706"
                      strokeWidth={1.2}
                    />
                    <text
                      x={x + boxSize / 2}
                      y={boxY + boxSize + 28}
                      textAnchor="middle"
                      fill="#B45309"
                      className="font-mono text-[11px] font-semibold"
                    >
                      right
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom status pill */}
      <div className="mt-2 flex justify-center">
        <div
          className={`inline-flex items-center rounded-full border px-4 py-1.5 font-mono text-xs ${
            isFound
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-950/50 dark:text-emerald-300'
              : isNotFound
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/50 dark:bg-rose-950/50 dark:text-rose-300'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          {isFound
            ? `${arr[L]} + ${arr[R]} = ${resolvedTarget}: found in ${moves} move${moves === 1 ? '' : 's'}, no pair checked twice`
            : step.explanation}
        </div>
      </div>
    </div>
  );
};

