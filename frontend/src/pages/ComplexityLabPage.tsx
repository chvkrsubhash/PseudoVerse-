import React, { useEffect, useState } from 'react';
import { FileText, Lock } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { exportComplexityReportAsPdf } from '../utils/exportPdf';
import { MonacoCodePanel } from '../components/complexityLab/MonacoCodePanel';
import { InputAndBenchmarkPanel } from '../components/complexityLab/InputAndBenchmarkPanel';
import {
  AnalysisAndReportTabs,
  type LabBottomTab,
} from '../components/complexityLab/AnalysisAndReportTabs';
import { ALGORITHM_TEMPLATES } from '../complexityLab/templates';
import { fitEmpiricalComplexity } from '../complexityLab/empiricalFitter';
import { loadReportHistory, saveReportToHistory } from '../complexityLab/indexedDbHistory';
import {
  analyzeStaticInWorker,
  runBenchmarkInWorker,
  runCustomInWorker,
  terminateActiveWorker,
} from '../complexityLab/workerManager';
import type {
  AlgorithmTemplate,
  BenchmarkConfig,
  ComplexityReport,
  CustomInputConfig,
  CustomRunResult,
  EmpiricalAnalysisResult,
  EmpiricalDataPoint,
  ExecutionMode,
  LabLanguage,
  StaticAnalysisResult,
} from '../complexityLab/types';
import { useUser } from '../context/UserContext';
import { useSeo } from '../hooks/useSeo';

function parseCustomValue(raw: string, kind: CustomInputConfig['inputKind']): unknown {
  const trimmed = raw.trim();
  if (kind === 'string') return trimmed.replace(/^["']|["']$/g, '');
  if (kind === 'integer') {
    const n = Number(trimmed);
    if (!Number.isFinite(n)) throw new Error('Invalid integer input.');
    return Math.trunc(n);
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (kind === 'sorted-array' && Array.isArray(parsed)) {
      return [...parsed].sort((a, b) => Number(a) - Number(b));
    }
    return parsed;
  } catch {
    // Fallback: comma-separated numbers
    const nums = trimmed
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    if (nums.length > 0) {
      return kind === 'sorted-array' ? [...nums].sort((a, b) => a - b) : nums;
    }
    return trimmed;
  }
}

export const ComplexityLabPage: React.FC = () => {
  const { user, loginDemo } = useUser();
  useSeo(
    'Complexity Lab — Live Compiler & Performance Analyzer | PseudoVerse',
    'Execute Python algorithms in an isolated Pyodide Web Worker, run AST static analysis, fit empirical complexity curves, and plot live Plotly performance graphs.'
  );

  // Sign-in gate state
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');

  // Editor & Template state
  const defaultTpl = ALGORITHM_TEMPLATES[0];
  const [selectedTemplateId, setSelectedTemplateId] = useState(defaultTpl.id);
  const [algorithmName, setAlgorithmName] = useState(defaultTpl.name);
  const [language, setLanguage] = useState<LabLanguage>('python');
  const [code, setCode] = useState(defaultTpl.code);

  // Input & Benchmark Config
  const [mode, setMode] = useState<ExecutionMode>('benchmark');
  const [customInput, setCustomInput] = useState<CustomInputConfig>(defaultTpl.defaultInput);
  const [benchmarkConfig, setBenchmarkConfig] = useState<BenchmarkConfig>({
    sizes: [10, 50, 100, 500, 1000, 2500],
    startSize: 10,
    maxSize: 2500,
    intervalStep: 500,
    repetitions: 2,
    seed: 42,
    pattern: 'random',
    customGeneratorCode: '',
    timeoutMs: 20000,
    instrumentOps: true,
  });

  // Execution Results
  const [isRunning, setIsRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LabBottomTab>('output');
  const [customResult, setCustomResult] = useState<CustomRunResult | null>(null);
  const [staticAnalysis, setStaticAnalysis] = useState<StaticAnalysisResult | null>(null);
  const [empiricalAnalysis, setEmpiricalAnalysis] = useState<EmpiricalAnalysisResult | null>(null);
  const [livePoints, setLivePoints] = useState<EmpiricalDataPoint[]>([]);
  const [report, setReport] = useState<ComplexityReport | null>(null);
  const [history, setHistory] = useState<ComplexityReport[]>([]);

  useEffect(() => {
    if (user) {
      loadReportHistory().then(setHistory);
    }
  }, [user]);

  const handleSelectTemplate = (tpl: AlgorithmTemplate) => {
    setSelectedTemplateId(tpl.id);
    setAlgorithmName(tpl.name);
    setLanguage(tpl.language);
    setCode(tpl.code);
    setCustomInput(tpl.defaultInput);
    setBenchmarkConfig((prev) => ({ ...prev, sizes: tpl.defaultSizes }));
    setErrorMsg(null);
  };

  const handleReset = () => {
    const tpl = ALGORITHM_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? defaultTpl;
    handleSelectTemplate(tpl);
  };

  const handleStopExecution = () => {
    terminateActiveWorker();
    setIsRunning(false);
    setErrorMsg('Execution terminated by user.');
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setErrorMsg(null);
    setActiveTab('output');

    try {
      const parsedIn = parseCustomValue(customInput.rawInput, customInput.inputKind);
      const parsedTarget = customInput.targetValue.trim()
        ? parseCustomValue(customInput.targetValue, 'auto')
        : null;

      const res = await runCustomInWorker({
        code,
        language,
        inputArg: parsedIn,
        targetArg: parsedTarget,
        stdinText: customInput.stdinText,
        instrumentOps: benchmarkConfig.instrumentOps,
        timeoutMs: benchmarkConfig.timeoutMs,
      });

      setCustomResult(res);
      if (res.error) {
        setErrorMsg('Runtime error occurred. See Output tab for traceback.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsRunning(false);
    }
  };

  const handleAnalyzeComplexity = async () => {
    setIsRunning(true);
    setErrorMsg(null);
    setLivePoints([]);
    setActiveTab('graphs');

    try {
      const staticRes = await analyzeStaticInWorker(code, language, benchmarkConfig.timeoutMs);
      setStaticAnalysis(staticRes);

      const streamed: EmpiricalDataPoint[] = [];
      const benchRes = await runBenchmarkInWorker({
        code,
        language,
        config: benchmarkConfig,
        onProgress: (pt) => {
          streamed.push(pt);
          setLivePoints([...streamed]);
        },
      });

      const fitted = fitEmpiricalComplexity(benchRes.points);
      setEmpiricalAnalysis(fitted);
      setLivePoints(benchRes.points);

      const allTimes = benchRes.points.map((p) => p.medianTimeMs);
      const sortedTimes = [...allTimes].sort((a, b) => a - b);

      const newReport: ComplexityReport = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        algorithmName,
        language,
        mode,
        estimatedTimeComplexity:
          fitted.bestFit !== 'Unable to determine reliably'
            ? fitted.bestFit
            : staticRes.estimatedTimeComplexity,
        estimatedSpaceComplexity: staticRes.estimatedSpaceComplexity,
        bestCase: staticRes.bestCaseHint,
        averageCase:
          fitted.bestFit !== 'Unable to determine reliably'
            ? fitted.bestFit
            : staticRes.averageCaseHint,
        worstCase: staticRes.worstCaseHint,
        totalTimeMs: Number(
          benchRes.points.reduce((a, p) => a + p.totalTimeMs, 0).toFixed(3)
        ),
        medianTimeMs: sortedTimes[Math.floor(sortedTimes.length / 2)] ?? 0,
        minTimeMs: Math.min(...benchRes.points.map((p) => p.minTimeMs)),
        maxTimeMs: Math.max(...benchRes.points.map((p) => p.maxTimeMs)),
        testCasesCount: benchRes.points.length,
        inputSizes: benchRes.points.map((p) => p.n),
        operationCounts: benchRes.points.map((p) => p.avgOps),
        memoryMeasurementsBytes: benchRes.points.map((p) => p.peakPythonBytes),
        confidence: fitted.confidence,
        staticAnalysis: staticRes,
        empiricalAnalysis: fitted,
        benchmarkEnvironment: `Browser Web Worker · ${language === 'python' ? 'Pyodide v0.26.4' : 'V8/SpiderMonkey JS'} · ${navigator.hardwareConcurrency || 4} cores`,
        warnings: [...staticRes.limitations, ...fitted.limitations],
      };

      setReport(newReport);
      await saveReportToHistory(newReport);
      const updatedHist = await loadReportHistory();
      setHistory(updatedHist);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunComparison = async (
    leftCode: string,
    rightCode: string,
    sizes: number[]
  ) => {
    const cfg: BenchmarkConfig = { ...benchmarkConfig, sizes, repetitions: 2 };
    const leftRes = await runBenchmarkInWorker({ code: leftCode, language: 'python', config: cfg });
    const rightRes = await runBenchmarkInWorker({ code: rightCode, language: 'python', config: cfg });
    const matchOutput = leftRes.points.every(
      (pt, idx) => pt.outputPreview === rightRes.points[idx]?.outputPreview
    );
    return {
      leftPoints: leftRes.points,
      rightPoints: rightRes.points,
      matchOutput,
    };
  };

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-12">
          <div className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-[#172B4D] dark:text-white">
                  Sign in to access Complexity Lab
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Live Python compiler, AST analyzer &amp; performance benchmarking
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!loginEmail.trim()) return;
                loginDemo(
                  loginEmail.trim(),
                  loginName.trim() || loginEmail.split('@')[0],
                  'student'
                );
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="mb-1 block font-semibold">Name</label>
                <input
                  type="text"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded bg-[#2563EB] py-2 font-semibold text-white hover:bg-blue-700"
              >
                Sign In &amp; Open Complexity Lab
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <h1 className="text-xl font-bold text-[#172B4D] dark:text-white">
              Complexity Lab — Live Compiler &amp; Performance Analyzer
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Isolated Pyodide Web Worker execution · Python AST static analysis · Empirical curve
              fitting
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isRunning && (
              <span className="rounded-full bg-amber-100 px-3 py-1 font-mono text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                {livePoints.length > 0
                  ? `Benchmarking (${livePoints.length}/${benchmarkConfig.sizes.length} sizes)...`
                  : 'Initializing Python WASM & analyzing AST...'}
              </span>
            )}
            {report && (
              <button
                type="button"
                onClick={() => exportComplexityReportAsPdf(report, code)}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FileText className="h-3.5 w-3.5 text-rose-600" />
                <span>Download PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Instant Complexity Summary Banner */}
        {(staticAnalysis || empiricalAnalysis) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs dark:border-sky-900 dark:bg-sky-950/30">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Empirical Fit: </span>
                <strong className="font-mono text-sm text-[#2563EB] dark:text-sky-300">
                  {empiricalAnalysis?.bestFit ?? 'Analyzing...'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Static AST: </span>
                <strong className="font-mono text-sm text-[#172B4D] dark:text-white">
                  {staticAnalysis?.estimatedTimeComplexity ?? '—'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Aux Space: </span>
                <strong className="font-mono text-sm text-emerald-700 dark:text-emerald-300">
                  {staticAnalysis?.estimatedSpaceComplexity ?? '—'}
                </strong>
              </div>
            </div>
            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
              Confidence: {empiricalAnalysis?.confidence ?? staticAnalysis?.confidence ?? '—'}
            </span>
          </div>
        )}

        {/* Top Split: Left Monaco Editor | Right Input & Benchmark Controls */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <MonacoCodePanel
              code={code}
              language={language}
              selectedTemplateId={selectedTemplateId}
              isRunning={isRunning}
              errorMessage={errorMsg}
              onChangeCode={setCode}
              onChangeLanguage={setLanguage}
              onSelectTemplate={handleSelectTemplate}
              onRunCode={handleRunCode}
              onAnalyzeComplexity={handleAnalyzeComplexity}
              onStopExecution={handleStopExecution}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <InputAndBenchmarkPanel
              mode={mode}
              onChangeMode={setMode}
              customInput={customInput}
              onChangeCustomInput={setCustomInput}
              benchmarkConfig={benchmarkConfig}
              onChangeBenchmarkConfig={setBenchmarkConfig}
            />
          </div>
        </div>

        {/* Bottom Panel: Output, Test Cases, Complexity, Graphs, Report, Compare */}
        <AnalysisAndReportTabs
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          code={code}
          customResult={customResult}
          staticAnalysis={staticAnalysis}
          empiricalAnalysis={empiricalAnalysis}
          livePoints={livePoints}
          report={report}
          history={history}
          onLoadReportFromHistory={(rep) => {
            setReport(rep);
            setStaticAnalysis(rep.staticAnalysis);
            setEmpiricalAnalysis(rep.empiricalAnalysis);
            setLivePoints(rep.empiricalAnalysis?.points ?? []);
          }}
          benchmarkConfig={benchmarkConfig}
          onRunComparison={handleRunComparison}
        />
      </main>
    </div>
  );
};

