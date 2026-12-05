import React from 'react';
import type { ExecutionStep } from '../../../engine/types';

interface TowerOfHanoiVisualizerProps {
  step: ExecutionStep;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Dark-grid Tower of Hanoi 3-peg disk visualizer matching the reference layout:
 * MOVE counter pill, GOAL banner (Move N disks A -> C), 3 pegs with numbered disks,
 * active source/destination highlights, and legend.
 */
export const TowerOfHanoiVisualizer: React.FC<TowerOfHanoiVisualizerProps> = ({
  step,
  svgRef,
}) => {
  const n = typeof step.variables.n === 'number' ? step.variables.n : 3;
  const move = typeof step.variables.move === 'number' ? step.variables.move : 0;
  const totalMoves =
    typeof step.variables.totalMoves === 'number'
      ? step.variables.totalMoves
      : Math.pow(2, n) - 1;
  const fromPeg = typeof step.variables.from === 'string' ? step.variables.from : 'A';
  const toPeg = typeof step.variables.to === 'string' ? step.variables.to : 'C';
  const movedDisk = typeof step.variables.disk === 'number' ? step.variables.disk : 0;
  const isComplete = step.operation === 'complete';

  const rawPegs = typeof step.variables.pegs === 'string' ? step.variables.pegs : '';
  const [aStr = '', bStr = '', cStr = ''] = rawPegs.split('|');
  const parsePeg = (s: string) =>
    s ? s.split(',').map(Number).filter((v) => Number.isFinite(v) && v > 0) : [];

  const pegs: Record<'A' | 'B' | 'C', number[]> = rawPegs
    ? { A: parsePeg(aStr), B: parsePeg(bStr), C: parsePeg(cStr) }
    : { A: Array.from({ length: n }, (_, i) => n - i), B: [], C: [] };

  const pegNames: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
  const pegXs: Record<'A' | 'B' | 'C', number> = { A: 130, B: 310, C: 490 };
  const baseY = 230;
  const pegTopY = 66;
  const diskH = 26;

  return (
    <div className="relative overflow-hidden rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Top MOVE pill */}
      <div className="mb-3 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="font-mono tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Move
          </span>
          <span className="font-mono text-base font-bold text-[#172B4D] dark:text-white">
            {move}
          </span>
          <span className="font-mono text-slate-400">/ {totalMoves}</span>
        </div>
      </div>

      {/* Goal Banner */}
      <div className="mx-auto mb-3 max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-center dark:border-slate-800 dark:bg-slate-800/80">
        <div className="font-mono text-[10px] tracking-widest text-slate-500 uppercase dark:text-slate-400">
          Goal
        </div>
        <div className="mt-0.5 text-base font-bold text-[#172B4D] dark:text-white">
          Move {n} disks <span className="text-amber-600 dark:text-amber-400">A</span> →{' '}
          <span className="text-[#2563EB] dark:text-cyan-400">C</span>
        </div>
      </div>

      {/* 3-Peg SVG */}
      <div className="overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox="0 0 620 270"
          className="mx-auto block w-full max-w-2xl"
          role="img"
          aria-label="Tower of Hanoi 3-peg visualization"
        >
          {pegNames.map((peg) => {
            const cx = pegXs[peg];
            const stack = pegs[peg];
            const isFrom = !isComplete && move > 0 && peg === fromPeg;
            const isTo = !isComplete && move > 0 && peg === toPeg;

            const labelColor = isComplete && peg === 'C'
              ? '#059669'
              : isFrom
                ? '#D97706'
                : isTo
                  ? '#2563EB'
                  : '#64748B';

            return (
              <g key={`peg-${peg}`}>
                {/* Base ellipse */}
                <ellipse
                  cx={cx}
                  cy={baseY + 8}
                  rx={68}
                  ry={14}
                  fill="#CBD5E1"
                  stroke={isTo ? '#2563EB' : isFrom ? '#D97706' : '#94A3B8'}
                  strokeWidth={1.5}
                />
                {/* Vertical rod */}
                <rect
                  x={cx - 4}
                  y={pegTopY}
                  width={8}
                  height={baseY - pegTopY + 6}
                  rx={4}
                  fill="#94A3B8"
                />

                {/* Stacked Disks */}
                {stack.map((diskSize, levelIdx) => {
                  const width = 46 + diskSize * 20;
                  const x = cx - width / 2;
                  const y = baseY - (levelIdx + 1) * (diskH + 2);
                  const isMoved = !isComplete && diskSize === movedDisk && peg === toPeg;

                  let fill = '#64748B';
                  let stroke = '#475569';
                  let textFill = '#FFFFFF';
                  if (isComplete) {
                    fill = '#059669';
                    stroke = '#047857';
                    textFill = '#FFFFFF';
                  } else if (isMoved) {
                    fill = '#F59E0B';
                    stroke = '#D97706';
                    textFill = '#0F172A';
                  }

                  return (
                    <g key={`disk-${peg}-${diskSize}`} style={{ transition: 'all 220ms ease' }}>
                      <rect
                        x={x}
                        y={y}
                        width={width}
                        height={diskH}
                        rx={10}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={1.6}
                      />
                      <text
                        x={cx}
                        y={y + diskH / 2 + 5}
                        textAnchor="middle"
                        fill={textFill}
                        className="font-mono text-[13px] font-bold select-none"
                      >
                        {diskSize}
                      </text>
                    </g>
                  );
                })}

                {/* Peg Label */}
                <text
                  x={cx}
                  y={baseY + 34}
                  textAnchor="middle"
                  fill={labelColor}
                  className="font-mono text-[14px] font-bold"
                >
                  {peg}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[10px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          At Rest
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Disk in the Air / Pile Leaving
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
          Where the Pile Goes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
          In Its Final Place
        </span>
      </div>
    </div>
  );
};

