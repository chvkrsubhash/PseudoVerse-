import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  FileText,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { InputConfigPanel } from '../components/visualDebugger/InputConfigPanel';
import { DebuggerEditorPanel } from '../components/visualDebugger/DebuggerEditorPanel';
import { DynamicVisualizerCanvas } from '../components/visualDebugger/DynamicVisualizerCanvas';
import {
  parseAstInDebuggerWorker,
  runTracedInDebuggerWorker,
  terminateDebuggerWorker,
} from '../visualDebugger/debuggerWorkerManager';
import type {
  DebugSessionResult,
  InputParam,
  StaticAstPreview,
  VisualizationMode,
} from '../visualDebugger/types';
import { useUser } from '../context/UserContext';
import { useSeo } from '../hooks/useSeo';
import { exportDebuggerSessionAsPdf } from '../utils/exportPdf';

type BottomTab = 'console' | 'variables' | 'call-stack' | 'timeline' | 'errors' | 'complexity';

const VIZ_MODES: { id: VisualizationMode; label: string }[] = [
  { id: 'auto', label: 'Auto Detect' },
  { id: 'array', label: 'Array' },
  { id: 'string', label: 'String' },
  { id: 'two-pointers', label: 'Two Pointers' },
  { id: 'sliding-window', label: 'Sliding Window' },
  { id: 'linked-list', label: 'Linked List' },
  { id: 'tree', label: 'Tree' },
  { id: 'graph', label: 'Graph' },
  { id: 'stack', label: 'Stack' },
  { id: 'queue', label: 'Queue' },
  { id: 'hash-map', label: 'Hash Map' },
  { id: 'matrix', label: 'Matrix' },
  { id: 'recursion', label: 'Recursion' },
  { id: 'object-refs', label: 'Object References' },
  { id: 'flowchart', label: 'Flowchart' },
];

export const VisualDebuggerPage: React.FC = () => {
  const { user, loginDemo } = useUser();
  useSeo(
    'Visual Debugger — Live Code Visualizer | PseudoVerse',
    'Input-driven live Python visual debugger using Pyodide sys.settrace(), AST control-flow diagrams, and dynamic data structure visualization.'
  );

  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');

  const [language, setLanguage] = useState<'python' | 'java' | 'cpp'>('python');
  const [code, setCode] = useState(
    `def solve(nums, target):\n    # Write your Python code here\n    for i, x in enumerate(nums):\n        if x == target:\n            return i\n    return -1\n`
  );
  const [entryPoint, setEntryPoint] = useState('solve');
  const [params, setParams] = useState<InputParam[]>([
    { id: 'p1', name: 'nums', type: 'array', value: '[2, 7, 11, 15]' },
    { id: 'p2', name: 'target', type: 'int', value: '11' },
  ]);
  const [stdinText, setStdinText] = useState('');
  const [expectedOutput, setExpectedOutput] = useState('');
  const [vizMode, setVizMode] = useState<VisualizationMode>('auto');
  const [vizFullscreen, setVizFullscreen] = useState(false);

  const [astPreview, setAstPreview] = useState<StaticAstPreview | null>(null);
  const [breakpoints, setBreakpoints] = useState<number[]>([]);
  const [watchRaw, setWatchRaw] = useState('');

  const [isExecuting, setIsExecuting] = useState(false);
  const [session, setSession] = useState<DebugSessionResult | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(500);
  const [bottomTab, setBottomTab] = useState<BottomTab>('variables');
  const [runError, setRunError] = useState<string | null>(null);

  // Debounced AST live editing preview (never executes user code on keystroke!)
  useEffect(() => {
    if (!user) return;
    const handle = window.setTimeout(() => {
      parseAstInDebuggerWorker(code, language)
        .then((res) => {
          if (res.valid) {
            const entries: string[] = [...res.functions];
            for (const cls of res.classes) {
              for (const m of cls.methods) {
                if (m !== '__init__') entries.push(`${cls.name}.${m}`);
              }
            }
            if (entries.length > 0 && !entries.includes(entryPoint)) {
              setEntryPoint(entries[0]);
            } else if (entries.length === 0 && language === 'python' && entryPoint !== '<module>') {
              setEntryPoint('<module>');
            }
          }
          setAstPreview((prev) => {
            if (!res.valid && prev?.valid) {
              return { ...prev, valid: false, error: res.error };
            }
            return res;
          });
        })
        .catch(() => {});
    }, 550);
    return () => window.clearTimeout(handle);
  }, [code, language, user, entryPoint]);

  // Playback timer with breakpoint support
  useEffect(() => {
    if (!isPlaying || !session || session.snapshots.length === 0) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= session.snapshots.length) {
          setIsPlaying(false);
          return prev;
        }
        const snap = session.snapshots[next];
        if (breakpoints.includes(snap.line)) {
          setIsPlaying(false);
        }
        return next;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, session, speedMs, breakpoints]);

  const handleRunAndTrace = async () => {
    setIsExecuting(true);
    setIsPlaying(false);
    setRunError(null);
    try {
      const watches = watchRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await runTracedInDebuggerWorker({
        code,
        language,
        entryPoint,
        params,
        stdinText,
        watches,
        maxSteps: 1200,
        timeoutMs: 20000,
      });
      setSession(res);
      setStepIdx(0);
      if (res.error) {
        setBottomTab('errors');
      } else if (bottomTab === 'errors') {
        setBottomTab('variables');
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : String(err));
      setBottomTab('errors');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleStop = () => {
    terminateDebuggerWorker();
    setIsExecuting(false);
    setIsPlaying(false);
  };

  const currentSnap =
    session && session.snapshots.length > 0
      ? session.snapshots[Math.min(stepIdx, session.snapshots.length - 1)]
      : null;

  // Step Over: advance until callStack depth <= current depth
  const handleStepOver = () => {
    if (!session || !currentSnap) return;
    setIsPlaying(false);
    const curDepth = currentSnap.callStack.length;
    for (let i = stepIdx + 1; i < session.snapshots.length; i++) {
      if (session.snapshots[i].callStack.length <= curDepth) {
        setStepIdx(i);
        return;
      }
    }
    setStepIdx(session.snapshots.length - 1);
  };

  // Step Out: advance until callStack depth < current depth
  const handleStepOut = () => {
    if (!session || !currentSnap) return;
    setIsPlaying(false);
    const curDepth = currentSnap.callStack.length;
    for (let i = stepIdx + 1; i < session.snapshots.length; i++) {
      if (session.snapshots[i].callStack.length < curDepth) {
        setStepIdx(i);
        return;
      }
    }
    setStepIdx(session.snapshots.length - 1);
  };

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-12">
          <div className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-[#2563EB] dark:bg-sky-950/60 dark:text-sky-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-[#172B4D] dark:text-white">
                  Sign in to access Visual Debugger
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Input-driven live Python execution &amp; visual step debugging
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
                Sign In &amp; Open Visual Debugger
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

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-3 px-4 py-4 sm:px-6">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={language}
              onChange={(e) => {
                const next = e.target.value as 'python' | 'java' | 'cpp';
                setLanguage(next);
                setSession(null);
                setStepIdx(0);
                setRunError(null);
                if (next === 'cpp') {
                  setCode(
                    `class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        int low = 0, high = nums.size() - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n};\n`
                  );
                  setEntryPoint('search');
                } else if (next === 'java') {
                  setCode(
                    `class Solution {\n    public int search(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n}\n`
                  );
                  setEntryPoint('search');
                } else {
                  setCode(
                    `def solve(nums, target):\n    for i, x in enumerate(nums):\n        if x == target:\n            return i\n    return -1\n`
                  );
                  setEntryPoint('solve');
                }
              }}
              aria-label="Select debugger language"
              className="rounded border border-slate-300 bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-[#172B4D] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="python">Python 3 (Pyodide)</option>
              <option value="java">Java (Worker)</option>
              <option value="cpp">C++ (Worker)</option>
            </select>

            <button
              type="button"
              onClick={handleRunAndTrace}
              disabled={isExecuting}
              className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isExecuting ? 'Tracing...' : 'Run & Trace'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={!session || session.snapshots.length === 0}
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={!session || stepIdx <= 0}
              title="Previous recorded step"
              className="rounded border border-slate-300 bg-white p-1.5 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) =>
                  session ? Math.min(session.snapshots.length - 1, p + 1) : 0
                );
              }}
              disabled={!session || stepIdx >= session.snapshots.length - 1}
              title="Step Into / Next step"
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              <ArrowDownRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Step In</span>
            </button>

            <button
              type="button"
              onClick={handleStepOver}
              disabled={!session || stepIdx >= session.snapshots.length - 1}
              title="Step Over"
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Over</span>
            </button>

            <button
              type="button"
              onClick={handleStepOut}
              disabled={!session || stepIdx >= session.snapshots.length - 1}
              title="Step Out"
              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Out</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              disabled={!session}
              title="Restart trace"
              className="rounded border border-slate-300 bg-white p-1.5 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleStop}
              title="Stop / Terminate worker"
              className="rounded border border-rose-300 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {session && (
              <button
                type="button"
                onClick={() =>
                  exportDebuggerSessionAsPdf({
                    language,
                    entryPoint,
                    code,
                    inputs: params,
                    session,
                  })
                }
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title="Download Visual Debugger trace & code as PDF"
              >
                <FileText className="h-3.5 w-3.5 text-rose-600" />
                <span>PDF</span>
              </button>
            )}

            <select
              value={vizMode}
              onChange={(e) => setVizMode(e.target.value as VisualizationMode)}
              aria-label="Visualization mode"
              className="rounded border border-slate-300 bg-white px-2 py-1 font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              {VIZ_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  Mode: {m.label}
                </option>
              ))}
            </select>

            <select
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              aria-label="Execution speed"
              className="rounded border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={900}>0.5x</option>
              <option value={500}>1x</option>
              <option value={250}>2x</option>
              <option value={100}>4x</option>
            </select>
          </div>
        </div>

        {/* Input Configuration Panel */}
        <InputConfigPanel
          params={params}
          onChangeParams={setParams}
          entryPoint={entryPoint}
          onChangeEntryPoint={setEntryPoint}
          stdinText={stdinText}
          onChangeStdin={setStdinText}
          expectedOutput={expectedOutput}
          onChangeExpectedOutput={setExpectedOutput}
          astPreview={astPreview}
        />

        {/* Timeline Slider */}
        {session && session.snapshots.length > 0 && (
          <div className="flex items-center gap-3 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="font-mono font-semibold">
              Step {stepIdx + 1} / {session.snapshots.length}
            </span>
            <input
              type="range"
              min={0}
              max={session.snapshots.length - 1}
              value={stepIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              aria-label="Execution timeline"
              className="h-1.5 flex-1 cursor-pointer accent-[#2563EB]"
            />
            {session.truncated && (
              <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                Trace truncated at 1,200 steps
              </span>
            )}
          </div>
        )}

        {/* Main Split: Left Code Editor | Right Live Visualization */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <DebuggerEditorPanel
              code={code}
              language={language}
              onChangeCode={setCode}
              activeLine={currentSnap?.line ?? null}
              errorLine={session?.error?.line ?? null}
              breakpoints={breakpoints}
              onToggleBreakpoint={(ln) =>
                setBreakpoints((prev) =>
                  prev.includes(ln) ? prev.filter((x) => x !== ln) : [...prev, ln]
                )
              }
              astPreview={astPreview}
            />
          </div>

          <div
            className={`rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 ${
              vizFullscreen ? 'fixed inset-3 z-50 overflow-auto shadow-2xl' : 'lg:col-span-6'
            }`}
          >
            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
              <span className="text-xs font-bold tracking-wider text-[#172B4D] uppercase dark:text-white">
                Live Execution Canvas
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setVizMode((m) => (m === 'flowchart' ? 'auto' : 'flowchart'))
                  }
                  className="rounded border border-slate-200 px-2 py-0.5 text-[11px] font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {vizMode === 'flowchart' ? 'Data View' : 'Flowchart View'}
                </button>
                <button
                  type="button"
                  onClick={() => setVizFullscreen((f) => !f)}
                  className="rounded border border-slate-200 p-1 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {vizFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <DynamicVisualizerCanvas
              mode={vizMode}
              snapshot={currentSnap}
              params={params}
              astPreview={astPreview}
            />
          </div>
        </div>

        {/* Bottom Panel */}
        <div className="rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-2 pt-2 dark:border-slate-800 dark:bg-slate-900/80">
            {(
              [
                ['variables', 'Variables & Watch'],
                ['call-stack', 'Call Stack'],
                ['console', 'Console'],
                ['timeline', 'Execution Timeline'],
                ['errors', 'Errors & Tests'],
                ['complexity', 'Complexity Metrics'],
              ] as [BottomTab, string][]
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setBottomTab(id)}
                className={`rounded-t-md border-x border-t px-3 py-1.5 text-xs font-semibold ${
                  bottomTab === id
                    ? 'border-slate-200 bg-white text-[#2563EB] dark:border-slate-700 dark:bg-slate-900 dark:text-sky-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="p-4 text-xs">
            {bottomTab === 'variables' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">
                    Watch Expressions:
                  </label>
                  <input
                    type="text"
                    value={watchRaw}
                    onChange={(e) => setWatchRaw(e.target.value)}
                    placeholder="e.g. lo + hi, len(nums)"
                    className="flex-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                {currentSnap ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {Object.entries(currentSnap.locals).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex justify-between rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono dark:border-slate-800 dark:bg-slate-800/50"
                      >
                        <span className="font-bold text-[#2563EB] dark:text-sky-300">{k}</span>
                        <span>
                          {v.kind === 'primitive'
                            ? String(v.value)
                            : v.refId && currentSnap.objects[v.refId]
                              ? currentSnap.objects[v.refId].repr
                              : v.typeName}
                        </span>
                      </div>
                    ))}
                    {Object.entries(currentSnap.watchResults).map(([wk, wv]) => (
                      <div
                        key={`w-${wk}`}
                        className="flex justify-between rounded border border-amber-300 bg-amber-50 px-2.5 py-1.5 font-mono dark:border-amber-800 dark:bg-amber-950/30"
                      >
                        <span className="font-bold text-amber-800 dark:text-amber-300">
                          watch: {wk}
                        </span>
                        <span>{wv}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500">Click Run &amp; Trace to inspect live variables.</p>
                )}
              </div>
            )}

            {bottomTab === 'call-stack' && (
              <div className="space-y-1.5 font-mono">
                {currentSnap && currentSnap.callStack.length > 0 ? (
                  currentSnap.callStack.map((f, idx) => (
                    <div
                      key={idx}
                      className="rounded border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-800 dark:bg-slate-800/50"
                    >
                      #{idx + 1} {f.funcName}() — Line {f.line}
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">No active call frames.</p>
                )}
              </div>
            )}

            {bottomTab === 'console' && (
              <div className="space-y-2">
                {session && (
                  <div className="font-mono text-xs">
                    Final Return: <strong>{session.finalReturn}</strong>
                  </div>
                )}
                <pre className="min-h-[60px] rounded bg-slate-950 p-3 font-mono text-xs text-slate-100">
                  {currentSnap?.stdout || session?.stdout || '(no stdout output)'}
                </pre>
              </div>
            )}

            {bottomTab === 'timeline' && (
              <div className="max-h-48 space-y-1 overflow-y-auto font-mono">
                {session?.snapshots.map((s) => (
                  <button
                    key={s.stepIndex}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(s.stepIndex);
                    }}
                    className={`flex w-full items-center justify-between rounded px-2.5 py-1 text-left ${
                      s.stepIndex === stepIdx
                        ? 'bg-blue-50 text-[#2563EB] font-bold dark:bg-sky-950/40 dark:text-sky-300'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>
                      #{s.stepIndex + 1} [{s.event}] {s.funcName}()
                    </span>
                    <span>Line {s.line}</span>
                  </button>
                )) ?? <p className="text-slate-500">No recorded snapshots yet.</p>}
              </div>
            )}

            {bottomTab === 'errors' && (
              <div className="space-y-2 font-mono">
                {(session?.error || runError) && (
                  <div className="rounded border border-rose-300 bg-rose-50 p-3 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                    {session?.error
                      ? `${session.error.type} at Line ${session.error.line}: ${session.error.message}`
                      : runError}
                  </div>
                )}
                {expectedOutput.trim() && session && (
                  <div className="rounded border border-slate-200 p-3 dark:border-slate-800">
                    <div>Expected: {expectedOutput}</div>
                    <div>Actual: {session.finalReturn}</div>
                  </div>
                )}
                {!session?.error && !runError && (
                  <p className="text-emerald-600 dark:text-emerald-400">No runtime errors.</p>
                )}
              </div>
            )}

            {bottomTab === 'complexity' && (
              <div className="flex flex-wrap items-center justify-between gap-4">
                {session ? (
                  <div className="flex flex-wrap gap-3 font-mono">
                    <span>Ops: {session.totalOps}</span>
                    <span>Function Calls: {session.functionCalls}</span>
                    <span>Max Stack Depth: {session.maxRecursionDepth}</span>
                    <span>Traced Time: {session.execTimeMs} ms</span>
                  </div>
                ) : (
                  <span className="text-slate-500">Run a trace to view observed metrics.</span>
                )}
                <Link
                  to="/complexity-lab"
                  className="font-semibold text-[#2563EB] hover:underline dark:text-sky-400"
                >
                  Open Complexity Lab for Multi-Size Benchmarks →
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
