import React from 'react';
import type { ExecutionStep } from '../../engine/types';

interface ArrayVisualizerProps {
  step: ExecutionStep;
  compact?: boolean;
  viewMode?: '2d' | '3d';
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

const ViewModeContext = React.createContext<'2d' | '3d'>('2d');

/**
 * Renders either a crisp flat 2D block or an extruded 3D isometric cube in SVG.
 */
const IsoCube3D: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  dx?: number;
  dy?: number;
  label: string;
  topFill: string;
  frontFill: string;
  sideFill: string;
  textFill: string;
  opacity?: number;
}> = ({
  x,
  y,
  w,
  h,
  dx = 12,
  dy = 10,
  label,
  topFill,
  frontFill,
  sideFill,
  textFill,
  opacity = 1,
}) => {
  const is3D = React.useContext(ViewModeContext) === '3d';
  const topPoints = `${x},${y} ${x + dx},${y - dy} ${x + w + dx},${y - dy} ${x + w},${y}`;
  const sidePoints = `${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}`;

  return (
    <g opacity={opacity} style={{ transition: 'all 180ms ease' }}>
      {is3D && (
        <>
          <polygon points={topPoints} fill={topFill} stroke="#334155" strokeWidth={1.2} strokeLinejoin="round" />
          <polygon points={sidePoints} fill={sideFill} stroke="#334155" strokeWidth={1.2} strokeLinejoin="round" />
        </>
      )}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={frontFill}
        stroke="#334155"
        strokeWidth={1.2}
        rx={is3D ? 1 : 4}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + 4}
        textAnchor="middle"
        fill={textFill}
        className="font-mono text-[12px] font-bold select-none"
      >
        {label}
      </text>
    </g>
  );
};

export const ArrayVisualizer: React.FC<ArrayVisualizerProps> = ({
  step,
  compact = false,
  viewMode = '2d',
  svgRef,
}) => {
  const mode = step.visualMode ?? 'bars';

  const getColors = (idx: number): { top: string; front: string; side: string; text: string } => {
    if (step.foundIndex === idx) {
      return { top: '#34D399', front: '#059669', side: '#047857', text: '#FFFFFF' };
    }
    if (step.modifiedIndices.includes(idx)) {
      return { top: '#FDA4AF', front: '#E11D48', side: '#BE123C', text: '#FFFFFF' };
    }
    if (step.comparedIndices.includes(idx)) {
      return { top: '#FDE68A', front: '#F59E0B', side: '#D97706', text: '#0F172A' };
    }
    if (step.pivotIndex === idx || step.activeIndices.includes(idx)) {
      return { top: '#818CF8', front: '#4F46E5', side: '#4338CA', text: '#FFFFFF' };
    }
    if (step.sortedIndices.includes(idx)) {
      return { top: '#A7F3D0', front: '#ECFDF5', side: '#6EE7B7', text: '#065F46' };
    }
    return { top: '#F8FAFC', front: '#FFFFFF', side: '#E2E8F0', text: '#0F172A' };
  };

  const SvgDefs = () => <defs />;

  const renderLegend = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 text-xs dark:border-slate-800">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="inline-block h-2.5 w-2.5 rounded-xs border border-slate-300 bg-white" />
          Default
        </span>
        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-indigo-600" />
          Active / Pointer
        </span>
        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-amber-500" />
          Comparing
        </span>
        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-rose-600" />
          Modified / Write
        </span>
        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-600" />
          Sorted / Found
        </span>
      </div>

      <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white dark:bg-indigo-600">
        {step.operation}
      </span>
    </div>
  );

  const renderCounters = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center gap-4 font-mono">
        <span>
          Comparisons:{' '}
          <strong className="text-slate-900 dark:text-white">{step.counters.comparisons}</strong>
        </span>
        <span>
          Swaps: <strong className="text-slate-900 dark:text-white">{step.counters.swaps}</strong>
        </span>
        <span>
          Writes: <strong className="text-slate-900 dark:text-white">{step.counters.writes}</strong>
        </span>
      </div>
      {step.range && (
        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
          Active Range: [{step.range[0]}..{step.range[1]}]
        </span>
      )}
    </div>
  );

  const canvasWrap = (children: React.ReactNode) => (
    <ViewModeContext.Provider value={viewMode}>
      <div className="sutra-grid-bg overflow-x-auto rounded-md border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
        {children}
      </div>
    </ViewModeContext.Provider>
  );

  // 1. 3D Stepped Complexity Mode (Big O / P vs NP)
  if (mode === 'complexity') {
    const svgW = 640;
    const svgH = 290;
    const blockW = 104;
    const nVal = step.variables.n !== undefined ? Number(step.variables.n) : null;

    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <svg ref={svgRef} viewBox={`0 0 ${svgW} ${svgH}`} className="mx-auto h-auto w-full max-w-2xl select-none">
            <SvgDefs />
            {step.array.map((val, idx) => {
              const label = step.labels?.[idx] ?? `O(?)`;
              const baseH = 34 + idx * 22;
              const x = 42 + idx * 142;
              const y = svgH - 36 - baseH;
              const isActive = step.activeIndices.includes(idx);

              // Compute 3D unit cube positions on top of the pedestal
              const cubePositions: { cx: number; cy: number; cw: number; ch: number }[] = [];
              if (val > 0) {
                if (idx === 3) {
                  // n x n grid for O(n^2) or exponential
                  const side = Math.min(5, Math.max(1, nVal !== null ? Math.min(nVal, 5) : Math.round(Math.sqrt(val))));
                  const cw = Math.max(11, Math.floor(74 / side));
                  const ch = Math.max(8, Math.floor(cw * 0.65));
                  for (let r = 0; r < side; r++) {
                    for (let c = 0; c < side; c++) {
                      cubePositions.push({
                        cx: x + 10 + c * (cw + 2) + (side - 1 - r) * 3,
                        cy: y - 12 - (side - 1 - r) * 9,
                        cw,
                        ch,
                      });
                    }
                  }
                } else {
                  const rowCount = Math.min(5, Math.max(1, val));
                  const cw = Math.min(20, Math.floor(82 / rowCount));
                  const ch = 12;
                  for (let c = 0; c < rowCount; c++) {
                    cubePositions.push({
                      cx: x + 12 + c * (cw + 3),
                      cy: y - 14,
                      cw,
                      ch,
                    });
                  }
                }
              }

              return (
                <g key={label}>
                  {/* Dark 3D pedestal */}
                  <IsoCube3D
                    x={x}
                    y={y}
                    w={blockW}
                    h={baseH}
                    dx={16}
                    dy={12}
                    label={label}
                    topFill="#F8FAFC"
                    frontFill="#0F172A"
                    sideFill="#334155"
                    textFill="#FFFFFF"
                  />
                  {/* Dynamic 3D unit cubes on top */}
                  {cubePositions.map((pos, cIdx) => (
                    <IsoCube3D
                      key={cIdx}
                      x={pos.cx}
                      y={pos.cy}
                      w={pos.cw}
                      h={pos.ch}
                      dx={5}
                      dy={4}
                      label=""
                      topFill={isActive ? '#818CF8' : '#F8FAFC'}
                      frontFill={isActive ? '#4F46E5' : '#FFFFFF'}
                      sideFill={isActive ? '#4338CA' : '#E2E8F0'}
                      textFill="#0F172A"
                    />
                  ))}
                  {/* n = X callout badge on the last pedestal */}
                  {idx === 3 && nVal !== null && (
                    <g>
                      <line
                        x1={x + blockW / 2}
                        y1={y - 52}
                        x2={x + blockW / 2}
                        y2={y - 72}
                        stroke="#4F46E5"
                        strokeWidth={1.5}
                      />
                      <circle cx={x + blockW / 2} cy={y - 52} r={3} fill="#4F46E5" />
                      <rect x={x + blockW / 2 - 28} y={y - 92} width={56} height={20} rx={4} fill="#4F46E5" />
                      <text
                        x={x + blockW / 2}
                        y={y - 78}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        className="font-mono text-[10px] font-bold"
                      >
                        n = {nVal}
                      </text>
                    </g>
                  )}
                  {/* Exact step count badge */}
                  <rect
                    x={x + 6}
                    y={svgH - 26}
                    width={blockW - 12}
                    height={20}
                    rx={4}
                    fill={isActive ? '#4F46E5' : '#0F172A'}
                  />
                  <text
                    x={x + blockW / 2}
                    y={svgH - 12}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="font-mono text-[10px] font-semibold"
                  >
                    {val} step{val === 1 ? '' : 's'}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 2. 3D Memory & Pointers / Indexed Cells / Queue Mode
  if (mode === 'memory' || mode === 'cells' || mode === 'queue') {
    const totalSlots = step.capacity ?? Math.max(step.array.length, 1);
    const slotW = 54;
    const gap = 10;
    const padX = 32;
    const svgW = Math.max(460, padX * 2 + totalSlots * (slotW + gap) + 24);
    const svgH = step.secondaryArray?.length ? 255 : 210;
    const baseY = 128;

    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <svg ref={svgRef} viewBox={`0 0 ${svgW} ${svgH}`} className="mx-auto h-auto w-full max-w-4xl select-none">
            <SvgDefs />
            {/* 3D Extruded Platform Base */}
            <polygon
              points={`${padX - 10},${baseY + 20} ${padX + 6},${baseY - 4} ${padX + totalSlots * (slotW + gap) + 12},${baseY - 4} ${padX + totalSlots * (slotW + gap) - 4},${baseY + 20}`}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.8}
            />
            {/* Dark 3D Front Rail */}
            <rect
              x={padX - 10}
              y={baseY + 20}
              width={totalSlots * (slotW + gap) + 6}
              height={22}
              rx={2}
              fill="#0F172A"
            />
            {/* Hatched Right End Cap */}
            <polygon
              points={`${padX + totalSlots * (slotW + gap) - 4},${baseY + 20} ${padX + totalSlots * (slotW + gap) + 12},${baseY - 4} ${padX + totalSlots * (slotW + gap) + 12},${baseY + 18} ${padX + totalSlots * (slotW + gap) - 4},${baseY + 42}`}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.5}
            />
            <polygon
              points={`${padX + totalSlots * (slotW + gap) - 4},${baseY + 20} ${padX + totalSlots * (slotW + gap) + 12},${baseY - 4} ${padX + totalSlots * (slotW + gap) + 12},${baseY + 18} ${padX + totalSlots * (slotW + gap) - 4},${baseY + 42}`}
              fill="#E2E8F0"
              stroke="#0F172A"
              strokeWidth={1.5}
            />

            {Array.from({ length: totalSlots }).map((_, idx) => {
              const cx = padX + idx * (slotW + gap);
              const hasVal =
                idx < step.array.length && !(mode === 'queue' && step.capacity && step.array[idx] === 0);
              const displayVal = step.labels?.[idx] ?? (hasVal ? String(step.array[idx]) : '');
              const railLabel = mode === 'memory' ? (step.labels?.[idx] ?? String(100 + idx)) : String(idx);
              const ptrs = step.pointers?.[idx] ?? [];
              const colors = getColors(idx);
              const inRange = step.range ? idx >= step.range[0] && idx <= step.range[1] : false;

              return (
                <g key={idx}>
                  {/* Recessed slot pad */}
                  <rect
                    x={cx}
                    y={baseY + 2}
                    width={slotW - 6}
                    height={14}
                    rx={3}
                    fill="#EEF2FF"
                    stroke="#4F46E5"
                    strokeWidth={1}
                    strokeDasharray={hasVal ? undefined : '3 2'}
                  />
                  {/* Active range underline */}
                  {inRange && (
                    <rect
                      x={cx - 2}
                      y={baseY + 18}
                      width={slotW - 2}
                      height={3}
                      fill="#4F46E5"
                    />
                  )}
                  {/* 3D Cube if occupied */}
                  {hasVal && (
                    <IsoCube3D
                      x={cx}
                      y={baseY - 32}
                      w={slotW - 8}
                      h={36}
                      dx={10}
                      dy={8}
                      label={displayVal}
                      topFill={colors.top}
                      frontFill={colors.front}
                      textFill={colors.text}
                      sideFill={colors.side}
                    />
                  )}
                  {/* Rail index / address */}
                  <text
                    x={cx + (slotW - 8) / 2}
                    y={baseY + 35}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="font-mono text-[10px] font-semibold"
                  >
                    {railLabel}
                  </text>
                  {/* Floating Pointer Callout Badges */}
                  {ptrs.length > 0 && (
                    <g>
                      <line
                        x1={cx + (slotW - 8) / 2}
                        y1={baseY - 38}
                        x2={cx + (slotW - 8) / 2}
                        y2={baseY - 62}
                        stroke="#4F46E5"
                        strokeWidth={1.5}
                      />
                      <circle cx={cx + (slotW - 8) / 2} cy={baseY - 38} r={3} fill="#4F46E5" />
                      <rect
                        x={cx - 4}
                        y={baseY - 82}
                        width={Math.max(slotW, ptrs.join(' ').length * 7 + 12)}
                        height={20}
                        rx={4}
                        fill="#4F46E5"
                      />
                      <text
                        x={cx - 4 + Math.max(slotW, ptrs.join(' ').length * 7 + 12) / 2}
                        y={baseY - 68}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        className="font-mono text-[10px] font-bold"
                      >
                        {ptrs.join(', ')}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Optional Aux / Prefix / LPS row */}
            {step.secondaryArray && step.secondaryArray.length > 0 && (
              <g transform={`translate(${padX}, ${baseY + 62})`}>
                <text x={0} y={16} fill="#0F172A" className="font-mono text-[11px] font-bold">
                  AUX:
                </text>
                {step.secondaryArray.map((v, i) => (
                  <g key={i} transform={`translate(${40 + i * 44}, 0)`}>
                    <rect x={0} y={0} width={38} height={24} rx={3} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.2} />
                    <text x={19} y={16} textAnchor="middle" fill="#0F172A" className="font-mono text-[11px] font-bold">
                      {v}
                    </text>
                  </g>
                ))}
              </g>
            )}
          </svg>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 3. 3D Linked List Mode (Singly & Doubly)
  if (mode === 'linked-list') {
    const isDoubly = Boolean(step.doubly);
    const nodeW = isDoubly ? 86 : 70;
    const ptrW = 18;
    const gap = 36;
    const padX = isDoubly ? 64 : 32;
    const count = Math.max(1, step.array.length);
    const totalW = padX * 2 + count * (nodeW + gap) + 30;
    const svgW = Math.max(500, totalW);
    const svgH = 215;
    const baseY = 136;

    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <svg ref={svgRef} viewBox={`0 0 ${svgW} ${svgH}`} className="mx-auto h-auto w-full max-w-4xl select-none">
            <SvgDefs />
            {/* 3D Extruded Platform Base */}
            <polygon
              points={`18,${baseY + 20} ${32},${baseY - 4} ${svgW - 14},${baseY - 4} ${svgW - 28},${baseY + 20}`}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.8}
            />
            <rect x={18} y={baseY + 20} width={svgW - 46} height={22} rx={2} fill="#0F172A" />
            <polygon
              points={`${svgW - 28},${baseY + 20} ${svgW - 14},${baseY - 4} ${svgW - 14},${baseY + 18} ${svgW - 28},${baseY + 42}`}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.5}
            />
            <polygon
              points={`${svgW - 28},${baseY + 20} ${svgW - 14},${baseY - 4} ${svgW - 14},${baseY + 18} ${svgW - 28},${baseY + 42}`}
              fill="#E2E8F0"
              stroke="#0F172A"
              strokeWidth={1.5}
            />
            <text x={svgW / 2 - 8} y={baseY + 35} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[10px] font-bold tracking-widest">
              {isDoubly ? 'DOUBLY LINKED LIST' : 'SINGLY LINKED LIST'}
            </text>

            {step.array.length === 0 ? (
              <text x={svgW / 2} y={90} textAnchor="middle" fill="#64748B" className="font-mono text-xs">
                head → null
              </text>
            ) : (
              step.array.map((val, idx) => {
                const nx = padX + idx * (nodeW + gap);
                const ny = baseY - 28;
                const nh = 36;
                const colors = getColors(idx);
                const ptrs = step.pointers?.[idx] ?? [];

                return (
                  <g key={idx}>
                    {/* 3D Node Cube */}
                    <IsoCube3D
                      x={nx}
                      y={ny}
                      w={nodeW}
                      h={nh}
                      dx={10}
                      dy={8}
                      label={String(val)}
                      topFill={colors.top}
                      frontFill={colors.front}
                      textFill={colors.text}
                      sideFill={colors.side}
                    />

                    {/* Left prev compartment for Doubly Linked List */}
                    {isDoubly && (
                      <g>
                        <rect x={nx} y={ny} width={ptrW} height={nh} fill="#E0E7FF" stroke="#0F172A" strokeWidth={1.3} />
                        <circle cx={nx + ptrW / 2} cy={ny + nh / 2} r={2.5} fill="#0F172A" />
                      </g>
                    )}

                    {/* Right next compartment */}
                    <g>
                      <rect
                        x={nx + nodeW - ptrW}
                        y={ny}
                        width={ptrW}
                        height={nh}
                        fill="#E0E7FF"
                        stroke="#0F172A"
                        strokeWidth={1.3}
                      />
                      <circle cx={nx + nodeW - ptrW / 2} cy={ny + nh / 2} r={2.5} fill="#0F172A" />
                    </g>

                    {/* Leftmost null pointer for Doubly Linked List */}
                    {isDoubly && idx === 0 && (
                      <g>
                        <line x1={nx} y1={ny + 12} x2={nx - 22} y2={ny + 12} stroke="#0F172A" strokeWidth={1.5} />
                        <polygon points={`${nx - 22},${ny + 8} ${nx - 28},${ny + 12} ${nx - 22},${ny + 16}`} fill="#0F172A" />
                        <rect x={nx - 58} y={ny + 3} width={30} height={18} rx={4} fill="#E7E1D8" />
                        <text x={nx - 43} y={ny + 15} textAnchor="middle" fill="#0F172A" className="font-mono text-[10px] font-semibold">
                          null
                        </text>
                      </g>
                    )}

                    {/* Links between nodes or trailing null */}
                    {idx < step.array.length - 1 ? (
                      <g>
                        {/* Forward next arrow */}
                        <line
                          x1={nx + nodeW + 10}
                          y1={ny + 11}
                          x2={nx + nodeW + gap - 4}
                          y2={ny + 11}
                          stroke="#0F172A"
                          strokeWidth={1.6}
                        />
                        <polygon
                          points={`${nx + nodeW + gap - 4},${ny + 7} ${nx + nodeW + gap + 2},${ny + 11} ${nx + nodeW + gap - 4},${ny + 15}`}
                          fill="#4F46E5"
                        />
                        {/* Backward prev arrow for Doubly Linked List */}
                        {isDoubly && (
                          <g>
                            <line
                              x1={nx + nodeW + gap}
                              y1={ny + 25}
                              x2={nx + nodeW + 14}
                              y2={ny + 25}
                              stroke="#0F172A"
                              strokeWidth={1.5}
                            />
                            <polygon
                              points={`${nx + nodeW + 14},${ny + 21} ${nx + nodeW + 8},${ny + 25} ${nx + nodeW + 14},${ny + 29}`}
                              fill="#0F172A"
                            />
                          </g>
                        )}
                      </g>
                    ) : (
                      <g>
                        <line x1={nx + nodeW + 10} y1={ny + 18} x2={nx + nodeW + 28} y2={ny + 18} stroke="#0F172A" strokeWidth={1.5} />
                        <polygon points={`${nx + nodeW + 28},${ny + 14} ${nx + nodeW + 34},${ny + 18} ${nx + nodeW + 28},${ny + 22}`} fill="#0F172A" />
                        <rect x={nx + nodeW + 36} y={ny + 9} width={32} height={18} rx={4} fill="#E7E1D8" />
                        <text x={nx + nodeW + 52} y={ny + 21} textAnchor="middle" fill="#0F172A" className="font-mono text-[10px] font-semibold">
                          null
                        </text>
                      </g>
                    )}

                    {/* Floating Pointer Callout Badges */}
                    {ptrs.length > 0 && (
                      <g>
                        <line x1={nx + nodeW / 2} y1={ny - 6} x2={nx + nodeW / 2} y2={ny - 28} stroke="#0F172A" strokeWidth={1.5} />
                        <circle cx={nx + nodeW / 2} cy={ny - 6} r={3} fill="#0F172A" />
                        <rect x={nx + 6} y={ny - 48} width={nodeW - 12} height={20} rx={4} fill="#0F172A" />
                        <text x={nx + nodeW / 2} y={ny - 34} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[10px] font-bold">
                          {ptrs.join(',')}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })
            )}
          </svg>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 4. 3D Stack (LIFO) Mode
  if (mode === 'stack') {
    const svgW = 460;
    const svgH = 260;
    const boxW = 94;
    const boxH = 28;
    const baseX = 180;
    const baseY = 205;

    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <svg ref={svgRef} viewBox={`0 0 ${svgW} ${svgH}`} className="mx-auto h-auto w-full max-w-xl select-none">
            <SvgDefs />
            {/* 3D Stack System Base */}
            <IsoCube3D
              x={baseX - 24}
              y={baseY}
              w={boxW + 48}
              h={22}
              dx={16}
              dy={12}
              label="STACK SYSTEM"
              topFill="#EEF2FF"
              frontFill="#0F172A"
              sideFill="#334155"
              textFill="#FFFFFF"
            />
            {/* Dashed 3D Tower Wireframe */}
            <rect
              x={baseX - 4}
              y={38}
              width={boxW + 8}
              height={baseY - 40}
              fill="none"
              stroke="#0F172A"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
            <rect x={44} y={38} width={86} height={26} rx={4} fill="#0F172A" />
            <text x={87} y={55} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[10px] font-bold">
              Stack (LIFO)
            </text>

            {step.array.length === 0 ? (
              <text x={baseX + boxW / 2} y={130} textAnchor="middle" fill="#64748B" className="font-mono text-xs">
                EMPTY
              </text>
            ) : (
              step.array.map((val, idx) => {
                const cy = baseY - 26 - idx * (boxH + 4);
                const isTop = idx === step.array.length - 1;
                const label = step.labels?.[idx] ?? String(val);
                const colors = getColors(idx);
                return (
                  <g key={idx}>
                    <IsoCube3D
                      x={baseX}
                      y={cy}
                      w={boxW}
                      h={boxH}
                      dx={12}
                      dy={9}
                      label={label}
                      topFill={colors.top}
                      frontFill={colors.front}
                      textFill={colors.text}
                      sideFill={colors.side}
                    />
                    {isTop && (
                      <g>
                        <line x1={baseX} y1={cy + 14} x2={baseX - 24} y2={cy + 14} stroke="#4F46E5" strokeWidth={1.5} />
                        <circle cx={baseX} cy={cy + 14} r={3} fill="#4F46E5" />
                        <rect x={baseX - 64} y={cy + 4} width={40} height={20} rx={4} fill="#4F46E5" />
                        <text x={baseX - 44} y={cy + 18} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[10px] font-bold">
                          top
                        </text>
                      </g>
                    )}
                  </g>
                );
              })
            )}
          </svg>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 5. 2D Matrix Mode
  if (mode === 'matrix' && step.matrix) {
    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <div className="overflow-x-auto py-4">
            <div className="mx-auto w-fit space-y-1.5 rounded-md border-2 border-[#0F172A] bg-white p-3 shadow-[4px_4px_0px_#0F172A] dark:border-slate-700 dark:bg-slate-900">
              {step.matrix.map((row, r) => (
                <div key={r} className="flex items-center gap-1.5">
                  <span className="w-6 font-mono text-[10px] font-bold text-slate-500">r{r}</span>
                  {row.map((val, c) => {
                    const isActive = step.activeCell?.[0] === r && step.activeCell?.[1] === c;
                    const isFound = step.foundIndex !== null && isActive;
                    return (
                      <div
                        key={c}
                        className={`flex h-12 w-12 items-center justify-center rounded border-2 font-mono text-sm font-bold transition-all ${
                          isFound
                            ? 'border-[#0F172A] bg-[#4F46E5] text-white shadow-[2px_2px_0px_#0F172A]'
                            : isActive
                              ? 'border-[#0F172A] bg-[#EEF2FF] text-[#4F46E5] ring-2 ring-[#4F46E5]'
                              : 'border-[#0F172A] bg-white text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 6. Merge Intervals Mode
  if (mode === 'intervals' && step.intervals) {
    const maxCoord = Math.max(1, ...step.intervals.flat());
    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <div className="space-y-2 py-3">
            {step.intervals.map(([s, e], idx) => {
              const leftPct = (s / maxCoord) * 85;
              const widthPct = Math.max(6, ((e - s) / maxCoord) * 85);
              return (
                <div key={idx} className="flex items-center gap-3">
                  <span className="w-16 rounded bg-[#0F172A] px-1.5 py-0.5 text-center font-mono text-xs text-white">
                    [{s},{e}]
                  </span>
                  <div className="relative h-6 flex-1 rounded border border-[#0F172A]/25 bg-white dark:bg-slate-800">
                    <div
                      className="bg-indigo-500/85 absolute top-1 h-4 rounded border border-indigo-700"
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 6.5. 3D Isometric Tree & Graph Mode
  if ((mode === 'tree' || mode === 'graph') && step.graphNodes) {
    const svgW = 580;
    const svgH = 260;
    const nodeMap = new Map(step.graphNodes.map((n) => [n.id, n]));

    return (
      <div className="flex w-full flex-col gap-3">
        {renderLegend()}
        {canvasWrap(
          <svg ref={svgRef} viewBox={`0 0 ${svgW} ${svgH}`} className="mx-auto h-auto w-full max-w-3xl select-none">
            <SvgDefs />
            <defs>
              <marker id="sutra-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
              </marker>
            </defs>

            {/* Edges */}
            {(step.graphEdges ?? []).map((edge, eIdx) => {
              const u = nodeMap.get(edge.from);
              const v = nodeMap.get(edge.to);
              if (!u || !v) return null;
              const isHighlighted = edge.active || edge.inMst;
              const midX = (u.x + v.x) / 2;
              const midY = (u.y + v.y) / 2;
              return (
                <g key={eIdx}>
                  <line
                    x1={u.x}
                    y1={u.y}
                    x2={v.x}
                    y2={v.y}
                    stroke={isHighlighted ? '#4F46E5' : '#0F172A'}
                    strokeWidth={isHighlighted ? 2.8 : 1.5}
                    strokeOpacity={isHighlighted ? 1 : 0.55}
                    markerEnd={edge.directed ? 'url(#sutra-arrow)' : undefined}
                  />
                  {edge.weight !== undefined && (
                    <g>
                      <rect x={midX - 10} y={midY - 9} width={20} height={16} rx={3} fill="#F8FAFC" stroke="#0F172A" strokeWidth={1} />
                      <text x={midX} y={midY + 3} textAnchor="middle" fill="#0F172A" className="font-mono text-[10px] font-bold">
                        {edge.weight}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* 3D Isometric Node Cubes */}
            {step.graphNodes.map((node) => {
              const colors = getColors(node.id);
              const w = 38;
              const h = 28;
              const nx = node.x - w / 2;
              const ny = node.y - h / 2;
              return (
                <g key={node.id}>
                  <IsoCube3D
                    x={nx}
                    y={ny}
                    w={w}
                    h={h}
                    dx={8}
                    dy={6}
                    label={node.label}
                    topFill={colors.top}
                    frontFill={colors.front}
                    textFill={colors.text}
                    sideFill={colors.side}
                  />
                  {node.badge && (
                    <g>
                      <rect x={node.x - 18} y={ny - 24} width={36} height={16} rx={3} fill="#0F172A" />
                      <text x={node.x} y={ny - 12} textAnchor="middle" fill="#FFFFFF" className="font-mono text-[9px] font-bold">
                        {node.badge}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        )}
        {renderCounters()}
      </div>
    );
  }

  // 7. 3D Isometric Bar Chart Mode (Sorting & Searching)
  const { array, range, pivotIndex } = step;
  const minVal = Math.min(...array, 0);
  const maxVal = Math.max(...array, 1);
  const span = Math.max(1, maxVal - minVal);

  const svgWidth = Math.max(480, array.length * 52 + 30);
  const svgHeight = compact ? 220 : 290;
  const paddingX = 28;
  const paddingTop = 36;
  const paddingBottom = 42;
  const chartHeight = svgHeight - paddingTop - paddingBottom;
  const availableWidth = svgWidth - paddingX * 2;
  const slotWidth = availableWidth / Math.max(1, array.length);
  const barWidth = Math.min(40, Math.max(16, slotWidth * 0.64));

  return (
    <div className="flex w-full flex-col gap-3">
      {renderLegend()}
      {canvasWrap(
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="mx-auto h-auto w-full max-w-4xl select-none"
          role="img"
          aria-label="3D Isometric algorithm visualization"
        >
          <SvgDefs />
          {/* Dark 3D Base Rail */}
          <rect
            x={paddingX - 10}
            y={svgHeight - 34}
            width={availableWidth + 24}
            height={22}
            rx={2}
            fill="#0F172A"
          />

          {range && range[0] <= range[1] && (
            <rect
              x={paddingX + range[0] * slotWidth - 4}
              y={10}
              width={(range[1] - range[0] + 1) * slotWidth + 8}
              height={svgHeight - 46}
              rx={4}
              fill="#4F46E5"
              fillOpacity={0.07}
              stroke="#4F46E5"
              strokeOpacity={0.5}
              strokeDasharray="4 3"
            />
          )}

          {array.map((val, idx) => {
            const normalized = (val - minVal) / span;
            const barHeight = Math.max(24, normalized * (chartHeight - 24) + 24);
            const x = paddingX + idx * slotWidth + (slotWidth - barWidth) / 2;
            const y = paddingTop + (chartHeight - barHeight);
            const colors = getColors(idx);
            const isOutOfRange = range ? idx < range[0] || idx > range[1] : false;

            return (
              <g key={idx}>
                <IsoCube3D
                  x={x}
                  y={y}
                  w={barWidth}
                  h={barHeight}
                  dx={9}
                  dy={7}
                  label={String(val)}
                  topFill={colors.top}
                  frontFill={colors.front}
                  textFill={colors.text}
                  sideFill={colors.side}
                  opacity={isOutOfRange ? 0.35 : 1}
                />
                <text
                  x={x + barWidth / 2}
                  y={svgHeight - 19}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="font-mono text-[10px] font-semibold"
                >
                  {idx}
                </text>
                {pivotIndex === idx && (
                  <g>
                    <rect x={x + barWidth / 2 - 20} y={8} width={40} height={16} rx={3} fill="#4F46E5" />
                    <text
                      x={x + barWidth / 2}
                      y={19}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="font-mono text-[9px] font-bold uppercase"
                    >
                      PIVOT
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {renderCounters()}
    </div>
  );
};
