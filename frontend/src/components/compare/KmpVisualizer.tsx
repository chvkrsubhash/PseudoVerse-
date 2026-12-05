import React from 'react';
import type { ExecutionStep } from '../../engine/types';

interface KmpVisualizerProps {
  step: ExecutionStep;
  pattern?: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Dark-grid KMP visualizer showing the LPS[] table, text row with glowing `i` pointer,
 * and aligned pattern row with glowing `j` pointer shifted by `i - j`.
 */
export const KmpVisualizer: React.FC<KmpVisualizerProps> = ({ step, pattern, svgRef }) => {
  const textChars =
    step.labels && step.labels.length > 0
      ? step.labels
      : step.array.map((c) => String.fromCharCode(c));

  const patStr =
    typeof step.variables.pattern === 'string'
      ? step.variables.pattern
      : pattern ?? 'ABABC';
  const patChars = patStr.split('');
  const lps = step.secondaryArray ?? new Array(patChars.length).fill(0);

  const i = typeof step.variables.i === 'number' ? step.variables.i : 0;
  const j = typeof step.variables.j === 'number' ? step.variables.j : 0;
  const isComplete = step.operation === 'complete';
  const matchIdx =
    typeof step.variables.matchIndex === 'number' ? step.variables.matchIndex : -1;
  const isFound = isComplete && matchIdx >= 0;

  const shift = isFound ? matchIdx : Math.max(0, i - j);
  const cellW = textChars.length > 16 ? 34 : 42;
  const cellH = textChars.length > 16 ? 34 : 42;
  const gap = 4;
  const padX = 24;

  const maxCols = Math.max(textChars.length, shift + patChars.length);
  const svgW = Math.max(540, padX * 2 + maxCols * (cellW + gap));
  const svgH = 228;

  const lpsStartX = Math.max(padX, (svgW - patChars.length * (cellW + gap)) / 2);
  const lpsY = 20;
  const textY = 92;
  const patY = 166;

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white p-4 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <div className="overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="mx-auto block w-full max-w-4xl"
          role="img"
          aria-label="KMP String Matching LPS and Alignment Visualization"
        >
          {/* LPS[] Row */}
          <text
            x={lpsStartX - 14}
            y={lpsY + cellH / 2 + 4}
            textAnchor="end"
            fill="#64748B"
            className="font-mono text-[12px] font-bold"
          >
            LPS[]
          </text>
          {lps.map((val, idx) => {
            const x = lpsStartX + idx * (cellW + gap);
            const isActiveLps = !isComplete && idx === j;
            return (
              <g key={`lps-${idx}`}>
                <rect
                  x={x}
                  y={lpsY}
                  width={cellW}
                  height={cellH - 4}
                  rx={6}
                  fill={isActiveLps ? '#F3E8FF' : '#F8FAFC'}
                  stroke={isActiveLps ? '#9333EA' : '#CBD5E1'}
                  strokeWidth={isActiveLps ? 1.8 : 1.2}
                />
                <text
                  x={x + cellW / 2}
                  y={lpsY + (cellH - 4) / 2 + 4}
                  textAnchor="middle"
                  fill={isActiveLps ? '#6B21A8' : '#334155'}
                  className="font-mono text-[13px] font-bold"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Text Row */}
          {textChars.map((ch, idx) => {
            const x = padX + idx * (cellW + gap);
            const isI = !isComplete && idx === i;
            const isMatchedRegion =
              (isFound && idx >= matchIdx && idx < matchIdx + patChars.length) ||
              (!isComplete && idx >= shift && idx < i);

            let fill = '#FFFFFF';
            let stroke = '#CBD5E1';
            let textColor = '#0F172A';
            if (isFound && isMatchedRegion) {
              fill = '#D1FAE5';
              stroke = '#059669';
              textColor = '#065F46';
            } else if (isI) {
              fill = '#DBEAFE';
              stroke = '#2563EB';
              textColor = '#1E40AF';
            } else if (isMatchedRegion) {
              fill = '#EFF6FF';
              stroke = '#93C5FD';
              textColor = '#1D4ED8';
            }

            return (
              <g key={`txt-${idx}`}>
                {isI && (
                  <g>
                    <rect
                      x={x + cellW / 2 - 11}
                      y={textY - 24}
                      width={22}
                      height={18}
                      rx={5}
                      fill="#2563EB"
                    />
                    <text
                      x={x + cellW / 2}
                      y={textY - 11}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="font-mono text-[11px] font-bold"
                    >
                      i
                    </text>
                  </g>
                )}

                <rect
                  x={x}
                  y={textY}
                  width={cellW}
                  height={cellH}
                  rx={6}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isI || (isFound && isMatchedRegion) ? 2 : 1.2}
                />
                <text
                  x={x + cellW / 2}
                  y={textY + cellH / 2 + 5}
                  textAnchor="middle"
                  fill={textColor}
                  className="font-mono text-[14px] font-bold select-none"
                >
                  {ch}
                </text>
              </g>
            );
          })}

          {/* Pattern Row (aligned at shift = i - j) */}
          {patChars.map((ch, idx) => {
            const x = padX + (shift + idx) * (cellW + gap);
            const isJ = !isComplete && idx === j;
            const isMatchedPrefix = isFound || (!isComplete && idx < j);

            let fill = '#FFFFFF';
            let stroke = '#CBD5E1';
            let textColor = '#0F172A';
            if (isFound) {
              fill = '#D1FAE5';
              stroke = '#059669';
              textColor = '#065F46';
            } else if (isJ) {
              fill = '#F3E8FF';
              stroke = '#9333EA';
              textColor = '#6B21A8';
            } else if (isMatchedPrefix) {
              fill = '#EFF6FF';
              stroke = '#93C5FD';
              textColor = '#1D4ED8';
            }

            return (
              <g key={`pat-${idx}`} style={{ transition: 'all 200ms ease' }}>
                {isJ && (
                  <g>
                    <rect
                      x={x + cellW / 2 - 11}
                      y={patY - 24}
                      width={22}
                      height={18}
                      rx={5}
                      fill="#9333EA"
                    />
                    <text
                      x={x + cellW / 2}
                      y={patY - 11}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="font-mono text-[11px] font-bold"
                    >
                      j
                    </text>
                  </g>
                )}

                <rect
                  x={x}
                  y={patY}
                  width={cellW}
                  height={cellH}
                  rx={6}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isJ || isFound ? 2 : 1.2}
                />
                <text
                  x={x + cellW / 2}
                  y={patY + cellH / 2 + 5}
                  textAnchor="middle"
                  fill={textColor}
                  className="font-mono text-[14px] font-bold select-none"
                >
                  {ch}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Status pill */}
      <div className="mt-2 flex justify-center">
        <div
          className={`inline-flex items-center rounded-full border px-4 py-1 font-mono text-xs ${
            isFound
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          {step.explanation}
        </div>
      </div>
    </div>
  );
};

