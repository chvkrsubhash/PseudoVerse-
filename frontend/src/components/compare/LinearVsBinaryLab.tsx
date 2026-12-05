import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, SkipForward } from 'lucide-react';

interface SearchStep {
  linearChecked: number[];
  linearCurrent: number | null;
  linearFound: boolean;
  binaryLow: number;
  binaryHigh: number;
  binaryMid: number | null;
  binaryChecked: number[];
  binaryFound: boolean;
}

function buildSnakeGrid(): number[] {
  const cells: number[] = [];
  for (let rowFromTop = 0; rowFromTop < 10; rowFromTop++) {
    const rowFromBottom = 9 - rowFromTop;
    const start = rowFromBottom * 10 + 1;
    const rowNums = Array.from({ length: 10 }, (_, i) => start + i);
    if (rowFromBottom % 2 === 1) {
      rowNums.reverse();
    }
    cells.push(...rowNums);
  }
  return cells;
}

const GRID_CELLS = buildSnakeGrid();

function computeSearchRace(target: number): SearchStep[] {
  // Step 0: Initial state with 0 guesses on both sides
  const steps: SearchStep[] = [
    {
      linearChecked: [],
      linearCurrent: null,
      linearFound: false,
      binaryLow: 1,
      binaryHigh: 100,
      binaryMid: null,
      binaryChecked: [],
      binaryFound: false,
    },
  ];

  let linIdx = 1;
  const linearChecked: number[] = [];
  let linearFound = false;

  let low = 1;
  let high = 100;
  const binaryChecked: number[] = [];
  let binaryFound = false;

  while (!linearFound || !binaryFound) {
    let linCurr: number | null = null;
    if (!linearFound && linIdx <= 100) {
      linCurr = linIdx;
      linearChecked.push(linIdx);
      if (linIdx === target) {
        linearFound = true;
      } else {
        linIdx++;
      }
    }

    let binMid: number | null = null;
    if (!binaryFound && low <= high) {
      binMid = Math.floor((low + high) / 2);
      binaryChecked.push(binMid);
      if (binMid === target) {
        binaryFound = true;
      } else if (binMid < target) {
        low = binMid + 1;
      } else {
        high = binMid - 1;
      }
    }

    steps.push({
      linearChecked: [...linearChecked],
      linearCurrent: linCurr,
      linearFound,
      binaryLow: low,
      binaryHigh: high,
      binaryMid: binMid,
      binaryChecked: [...binaryChecked],
      binaryFound,
    });

    if (steps.length > 105) break;
  }

  return steps;
}

export const LinearVsBinaryLab: React.FC = () => {
  const [target, setTarget] = useState<number>(73);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const steps = useMemo(() => computeSearchRace(target), [target]);
  const current = steps[Math.min(stepIdx, steps.length - 1)] ?? steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying, stepIdx, steps.length]);

  const handleSelectTarget = (num: number) => {
    setTarget(num);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleRandomTarget = () => {
    const next = Math.floor(Math.random() * 100) + 1;
    setTarget(next);
    setStepIdx(0);
    setIsPlaying(false);
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
            Linear vs Binary Search
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Why halving the range beats checking one by one, and when it does not. Click any tile
            (1–100) to set the target.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Target:</span>
            <input
              type="number"
              min={1}
              max={100}
              value={target}
              onChange={(e) => {
                const v = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                setTarget(v);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              aria-label="Search target from 1 to 100"
              className="w-14 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-center font-mono font-bold text-[#172B4D] focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Race'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((p) => Math.min(steps.length - 1, p + 1));
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={handleRandomTarget}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Side-by-side 10x10 grids */}
      <div className="mt-5 grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        {/* Linear Search */}
        <div>
          <div className="mb-2 flex items-end justify-between px-1">
            <div>
              <div className="text-sm font-bold text-[#172B4D] dark:text-white">one by one</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                linear search · O(n)
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Guesses
              </div>
              <div className="font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
                {current.linearChecked.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-10 gap-1">
            {GRID_CELLS.map((num) => {
              const isCurrent = current.linearCurrent === num;
              const isChecked = current.linearChecked.includes(num);
              const isFoundTile = current.linearFound && num === target;

              let cls =
                'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
              if (isFoundTile) {
                cls = 'bg-emerald-600 text-white border-emerald-700 font-bold';
              } else if (isCurrent) {
                cls = 'bg-amber-400 text-slate-950 border-amber-500 font-bold';
              } else if (isChecked) {
                cls =
                  'bg-slate-200/60 text-slate-400 border-slate-200 dark:bg-slate-900/50 dark:text-slate-600 dark:border-slate-800';
              }

              return (
                <button
                  key={`lin-${num}`}
                  type="button"
                  onClick={() => handleSelectTarget(num)}
                  className={`flex aspect-square items-center justify-center rounded border font-mono text-xs font-semibold transition-all ${cls}`}
                  title={`Set target to ${num}`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        {/* VS Divider */}
        <div className="flex flex-col items-center justify-center py-2">
          <div className="hidden h-24 w-px bg-slate-200 lg:block dark:bg-slate-800" />
          <span className="my-2 font-mono text-xs font-bold tracking-widest text-slate-400 uppercase">
            vs
          </span>
          <div className="hidden h-24 w-px bg-slate-200 lg:block dark:bg-slate-800" />
        </div>

        {/* Binary Search */}
        <div>
          <div className="mb-2 flex items-end justify-between px-1">
            <div>
              <div className="text-sm font-bold text-[#172B4D] dark:text-white">
                split the middle
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                binary search · O(log n)
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Guesses
              </div>
              <div className="font-mono text-2xl font-bold text-[#2563EB] dark:text-sky-400">
                {current.binaryChecked.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-10 gap-1">
            {GRID_CELLS.map((num) => {
              const isMid = current.binaryMid === num;
              const isFoundTile = current.binaryFound && num === target;
              const isEliminated =
                !isFoundTile &&
                (num < current.binaryLow ||
                  num > current.binaryHigh ||
                  current.binaryChecked.includes(num));

              let cls =
                'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
              if (isFoundTile) {
                cls = 'bg-emerald-600 text-white border-emerald-700 font-bold';
              } else if (isMid) {
                cls = 'bg-amber-400 text-slate-950 border-amber-500 font-bold';
              } else if (isEliminated) {
                cls =
                  'bg-slate-200/60 text-slate-400 border-slate-200 dark:bg-slate-900/50 dark:text-slate-600 dark:border-slate-800';
              }

              return (
                <button
                  key={`bin-${num}`}
                  type="button"
                  onClick={() => handleSelectTarget(num)}
                  className={`flex aspect-square items-center justify-center rounded border font-mono text-xs font-semibold transition-all ${cls}`}
                  title={`Set target to ${num}`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer summary */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <div>
          Target: <strong className="font-mono text-slate-900 dark:text-white">{target}</strong> ·
          Binary Search active range:{' '}
          <strong className="font-mono text-[#2563EB] dark:text-sky-400">
            [{current.binaryLow}, {current.binaryHigh}]
          </strong>
        </div>
        <div className="font-mono">
          {current.binaryFound && current.linearFound
            ? `Binary took ${current.binaryChecked.length} guesses vs Linear ${current.linearChecked.length}`
            : `Step ${stepIdx} / ${steps.length - 1}`}
        </div>
      </div>
    </div>
  );
};
