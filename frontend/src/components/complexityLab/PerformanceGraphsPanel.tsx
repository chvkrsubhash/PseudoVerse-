import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { Download, Maximize2, Minimize2 } from 'lucide-react';
import type {
  EmpiricalAnalysisResult,
  EmpiricalDataPoint,
} from '../../complexityLab/types';
import { useTheme } from '../../context/ThemeContext';

type GraphView = 'time' | 'ops' | 'memory' | 'curves' | 'compare';

interface PerformanceGraphsPanelProps {
  points: EmpiricalDataPoint[];
  empirical: EmpiricalAnalysisResult | null;
  comparePointsA?: EmpiricalDataPoint[];
  comparePointsB?: EmpiricalDataPoint[];
  compareLabelA?: string;
  compareLabelB?: string;
}

export const PerformanceGraphsPanel: React.FC<PerformanceGraphsPanelProps> = ({
  points,
  empirical,
  comparePointsA = [],
  comparePointsB = [],
  compareLabelA = 'Implementation A',
  compareLabelB = 'Implementation B',
}) => {
  const { theme } = useTheme();
  const plotRef = useRef<HTMLDivElement | null>(null);
  const [graphView, setGraphView] = useState<GraphView>('time');
  const [logScale, setLogScale] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isDark = theme === 'dark';

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;

    const textColor = isDark ? '#E2E8F0' : '#0F172A';
    const gridColor = isDark ? '#1E293B' : '#E2E8F0';
    const bgColor = isDark ? '#0F172A' : '#FFFFFF';

    let traces: Plotly.Data[] = [];
    let title = 'Execution Time vs Input Size';
    let yTitle = 'Time (ms)';

    if (graphView === 'time') {
      title = 'Execution Time vs Input Size';
      yTitle = 'Median Execution Time (ms)';
      traces = [
        {
          x: points.map((p) => p.n),
          y: points.map((p) => p.medianTimeMs),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Median Time (ms)',
          line: { color: '#2563EB', width: 2.5 },
          marker: { size: 7 },
        },
        {
          x: points.map((p) => p.n),
          y: points.map((p) => p.minTimeMs),
          type: 'scatter',
          mode: 'lines',
          name: 'Min Time (ms)',
          line: { color: '#10B981', width: 1.5, dash: 'dot' },
        },
        {
          x: points.map((p) => p.n),
          y: points.map((p) => p.maxTimeMs),
          type: 'scatter',
          mode: 'lines',
          name: 'Max Time (ms)',
          line: { color: '#F59E0B', width: 1.5, dash: 'dot' },
        },
      ];
    } else if (graphView === 'ops') {
      title = 'Operation Count vs Input Size';
      yTitle = 'Instrumented Operations';
      const opsPoints = points.filter((p) => p.avgOps !== null);
      traces = [
        {
          x: opsPoints.map((p) => p.n),
          y: opsPoints.map((p) => p.avgOps as number),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Avg Operations',
          line: { color: '#7C3AED', width: 2.5 },
          marker: { size: 7 },
        },
      ];
    } else if (graphView === 'memory') {
      title = 'Memory Consumption vs Input Size';
      yTitle = 'Peak Python Allocation (KB)';
      const pyMem = points.filter((p) => p.peakPythonBytes !== null);
      const heapMem = points.filter((p) => p.browserHeapBytes !== null);
      traces = [
        {
          x: pyMem.map((p) => p.n),
          y: pyMem.map((p) => Number(((p.peakPythonBytes ?? 0) / 1024).toFixed(2))),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Python tracemalloc Peak (KB)',
          line: { color: '#059669', width: 2.5 },
        },
        {
          x: heapMem.map((p) => p.n),
          y: heapMem.map((p) => Number(((p.browserHeapBytes ?? 0) / (1024 * 1024)).toFixed(2))),
          type: 'scatter',
          mode: 'lines+markers',
          name: 'Browser JS Heap (MB)',
          yaxis: 'y2',
          line: { color: '#D97706', width: 2, dash: 'dash' },
        },
      ];
    } else if (graphView === 'curves') {
      title = 'Complexity Curve Comparison';
      const hasOps = points.length > 0 && points.every((p) => p.avgOps !== null);
      yTitle = hasOps ? 'Operations (Measured vs Fitted)' : 'Time ms (Measured vs Fitted)';
      const xs = points.map((p) => p.n);
      const ys = hasOps ? points.map((p) => p.avgOps as number) : points.map((p) => p.medianTimeMs);

      traces = [
        {
          x: xs,
          y: ys,
          type: 'scatter',
          mode: 'markers+lines',
          name: 'Measured',
          line: { color: '#2563EB', width: 3 },
          marker: { size: 8 },
        },
      ];

      if (empirical?.allFits) {
        const palette = ['#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
        empirical.allFits.slice(0, 4).forEach((fit, idx) => {
          traces.push({
            x: xs,
            y: fit.predictedY,
            type: 'scatter',
            mode: 'lines',
            name: `${fit.complexity} (err=${fit.normalizedError})`,
            line: { color: palette[idx % palette.length], width: 1.8, dash: 'dash' },
          });
        });
      }
    } else if (graphView === 'compare') {
      title = 'Algorithm Comparison (Identical Inputs)';
      yTitle = 'Median Execution Time (ms)';
      traces = [
        {
          x: comparePointsA.map((p) => p.n),
          y: comparePointsA.map((p) => p.medianTimeMs),
          type: 'scatter',
          mode: 'lines+markers',
          name: compareLabelA,
          line: { color: '#2563EB', width: 2.5 },
        },
        {
          x: comparePointsB.map((p) => p.n),
          y: comparePointsB.map((p) => p.medianTimeMs),
          type: 'scatter',
          mode: 'lines+markers',
          name: compareLabelB,
          line: { color: '#10B981', width: 2.5 },
        },
      ];
    }

    const layout: Partial<Plotly.Layout> = {
      title: { text: title, font: { size: 14, color: textColor } },
      paper_bgcolor: bgColor,
      plot_bgcolor: bgColor,
      font: { color: textColor, size: 11 },
      margin: { t: 44, r: graphView === 'memory' ? 60 : 24, b: 48, l: 60 },
      xaxis: {
        title: { text: 'Input Size (n)' },
        gridcolor: gridColor,
        type: logScale ? 'log' : 'linear',
      },
      yaxis: {
        title: { text: yTitle },
        gridcolor: gridColor,
        type: logScale ? 'log' : 'linear',
      },
      ...(graphView === 'memory'
        ? {
            yaxis2: {
              title: { text: 'Browser Heap (MB)' },
              overlaying: 'y',
              side: 'right',
              showgrid: false,
            },
          }
        : {}),
      legend: { orientation: 'h', y: -0.22 },
      hovermode: 'x unified',
    };

    Plotly.react(el, traces, layout, { responsive: true, displaylogo: false });
  }, [
    points,
    empirical,
    comparePointsA,
    comparePointsB,
    compareLabelA,
    compareLabelB,
    graphView,
    logScale,
    isDark,
  ]);

  const handleExportPng = () => {
    if (!plotRef.current) return;
    Plotly.downloadImage(plotRef.current, {
      format: 'png',
      width: 1000,
      height: 550,
      filename: `pseudoverse-${graphView}-graph`,
    });
  };

  const handleExportCsv = () => {
    const src = graphView === 'compare' ? comparePointsA : points;
    const header = ['n', 'medianTimeMs', 'minTimeMs', 'maxTimeMs', 'avgOps', 'peakPythonBytes'];
    const rows = src.map((p) => [
      p.n,
      p.medianTimeMs,
      p.minTimeMs,
      p.maxTimeMs,
      p.avgOps ?? '',
      p.peakPythonBytes ?? '',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pseudoverse-${graphView}-data.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const views: { id: GraphView; label: string }[] = [
    { id: 'time', label: 'Time vs n' },
    { id: 'ops', label: 'Ops vs n' },
    { id: 'memory', label: 'Memory vs n' },
    { id: 'curves', label: 'Curve Fit' },
    { id: 'compare', label: 'A vs B' },
  ];

  return (
    <div
      className={`rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 ${
        isFullscreen ? 'fixed inset-3 z-50 flex flex-col shadow-2xl' : ''
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setGraphView(v.id)}
              className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                graphView === v.id
                  ? 'border-[#2563EB] bg-[#2563EB] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLogScale((s) => !s)}
            className={`rounded border px-2.5 py-1 text-xs font-medium ${
              logScale
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {logScale ? 'Log Scale' : 'Linear Scale'}
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            title="Toggle graph fullscreen"
            className="rounded border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {points.length === 0 && graphView !== 'compare' ? (
        <div className="flex h-64 items-center justify-center rounded border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Click "Analyze Complexity" to run benchmarks and plot live performance curves.
        </div>
      ) : (
        <div ref={plotRef} className={isFullscreen ? 'flex-1' : 'h-[360px] w-full'} />
      )}
    </div>
  );
};

