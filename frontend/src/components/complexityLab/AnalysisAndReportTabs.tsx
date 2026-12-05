import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Download, Play, Printer } from 'lucide-react';
import type {
  BenchmarkConfig,
  ComplexityReport,
  CustomRunResult,
  EmpiricalAnalysisResult,
  EmpiricalDataPoint,
  StaticAnalysisResult,
} from '../../complexityLab/types';
import { COMPARISON_PRESETS } from '../../complexityLab/templates';
import {
  exportReportAsCsv,
  exportReportAsHtml,
  exportReportAsJson,
} from '../../complexityLab/reportExporter';
import { exportComplexityReportAsPdf } from '../../utils/exportPdf';
import { PerformanceGraphsPanel } from './PerformanceGraphsPanel';
import { useTheme } from '../../context/ThemeContext';

export type LabBottomTab =
  | 'output'
  | 'test-cases'
  | 'time-complexity'
  | 'space-complexity'
  | 'graphs'
  | 'report'
  | 'compare';

interface AnalysisAndReportTabsProps {
  activeTab: LabBottomTab;
  onChangeTab: (tab: LabBottomTab) => void;
  code: string;
  customResult: CustomRunResult | null;
  staticAnalysis: StaticAnalysisResult | null;
  empiricalAnalysis: EmpiricalAnalysisResult | null;
  livePoints: EmpiricalDataPoint[];
  report: ComplexityReport | null;
  history: ComplexityReport[];
  onLoadReportFromHistory: (rep: ComplexityReport) => void;
  benchmarkConfig: BenchmarkConfig;
  onRunComparison: (
    leftCode: string,
    rightCode: string,
    sizes: number[]
  ) => Promise<{
    leftPoints: EmpiricalDataPoint[];
    rightPoints: EmpiricalDataPoint[];
    matchOutput: boolean;
  }>;
}

export const AnalysisAndReportTabs: React.FC<AnalysisAndReportTabsProps> = ({
  activeTab,
  onChangeTab,
  code,
  customResult,
  staticAnalysis,
  empiricalAnalysis,
  livePoints,
  report,
  history,
  onLoadReportFromHistory,
  onRunComparison,
}) => {
  const { theme } = useTheme();
  const [leftCode, setLeftCode] = useState(COMPARISON_PRESETS[0].leftCode);
  const [rightCode, setRightCode] = useState(COMPARISON_PRESETS[0].rightCode);
  const [leftTitle, setLeftTitle] = useState(COMPARISON_PRESETS[0].leftTitle);
  const [rightTitle, setRightTitle] = useState(COMPARISON_PRESETS[0].rightTitle);
  const [compareSizes, setCompareSizes] = useState<number[]>(COMPARISON_PRESETS[0].sizes);
  const [compareRunning, setCompareRunning] = useState(false);
  const [comparePointsA, setComparePointsA] = useState<EmpiricalDataPoint[]>([]);
  const [comparePointsB, setComparePointsB] = useState<EmpiricalDataPoint[]>([]);
  const [outputsMatch, setOutputsMatch] = useState<boolean | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);

  const tabs: { id: LabBottomTab; label: string }[] = [
    { id: 'output', label: 'Output' },
    { id: 'test-cases', label: 'Test Cases' },
    { id: 'time-complexity', label: 'Time Complexity' },
    { id: 'space-complexity', label: 'Space Complexity' },
    { id: 'graphs', label: 'Performance Graphs' },
    { id: 'report', label: 'Analysis Report' },
    { id: 'compare', label: 'Compare Algorithms' },
  ];

  const handleRunCompare = async () => {
    setCompareRunning(true);
    setCompareError(null);
    try {
      const res = await onRunComparison(leftCode, rightCode, compareSizes);
      setComparePointsA(res.leftPoints);
      setComparePointsB(res.rightPoints);
      setOutputsMatch(res.matchOutput);
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : String(err));
    } finally {
      setCompareRunning(false);
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      {/* Tab Bar */}
      <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-2 pt-2 dark:border-slate-800 dark:bg-slate-900/80">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChangeTab(t.id)}
            className={`rounded-t-md border-x border-t px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === t.id
                ? 'border-slate-200 bg-white text-[#2563EB] dark:border-slate-700 dark:bg-slate-900 dark:text-sky-400'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* 1. OUTPUT TAB */}
        {activeTab === 'output' && (
          <div className="space-y-3 text-xs">
            {!customResult ? (
              <p className="text-slate-500 dark:text-slate-400">
                Click <strong>Run Code</strong> to execute your program against the custom input.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <div className="rounded border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      Return Value
                    </div>
                    <div className="mt-0.5 truncate font-mono font-bold text-[#172B4D] dark:text-white">
                      {customResult.returnValue}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      Exec Time
                    </div>
                    <div className="mt-0.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {customResult.execTimeMs} ms
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      Init / Compile
                    </div>
                    <div className="mt-0.5 font-mono font-bold">
                      {customResult.initTimeMs} / {customResult.compileTimeMs} ms
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      Operations
                    </div>
                    <div className="mt-0.5 font-mono font-bold">
                      {customResult.opsCount ?? 'Not instrumented'}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">
                      Python Mem Peak
                    </div>
                    <div className="mt-0.5 font-mono font-bold">
                      {customResult.peakPythonBytes !== null
                        ? `${(customResult.peakPythonBytes / 1024).toFixed(2)} KB`
                        : 'N/A'}
                    </div>
                  </div>
                </div>

                {customResult.error && (
                  <pre className="overflow-x-auto rounded border border-rose-300 bg-rose-50 p-3 font-mono text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                    {customResult.error}
                  </pre>
                )}

                <div>
                  <div className="mb-1 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Standard Output (stdout)
                  </div>
                  <pre className="min-h-[64px] overflow-x-auto rounded border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-100 dark:border-slate-800">
                    {customResult.stdout || '(no stdout output)'}
                  </pre>
                </div>
              </>
            )}
          </div>
        )}

        {/* 2. TEST CASES TAB */}
        {activeTab === 'test-cases' && (
          <div className="overflow-x-auto text-xs">
            {livePoints.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">
                No benchmark runs recorded yet. Click <strong>Analyze Complexity</strong> to run
                progressive input sizes.
              </p>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-4">Input Size (n)</th>
                    <th className="py-2 pr-4">Median Time</th>
                    <th className="py-2 pr-4">Min / Max</th>
                    <th className="py-2 pr-4">Avg Operations</th>
                    <th className="py-2 pr-4">Python Peak Mem</th>
                    <th className="py-2">Output Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  {livePoints.map((pt) => (
                    <tr key={pt.n}>
                      <td className="py-2 pr-4 font-bold">{pt.n}</td>
                      <td className="py-2 pr-4 text-[#2563EB] dark:text-sky-400">
                        {pt.medianTimeMs} ms
                      </td>
                      <td className="py-2 pr-4 text-slate-500">
                        {pt.minTimeMs} / {pt.maxTimeMs} ms
                      </td>
                      <td className="py-2 pr-4">{pt.avgOps ?? '—'}</td>
                      <td className="py-2 pr-4">
                        {pt.peakPythonBytes !== null
                          ? `${(pt.peakPythonBytes / 1024).toFixed(2)} KB`
                          : 'N/A'}
                      </td>
                      <td className="max-w-[200px] truncate py-2 text-slate-600 dark:text-slate-300">
                        {pt.outputPreview}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* 3. TIME COMPLEXITY TAB (Hybrid Static + Empirical + Line-by-Line) */}
        {activeTab === 'time-complexity' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Static AST Analysis
                </div>
                {staticAnalysis ? (
                  <div className="mt-2 space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Estimated Class:</span>
                      <span className="font-mono text-lg font-bold text-[#2563EB] dark:text-sky-400">
                        {staticAnalysis.estimatedTimeComplexity}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      Loops: {staticAnalysis.loops} · Max Nesting: {staticAnalysis.maxLoopDepth} ·
                      Recursion: {staticAnalysis.recursionDetected ? `Yes (branching ${staticAnalysis.recursionBranching})` : 'No'} ·
                      Sorts: {staticAnalysis.sortingOps} · Confidence: {staticAnalysis.confidence}
                    </div>
                    <ul className="list-disc space-y-1 pl-4 text-[11px] text-slate-500 dark:text-slate-400">
                      {staticAnalysis.limitations.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-2 text-slate-500">Run Analyze Complexity to inspect AST.</p>
                )}
              </div>

              <div className="rounded border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Empirical Curve Fitting
                </div>
                {empiricalAnalysis ? (
                  <div className="mt-2 space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Best Plausible Fit:</span>
                      <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        {empiricalAnalysis.bestFit}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      Confidence: {empiricalAnalysis.confidence} · Data points:{' '}
                      {empiricalAnalysis.points.length}
                    </div>
                    {empiricalAnalysis.allFits.slice(0, 4).map((f) => (
                      <div
                        key={f.complexity}
                        className="flex justify-between font-mono text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <span>{f.complexity}</span>
                        <span>
                          normErr={f.normalizedError} · R²={f.r2}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-slate-500">
                    Run Analyze Complexity to fit empirical growth curves.
                  </p>
                )}
              </div>
            </div>

            {/* Line-by-Line Complexity Explanation */}
            {staticAnalysis && staticAnalysis.lineInsights.length > 0 && (
              <div className="rounded border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="mb-2 text-xs font-bold tracking-wider text-[#172B4D] uppercase dark:text-white">
                  Line-by-Line Complexity Explanation
                </h3>
                <div className="space-y-2">
                  {staticAnalysis.lineInsights.map((ins) => (
                    <div
                      key={ins.line}
                      className="rounded border border-slate-200 bg-slate-50/60 p-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#2563EB] dark:text-sky-400">
                          Line {ins.line}: <code>{ins.code}</code>
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase dark:bg-slate-700">
                          {ins.role}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">{ins.explanation}</p>
                      {ins.suggestion && (
                        <p className="mt-1 font-medium text-amber-700 dark:text-amber-300">
                          Suggestion: {ins.suggestion}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. SPACE COMPLEXITY TAB */}
        {activeTab === 'space-complexity' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold text-slate-500 uppercase">
                  Estimated Auxiliary Space
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-[#2563EB] dark:text-sky-400">
                  {staticAnalysis?.estimatedSpaceComplexity ?? 'Run analysis'}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold text-slate-500 uppercase">
                  Auxiliary Data Structures
                </div>
                <div className="mt-1 font-mono font-semibold">
                  {staticAnalysis && staticAnalysis.auxDataStructures.length > 0
                    ? staticAnalysis.auxDataStructures.join(', ')
                    : 'None detected (O(1) variables)'}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold text-slate-500 uppercase">
                  Recursion Call Stack
                </div>
                <div className="mt-1 font-mono font-semibold">
                  {staticAnalysis?.recursionDetected
                    ? 'Active (contributes O(depth) stack frames)'
                    : 'No recursion detected'}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Note: Python <code>tracemalloc</code> measures Python object allocations inside Pyodide
              separately from total browser JavaScript heap memory.
            </p>
          </div>
        )}

        {/* 5. PERFORMANCE GRAPHS TAB */}
        {activeTab === 'graphs' && (
          <PerformanceGraphsPanel
            points={livePoints}
            empirical={empiricalAnalysis}
            comparePointsA={comparePointsA}
            comparePointsB={comparePointsB}
            compareLabelA={leftTitle}
            compareLabelB={rightTitle}
          />
        )}

        {/* 6. ANALYSIS REPORT TAB */}
        {activeTab === 'report' && (
          <div className="space-y-4 text-xs">
            {!report ? (
              <p className="text-slate-500 dark:text-slate-400">
                Click <strong>Analyze Complexity</strong> to generate a full complexity report.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                  <div>
                    <h3 className="text-sm font-bold text-[#172B4D] dark:text-white">
                      {report.algorithmName} ({report.language.toUpperCase()})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Generated {new Date(report.createdAt).toLocaleString()} ·{' '}
                      {report.benchmarkEnvironment}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => exportComplexityReportAsPdf(report, code)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <Printer className="h-3.5 w-3.5 text-rose-600" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportReportAsHtml(report)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>HTML</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportReportAsCsv(report)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportReportAsJson(report)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="text-[10px] text-slate-500 uppercase">Estimated Time</div>
                    <div className="font-mono text-sm font-bold text-[#2563EB]">
                      {report.estimatedTimeComplexity}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="text-[10px] text-slate-500 uppercase">Estimated Space</div>
                    <div className="font-mono text-sm font-bold">
                      {report.estimatedSpaceComplexity}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="text-[10px] text-slate-500 uppercase">
                      Median / Min / Max
                    </div>
                    <div className="font-mono text-xs font-bold">
                      {report.medianTimeMs} / {report.minTimeMs} / {report.maxTimeMs} ms
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 p-2.5 dark:border-slate-800">
                    <div className="text-[10px] text-slate-500 uppercase">Confidence</div>
                    <div className="font-mono text-sm font-bold">{report.confidence}</div>
                  </div>
                </div>

                {history.length > 0 && (
                  <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                    <div className="mb-2 text-[11px] font-bold text-slate-500 uppercase">
                      Saved Local History (IndexedDB)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {history.slice(0, 6).map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => onLoadReportFromHistory(h)}
                          className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        >
                          {h.algorithmName} · {h.estimatedTimeComplexity}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* 7. COMPARE ALGORITHMS TAB */}
        {activeTab === 'compare' && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {COMPARISON_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setLeftCode(p.leftCode);
                      setRightCode(p.rightCode);
                      setLeftTitle(p.leftTitle);
                      setRightTitle(p.rightTitle);
                      setCompareSizes(p.sizes);
                    }}
                    className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 font-medium hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                  >
                    Preset: {p.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleRunCompare}
                disabled={compareRunning}
                className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{compareRunning ? 'Benchmarking...' : 'Run Comparison'}</span>
              </button>
            </div>

            {compareError && (
              <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 font-mono text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {compareError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="rounded border border-slate-200 dark:border-slate-800">
                <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold dark:border-slate-800 dark:bg-slate-800">
                  {leftTitle}
                </div>
                <div className="h-56">
                  <Editor
                    height="100%"
                    language="python"
                    value={leftCode}
                    theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
                    onChange={(v) => setLeftCode(v ?? '')}
                    options={{ minimap: { enabled: false }, fontSize: 12, automaticLayout: true }}
                  />
                </div>
              </div>

              <div className="rounded border border-slate-200 dark:border-slate-800">
                <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold dark:border-slate-800 dark:bg-slate-800">
                  {rightTitle}
                </div>
                <div className="h-56">
                  <Editor
                    height="100%"
                    language="python"
                    value={rightCode}
                    theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
                    onChange={(v) => setRightCode(v ?? '')}
                    options={{ minimap: { enabled: false }, fontSize: 12, automaticLayout: true }}
                  />
                </div>
              </div>
            </div>

            {outputsMatch !== null && (
              <div
                className={`rounded border px-3 py-2 font-mono text-xs font-semibold ${
                  outputsMatch
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                }`}
              >
                {outputsMatch
                  ? 'Correctness check: Both implementations produced identical outputs across all tested sizes.'
                  : 'Correctness check: Outputs differed between Implementation A and B.'}
              </div>
            )}

            {(comparePointsA.length > 0 || comparePointsB.length > 0) && (
              <PerformanceGraphsPanel
                points={comparePointsA}
                empirical={null}
                comparePointsA={comparePointsA}
                comparePointsB={comparePointsB}
                compareLabelA={leftTitle}
                compareLabelB={rightTitle}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

