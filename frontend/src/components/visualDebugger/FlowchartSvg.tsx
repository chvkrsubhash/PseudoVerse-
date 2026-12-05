import React from 'react';
import type { StaticAstPreview } from '../../visualDebugger/types';

interface FlowchartSvgProps {
  flowchart: StaticAstPreview['flowchart'] | undefined;
  activeLine: number | null;
}

export const FlowchartSvg: React.FC<FlowchartSvgProps> = ({ flowchart, activeLine }) => {
  if (!flowchart || flowchart.nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-slate-500">
        Write valid Python code to generate a control-flow diagram.
      </div>
    );
  }

  const nodes = flowchart.nodes;
  const edges = flowchart.edges;
  const nodeH = 40;
  const gapY = 24;
  const boxW = 240;
  const cx = 180;
  const svgH = Math.max(240, nodes.length * (nodeH + gapY) + 32);

  const posMap = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, idx) => {
    posMap.set(n.id, { x: cx, y: 20 + idx * (nodeH + gapY) });
  });

  return (
    <div className="overflow-auto rounded border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
      <svg viewBox={`0 0 380 ${svgH}`} className="mx-auto block w-full max-w-[380px]">
        <defs>
          <marker
            id="fc-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L6,3 z" fill="#64748B" />
          </marker>
        </defs>

        {edges.map((e, idx) => {
          const fromPos = posMap.get(e.from);
          const toPos = posMap.get(e.to);
          if (!fromPos || !toPos) return null;

          const isBackEdge = toPos.y < fromPos.y;
          if (isBackEdge) {
            const xRight = cx + boxW / 2 + 26;
            return (
              <path
                key={`fe-${idx}`}
                d={`M ${cx + boxW / 2} ${fromPos.y + nodeH / 2} L ${xRight} ${fromPos.y + nodeH / 2} L ${xRight} ${toPos.y + nodeH / 2} L ${cx + boxW / 2 + 4} ${toPos.y + nodeH / 2}`}
                fill="none"
                stroke="#D97706"
                strokeWidth={1.5}
                strokeDasharray="4 3"
                markerEnd="url(#fc-arrow)"
              />
            );
          }

          return (
            <line
              key={`fe-${idx}`}
              x1={fromPos.x}
              y1={fromPos.y + nodeH}
              x2={toPos.x}
              y2={toPos.y - 3}
              stroke="#64748B"
              strokeWidth={1.5}
              markerEnd="url(#fc-arrow)"
            />
          );
        })}

        {nodes.map((n) => {
          const p = posMap.get(n.id)!;
          const isActive = activeLine !== null && n.line === activeLine && n.kind !== 'start' && n.kind !== 'end';
          const isCond = n.kind === 'condition' || n.kind === 'loop';
          const isPill = n.kind === 'start' || n.kind === 'end';

          let fill = '#FFFFFF';
          let stroke = '#94A3B8';
          let textColor = '#0F172A';

          if (isActive) {
            fill = '#DBEAFE';
            stroke = '#2563EB';
            textColor = '#1E40AF';
          } else if (n.kind === 'start' || n.kind === 'return') {
            fill = '#ECFDF5';
            stroke = '#10B981';
          } else if (n.kind === 'end' || n.kind === 'except') {
            fill = '#FFF1F2';
            stroke = '#F43F5E';
          } else if (isCond) {
            fill = '#FFFBEB';
            stroke = '#F59E0B';
          }

          return (
            <g key={n.id}>
              <rect
                x={p.x - boxW / 2}
                y={p.y}
                width={boxW}
                height={nodeH}
                rx={isPill ? 20 : isCond ? 12 : 6}
                fill={fill}
                stroke={stroke}
                strokeWidth={isActive ? 2.5 : 1.4}
              />
              <text
                x={p.x}
                y={p.y + nodeH / 2 + 4}
                textAnchor="middle"
                fill={textColor}
                className="font-mono text-[11px] font-semibold select-none"
              >
                {n.label}
              </text>
              <text
                x={p.x - boxW / 2 - 8}
                y={p.y + nodeH / 2 + 4}
                textAnchor="end"
                fill="#94A3B8"
                className="font-mono text-[10px]"
              >
                L{n.line}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

