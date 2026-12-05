import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Info } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ArrayVisualizer } from '../components/visualizer/ArrayVisualizer';
import { PlaybackControls } from '../components/visualizer/PlaybackControls';
import {
  getInitialSoundEnabled,
  playStepSound,
  saveSoundEnabled,
} from '../utils/soundEngine';
import { LinearVsBinaryLab } from '../components/compare/LinearVsBinaryLab';
import { PadmavyuhamMazeLab } from '../components/compare/PadmavyuhamMazeLab';
import { TwoSumCompareLab } from '../components/compare/TwoSumCompareLab';
import { ContainsDuplicateLab } from '../components/compare/ContainsDuplicateLab';
import { RecursionVsMemoLab } from '../components/compare/RecursionVsMemoLab';
import { TreeTraversalsLab } from '../components/compare/TreeTraversalsLab';
import { COMPARE_LABS, type CompareLabMode } from '../components/compare/compareLabs';
import {
  IMPLEMENTED_ALGORITHMS,
  generateDataset,
  getAlgorithmById,
  parseCommaSeparatedNumbers,
} from '../engine';
import { usePlayback } from '../hooks/usePlayback';

export const ComparePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawMode = searchParams.get('mode') as CompareLabMode | null;
  const activeMode: CompareLabMode = COMPARE_LABS.some((l) => l.mode === rawMode)
    ? (rawMode as CompareLabMode)
    : 'side-by-side';

  const setActiveMode = (mode: CompareLabMode) => {
    if (mode === 'side-by-side') {
      setSearchParams({});
    } else {
      setSearchParams({ mode });
    }
  };

  const [compareCount, setCompareCount] = useState<2 | 3>(
    searchParams.get('count') === '3' ? 3 : 2
  );
  const [leftId, setLeftId] = useState(searchParams.get('left') ?? 'bubble-sort');
  const [midId, setMidId] = useState(searchParams.get('mid') ?? 'merge-sort');
  const [rightId, setRightId] = useState(searchParams.get('right') ?? 'quick-sort');
  const [rawArray, setRawArray] = useState('34, 12, 68, 25, 9, 54, 17, 41');
  const [rawTarget, setRawTarget] = useState('25');
  const [sharedInput, setSharedInput] = useState<{ array: number[]; target: number }>({
    array: [34, 12, 68, 25, 9, 54, 17, 41],
    target: 25,
  });
  const [error, setError] = useState<string | null>(null);

  const leftAlgo = getAlgorithmById(leftId) ?? IMPLEMENTED_ALGORITHMS[0];
  const midAlgo = getAlgorithmById(midId) ?? IMPLEMENTED_ALGORITHMS[3];
  const rightAlgo = getAlgorithmById(rightId) ?? IMPLEMENTED_ALGORITHMS[4];

  const leftExec = useMemo(() => {
    const arr =
      leftAlgo.requiresSorted
        ? [...sharedInput.array].sort((a, b) => a - b)
        : [...sharedInput.array];
    return leftAlgo.execute({ array: arr, target: sharedInput.target });
  }, [leftAlgo, sharedInput]);

  const midExec = useMemo(() => {
    const arr =
      midAlgo.requiresSorted
        ? [...sharedInput.array].sort((a, b) => a - b)
        : [...sharedInput.array];
    return midAlgo.execute({ array: arr, target: sharedInput.target });
  }, [midAlgo, sharedInput]);

  const rightExec = useMemo(() => {
    const arr =
      rightAlgo.requiresSorted
        ? [...sharedInput.array].sort((a, b) => a - b)
        : [...sharedInput.array];
    return rightAlgo.execute({ array: arr, target: sharedInput.target });
  }, [rightAlgo, sharedInput]);

  const maxSteps = Math.max(
    leftExec.steps.length,
    compareCount === 3 ? midExec.steps.length : 0,
    rightExec.steps.length
  );

  const playback = usePlayback({
    totalSteps: maxSteps,
    baseIntervalMs: 1200,
  });

  const leftStep =
    leftExec.steps[Math.min(playback.currentStep, leftExec.steps.length - 1)] ?? leftExec.steps[0];
  const midStep =
    midExec.steps[Math.min(playback.currentStep, midExec.steps.length - 1)] ?? midExec.steps[0];
  const rightStep =
    rightExec.steps[Math.min(playback.currentStep, rightExec.steps.length - 1)] ??
    rightExec.steps[0];

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => getInitialSoundEnabled());

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundEnabled(next);
      return next;
    });
  };

  useEffect(() => {
    if (playback.currentStep > 0 && activeMode === 'side-by-side') {
      playStepSound(leftStep, soundEnabled);
    }
  }, [playback.currentStep, leftStep, soundEnabled, activeMode]);

  const handleApply = () => {
    const parsed = parseCommaSeparatedNumbers(rawArray);
    if (parsed.error || parsed.numbers.length === 0) {
      setError(parsed.error ?? 'Invalid input.');
      return;
    }
    if (parsed.numbers.length > 35) {
      setError('Keep comparison input at 35 or fewer elements.');
      return;
    }
    const targetNum = Number(rawTarget);
    setError(null);
    setSharedInput({
      array: parsed.numbers,
      target: Number.isFinite(targetNum) ? targetNum : parsed.numbers[0],
    });
  };

  const handlePreset = (type: 'random' | 'reverse' | 'sorted') => {
    const arr = generateDataset(type, 10);
    setRawArray(arr.join(', '));
    const t = arr[Math.floor(arr.length / 2)];
    setRawTarget(String(t));
    setError(null);
    setSharedInput({ array: arr, target: t });
  };

  const handleDownloadReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      platform: 'AlgoLab — Interactive DSA Visualizer',
      inputArray: sharedInput.array,
      algorithms: [
        {
          name: leftAlgo.name,
          steps: leftExec.steps.length,
          comparisons: leftExec.totalComparisons,
          swaps: leftExec.totalSwaps,
          writes: leftExec.totalWrites,
          computationTimeMs: leftExec.computationTimeMs,
          complexity: leftAlgo.complexity,
        },
        {
          name: rightAlgo.name,
          steps: rightExec.steps.length,
          comparisons: rightExec.totalComparisons,
          swaps: rightExec.totalSwaps,
          writes: rightExec.totalWrites,
          computationTimeMs: rightExec.computationTimeMs,
          complexity: rightAlgo.complexity,
        },
      ],
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sutra-comparison-${leftAlgo.id}-vs-${rightAlgo.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

    return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <nav className="mb-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link to="/explore" className="hover:text-slate-900 dark:hover:text-white">
            Algorithms
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700 dark:text-slate-200">Compare</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">
              Algorithm Comparison Laboratory
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Compare classic algorithms head-to-head with interactive visualizations and exact
              operation counts.
            </p>
          </div>
          {activeMode === 'side-by-side' && (
            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Report (JSON)</span>
            </button>
          )}
        </div>

        {/* Interactive Comparison Mode Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {COMPARE_LABS.map((lab) => {
            const isActive = activeMode === lab.mode;
            return (
              <button
                key={lab.mode}
                type="button"
                onClick={() => setActiveMode(lab.mode)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {lab.shortLabel}
              </button>
            );
          })}
        </div>

        {activeMode === 'linear-vs-binary' && (
          <div className="mt-4">
            <LinearVsBinaryLab />
          </div>
        )}

        {activeMode === 'padmavyuham' && (
          <div className="mt-4">
            <PadmavyuhamMazeLab />
          </div>
        )}

        {activeMode === 'two-sum' && (
          <div className="mt-4">
            <TwoSumCompareLab />
          </div>
        )}

        {activeMode === 'contains-duplicate' && (
          <div className="mt-4">
            <ContainsDuplicateLab />
          </div>
        )}

        {activeMode === 'recursion-vs-memo' && (
          <div className="mt-4">
            <RecursionVsMemoLab />
          </div>
        )}

        {activeMode === 'tree-traversals' && (
          <div className="mt-4">
            <TreeTraversalsLab />
          </div>
        )}

        {activeMode === 'side-by-side' && (
          <>
        {/* Shared Input & Algorithm Selectors */}
        <div className="mt-4 space-y-3 rounded-md border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Compare:</span>
              <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setCompareCount(2)}
                  className={`rounded px-2.5 py-0.5 font-semibold ${
                    compareCount === 2
                      ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-700 dark:text-sky-300'
                      : 'text-slate-500'
                  }`}
                >
                  2 Algorithms
                </button>
                <button
                  type="button"
                  onClick={() => setCompareCount(3)}
                  className={`rounded px-2.5 py-0.5 font-semibold ${
                    compareCount === 3
                      ? 'bg-white text-[#2563EB] shadow-xs dark:bg-slate-700 dark:text-sky-300'
                      : 'text-slate-500'
                  }`}
                >
                  3 Algorithms
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500">Sorting Presets:</span>
              <button
                type="button"
                onClick={() => {
                  setCompareCount(2);
                  setLeftId('bubble-sort');
                  setRightId('quick-sort');
                }}
                className="rounded border border-slate-200 px-2 py-0.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Bubble vs Quick
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompareCount(3);
                  setLeftId('bubble-sort');
                  setMidId('merge-sort');
                  setRightId('quick-sort');
                }}
                className="rounded border border-slate-200 px-2 py-0.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Bubble vs Merge vs Quick
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompareCount(3);
                  setLeftId('insertion-sort');
                  setMidId('selection-sort');
                  setRightId('heap-sort');
                }}
                className="rounded border border-slate-200 px-2 py-0.5 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Insertion vs Selection vs Heap
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold">1st:</label>
            <select
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              {IMPLEMENTED_ALGORITHMS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {compareCount === 3 && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold">2nd:</label>
              <select
                value={midId}
                onChange={(e) => setMidId(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {IMPLEMENTED_ALGORITHMS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold">{compareCount === 3 ? '3rd:' : '2nd:'}</label>
            <select
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              {IMPLEMENTED_ALGORITHMS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex min-w-[220px] flex-1 items-center gap-2">
            <input
              type="text"
              value={rawArray}
              onChange={(e) => setRawArray(e.target.value)}
              className="w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              aria-label="Shared input array"
            />
            {(leftAlgo.requiresTarget || (compareCount === 3 && midAlgo.requiresTarget) || rightAlgo.requiresTarget) && (
              <input
                type="text"
                value={rawTarget}
                onChange={(e) => setRawTarget(e.target.value)}
                className="w-16 rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                aria-label="Search target"
                title="Search target"
              />
            )}
            <button
              type="button"
              onClick={handleApply}
              className="rounded bg-[#172B4D] px-3 py-1 text-xs font-semibold text-white dark:bg-[#2563EB]"
            >
              Run
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handlePreset('random')}
              className="rounded border border-slate-200 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Random
            </button>
            <button
              type="button"
              onClick={() => handlePreset('reverse')}
              className="rounded border border-slate-200 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Reverse
            </button>
            <button
              type="button"
              onClick={() => handlePreset('sorted')}
              className="rounded border border-slate-200 px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Sorted
            </button>
          </div>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded border border-[#DC2626]/40 bg-red-50 px-3 py-2 text-xs text-[#DC2626] dark:bg-red-950/30">
            {error}
          </div>
        )}

        {/* Side-by-Side Visualizers */}
        <div
          className={`mt-4 grid grid-cols-1 gap-4 ${
            compareCount === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172B4D] dark:text-white">{leftAlgo.name}</h2>
              <span className="font-mono text-xs text-slate-500">
                Avg: {leftAlgo.complexity.average} · Space: {leftAlgo.complexity.space}
              </span>
            </div>
            <ArrayVisualizer step={leftStep} compact />
          </div>

          {compareCount === 3 && (
            <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#172B4D] dark:text-white">{midAlgo.name}</h2>
                <span className="font-mono text-xs text-slate-500">
                  Avg: {midAlgo.complexity.average} · Space: {midAlgo.complexity.space}
                </span>
              </div>
              <ArrayVisualizer step={midStep} compact />
            </div>
          )}

          <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172B4D] dark:text-white">{rightAlgo.name}</h2>
              <span className="font-mono text-xs text-slate-500">
                Avg: {rightAlgo.complexity.average} · Space: {rightAlgo.complexity.space}
              </span>
            </div>
            <ArrayVisualizer step={rightStep} compact />
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-slate-200 dark:border-slate-800">
          <PlaybackControls
            currentStep={playback.currentStep}
            totalSteps={maxSteps}
            isPlaying={playback.isPlaying}
            speed={playback.speed}
            onPlayPause={playback.togglePlay}
            onNext={playback.nextStep}
            onPrev={playback.prevStep}
            onRestart={playback.restart}
            onJumpToStart={playback.jumpToStart}
            onJumpToEnd={playback.jumpToEnd}
            onSeek={playback.seekTo}
            onSpeedChange={playback.setSpeed}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
          />
        </div>

        {/* Metrics Comparison Table */}
        <div className="mt-6 rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
            Execution Metrics Summary
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2 pr-4">Metric</th>
                  <th className="py-2 pr-4">{leftAlgo.name}</th>
                  {compareCount === 3 && <th className="py-2 pr-4">{midAlgo.name}</th>}
                  <th className="py-2">{rightAlgo.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                <tr>
                  <td className="py-2 pr-4 font-sans text-slate-600 dark:text-slate-400">
                    Total Execution Steps
                  </td>
                  <td className="py-2 pr-4 font-semibold">{leftExec.steps.length}</td>
                  {compareCount === 3 && <td className="py-2 pr-4 font-semibold">{midExec.steps.length}</td>}
                  <td className="py-2 font-semibold">{rightExec.steps.length}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans text-slate-600 dark:text-slate-400">
                    Total Comparisons
                  </td>
                  <td className="py-2 pr-4 font-semibold">{leftExec.totalComparisons}</td>
                  {compareCount === 3 && <td className="py-2 pr-4 font-semibold">{midExec.totalComparisons}</td>}
                  <td className="py-2 font-semibold">{rightExec.totalComparisons}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans text-slate-600 dark:text-slate-400">
                    Total Swaps
                  </td>
                  <td className="py-2 pr-4 font-semibold">{leftExec.totalSwaps}</td>
                  {compareCount === 3 && <td className="py-2 pr-4 font-semibold">{midExec.totalSwaps}</td>}
                  <td className="py-2 font-semibold">{rightExec.totalSwaps}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans text-slate-600 dark:text-slate-400">
                    Total Array Writes
                  </td>
                  <td className="py-2 pr-4 font-semibold">{leftExec.totalWrites}</td>
                  {compareCount === 3 && <td className="py-2 pr-4 font-semibold">{midExec.totalWrites}</td>}
                  <td className="py-2 font-semibold">{rightExec.totalWrites}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans text-slate-600 dark:text-slate-400">
                    Measured Computation Time (JS)
                  </td>
                  <td className="py-2 pr-4">{leftExec.computationTimeMs} ms</td>
                  {compareCount === 3 && <td className="py-2 pr-4">{midExec.computationTimeMs} ms</td>}
                  <td className="py-2">{rightExec.computationTimeMs} ms</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Note: Measured computation time reflects local browser step-generation time (distinct
              from animation playback duration) and is not a universal hardware benchmark.
            </span>
          </p>
        </div>
          </>
        )}
      </div>
    </div>
  );
};
