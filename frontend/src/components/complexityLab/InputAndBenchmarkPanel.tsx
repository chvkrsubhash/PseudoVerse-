import React from 'react';
import type {
  BenchmarkConfig,
  CustomInputConfig,
  ExecutionMode,
  InputPattern,
} from '../../complexityLab/types';

interface InputAndBenchmarkPanelProps {
  mode: ExecutionMode;
  onChangeMode: (mode: ExecutionMode) => void;
  customInput: CustomInputConfig;
  onChangeCustomInput: (cfg: CustomInputConfig) => void;
  benchmarkConfig: BenchmarkConfig;
  onChangeBenchmarkConfig: (cfg: BenchmarkConfig) => void;
}

const DEFAULT_SIZES = [10, 50, 100, 500, 1000, 5000, 10000];

export const InputAndBenchmarkPanel: React.FC<InputAndBenchmarkPanelProps> = ({
  mode,
  onChangeMode,
  customInput,
  onChangeCustomInput,
  benchmarkConfig,
  onChangeBenchmarkConfig,
}) => {
  const applyRangeSizes = (start: number, max: number, step: number) => {
    const safeStart = Math.max(1, start);
    const safeMax = Math.max(safeStart, Math.min(25000, max));
    const safeStep = Math.max(1, step);
    const arr: number[] = [];
    for (let n = safeStart; n <= safeMax && arr.length < 15; n += safeStep) {
      arr.push(n);
    }
    if (arr.length > 0 && arr[arr.length - 1] !== safeMax && arr.length < 15) {
      arr.push(safeMax);
    }
    onChangeBenchmarkConfig({
      ...benchmarkConfig,
      startSize: safeStart,
      maxSize: safeMax,
      intervalStep: safeStep,
      sizes: arr,
    });
  };

  return (
    <div className="flex h-full flex-col rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      {/* Mode Switcher */}
      <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <span className="text-xs font-bold tracking-wider text-[#172B4D] uppercase dark:text-white">
          Execution & Input Controls
        </span>
        <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onChangeMode('custom')}
            className={`rounded px-2.5 py-1 font-semibold transition-colors ${
              mode === 'custom'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Custom Input
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('benchmark')}
            className={`rounded px-2.5 py-1 font-semibold transition-colors ${
              mode === 'benchmark'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Performance Mode
          </button>
        </div>
      </div>

      {mode === 'custom' ? (
        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Input Type
            </label>
            <select
              value={customInput.inputKind}
              onChange={(e) =>
                onChangeCustomInput({
                  ...customInput,
                  inputKind: e.target.value as CustomInputConfig['inputKind'],
                })
              }
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="auto">Auto-detect (JSON / Python literal)</option>
              <option value="array">Array (e.g. [12, 45, 7, 23])</option>
              <option value="sorted-array">Sorted Array (auto-sorts input)</option>
              <option value="integer">Integer (e.g. 15)</option>
              <option value="string">String (e.g. "ababc")</option>
              <option value="matrix">2D Matrix (e.g. [[1,2],[3,4]])</option>
              <option value="json">JSON Object / Payload</option>
              <option value="multi-param">Multiple Parameters</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Primary Input (<code>arr</code> / <code>n</code>)
            </label>
            <textarea
              rows={3}
              value={customInput.rawInput}
              onChange={(e) =>
                onChangeCustomInput({ ...customInput, rawInput: e.target.value })
              }
              placeholder="[12, 45, 7, 23, 89]"
              className="w-full rounded border border-slate-300 bg-slate-50 p-2 font-mono text-xs focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Optional Target / 2nd Parameter (<code>target</code>)
            </label>
            <input
              type="text"
              value={customInput.targetValue}
              onChange={(e) =>
                onChangeCustomInput({ ...customInput, targetValue: e.target.value })
              }
              placeholder="e.g. 42 or leave blank"
              className="w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Standard Input (<code>stdin</code>)
            </label>
            <textarea
              rows={2}
              value={customInput.stdinText}
              onChange={(e) =>
                onChangeCustomInput({ ...customInput, stdinText: e.target.value })
              }
              placeholder="Lines read by input()"
              className="w-full rounded border border-slate-300 bg-slate-50 p-2 font-mono text-xs focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Input Sizes (comma-separated)
              </label>
              <button
                type="button"
                onClick={() =>
                  onChangeBenchmarkConfig({ ...benchmarkConfig, sizes: DEFAULT_SIZES })
                }
                className="text-[11px] font-semibold text-[#2563EB] hover:underline dark:text-sky-400"
              >
                Default (10..10,000)
              </button>
            </div>
            <input
              type="text"
              value={benchmarkConfig.sizes.join(', ')}
              onChange={(e) => {
                const parsed = e.target.value
                  .split(',')
                  .map((s) => Number(s.trim()))
                  .filter((n) => Number.isFinite(n) && n >= 1 && n <= 25000);
                if (parsed.length > 0) {
                  onChangeBenchmarkConfig({ ...benchmarkConfig, sizes: parsed });
                }
              }}
              className="w-full rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Start</label>
              <input
                type="number"
                min={1}
                value={benchmarkConfig.startSize}
                onChange={(e) =>
                  applyRangeSizes(
                    Number(e.target.value) || 10,
                    benchmarkConfig.maxSize,
                    benchmarkConfig.intervalStep
                  )
                }
                className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Max</label>
              <input
                type="number"
                min={10}
                max={25000}
                value={benchmarkConfig.maxSize}
                onChange={(e) =>
                  applyRangeSizes(
                    benchmarkConfig.startSize,
                    Number(e.target.value) || 1000,
                    benchmarkConfig.intervalStep
                  )
                }
                className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500">Step</label>
              <input
                type="number"
                min={1}
                value={benchmarkConfig.intervalStep}
                onChange={(e) =>
                  applyRangeSizes(
                    benchmarkConfig.startSize,
                    benchmarkConfig.maxSize,
                    Number(e.target.value) || 100
                  )
                }
                className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Repetitions
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={benchmarkConfig.repetitions}
                onChange={(e) =>
                  onChangeBenchmarkConfig({
                    ...benchmarkConfig,
                    repetitions: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                  })
                }
                className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Random Seed
              </label>
              <input
                type="number"
                value={benchmarkConfig.seed}
                onChange={(e) =>
                  onChangeBenchmarkConfig({
                    ...benchmarkConfig,
                    seed: Number(e.target.value) || 42,
                  })
                }
                className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Input Pattern
              </label>
              <select
                value={benchmarkConfig.pattern}
                onChange={(e) =>
                  onChangeBenchmarkConfig({
                    ...benchmarkConfig,
                    pattern: e.target.value as InputPattern,
                  })
                }
                className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="random">Random Data</option>
                <option value="sorted">Sorted Data</option>
                <option value="reverse">Reverse-Sorted</option>
                <option value="best-case">Best-Case Pattern</option>
                <option value="worst-case">Worst-Case Pattern</option>
                <option value="custom-generator">Custom Generator</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Timeout (ms)
              </label>
              <input
                type="number"
                min={1000}
                max={60000}
                step={1000}
                value={benchmarkConfig.timeoutMs}
                onChange={(e) =>
                  onChangeBenchmarkConfig({
                    ...benchmarkConfig,
                    timeoutMs: Math.max(1000, Math.min(60000, Number(e.target.value) || 15000)),
                  })
                }
                className="w-full rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={benchmarkConfig.instrumentOps}
              onChange={(e) =>
                onChangeBenchmarkConfig({
                  ...benchmarkConfig,
                  instrumentOps: e.target.checked,
                })
              }
              className="rounded accent-[#2563EB]"
            />
            <span>Instrument loop &amp; call operation counts (AST)</span>
          </label>

          {benchmarkConfig.pattern === 'custom-generator' && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Custom Generator: <code>def generate(n, seed):</code>
              </label>
              <textarea
                rows={3}
                value={benchmarkConfig.customGeneratorCode}
                onChange={(e) =>
                  onChangeBenchmarkConfig({
                    ...benchmarkConfig,
                    customGeneratorCode: e.target.value,
                  })
                }
                placeholder={`def generate(n, seed):\n    return list(range(n, 0, -1))`}
                className="w-full rounded border border-slate-300 bg-slate-50 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

