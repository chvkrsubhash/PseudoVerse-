import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, SkipForward } from 'lucide-react';

interface BruteStep {
  i: number;
  j: number;
  tried: number;
  found: boolean;
  note: string;
}

interface TwoPtrStep {
  arr: number[];
  l: number;
  r: number;
  ops: number;
  sorted: boolean;
  found: boolean;
  note: string;
}

interface HashStep {
  idx: number;
  seen: number[];
  lookups: number;
  matchVal: number | null;
  found: boolean;
  note: string;
}

const DEFAULT_ARR = [58, 7, 92, 31, 44, 82, 18];
const DEFAULT_TARGET = 100;

function generateTwoSumDataset(): { arr: number[]; target: number } {
  const base = Array.from({ length: 7 }, () => Math.floor(Math.random() * 85) + 5);
  const i = Math.floor(Math.random() * 4);
  const j = 4 + Math.floor(Math.random() * 3);
  const target = base[i] + base[j];
  return { arr: base, target };
}

function buildBruteSteps(arr: number[], target: number): BruteStep[] {
  const steps: BruteStep[] = [
    {
      i: -1,
      j: -1,
      tried: 0,
      found: false,
      note: `${(arr.length * (arr.length - 1)) / 2} pairs to try`,
    },
  ];
  let tried = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      tried++;
      const sum = arr[i] + arr[j];
      const found = sum === target;
      steps.push({
        i,
        j,
        tried,
        found,
        note: found
          ? `${arr[i]} + ${arr[j]} = ${target} ✓`
          : `${arr[i]} + ${arr[j]} = ${sum} ≠ ${target}`,
      });
      if (found) return steps;
    }
  }
  return steps;
}

function buildTwoPtrSteps(arr: number[], target: number): TwoPtrStep[] {
  const steps: TwoPtrStep[] = [
    {
      arr: [...arr],
      l: -1,
      r: -1,
      ops: 0,
      sorted: false,
      found: false,
      note: 'unsorted, sort first',
    },
  ];

  const sorted = [...arr].sort((a, b) => a - b);
  const sortCost = Math.round(arr.length * Math.log2(arr.length));
  steps.push({
    arr: sorted,
    l: 0,
    r: sorted.length - 1,
    ops: sortCost,
    sorted: true,
    found: false,
    note: `sorted (~${sortCost} ops), close in`,
  });

  let l = 0;
  let r = sorted.length - 1;
  let ops = sortCost;
  while (l < r) {
    ops++;
    const sum = sorted[l] + sorted[r];
    if (sum === target) {
      steps.push({
        arr: sorted,
        l,
        r,
        ops,
        sorted: true,
        found: true,
        note: `${sorted[l]} + ${sorted[r]} = ${target} ✓`,
      });
      return steps;
    }
    steps.push({
      arr: sorted,
      l,
      r,
      ops,
      sorted: true,
      found: false,
      note: `${sorted[l]} + ${sorted[r]} = ${sum} ${sum < target ? '<' : '>'} ${target}`,
    });
    if (sum < target) l++;
    else r--;
  }
  return steps;
}

function buildHashSteps(arr: number[], target: number): HashStep[] {
  const steps: HashStep[] = [
    {
      idx: -1,
      seen: [],
      lookups: 0,
      matchVal: null,
      found: false,
      note: 'one pass, left to right',
    },
  ];
  const seen: number[] = [];
  let lookups = 0;

  for (let i = 0; i < arr.length; i++) {
    lookups++;
    const need = target - arr[i];
    if (seen.includes(need)) {
      steps.push({
        idx: i,
        seen: [...seen],
        lookups,
        matchVal: need,
        found: true,
        note: `need ${need}: found in map! ✓`,
      });
      return steps;
    }
    seen.push(arr[i]);
    steps.push({
      idx: i,
      seen: [...seen],
      lookups,
      matchVal: null,
      found: false,
      note: `need ${need}? miss → store ${arr[i]}`,
    });
  }
  return steps;
}

export const TwoSumCompareLab: React.FC = () => {
  const [arr, setArr] = useState<number[]>(DEFAULT_ARR);
  const [target, setTarget] = useState<number>(DEFAULT_TARGET);
  const [mode, setMode] = useState<'parallel' | 'sequential'>('parallel');
  const [tick, setTick] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const bruteSteps = useMemo(() => buildBruteSteps(arr, target), [arr, target]);
  const twoPtrSteps = useMemo(() => buildTwoPtrSteps(arr, target), [arr, target]);
  const hashSteps = useMemo(() => buildHashSteps(arr, target), [arr, target]);

  const totalTicks =
    mode === 'parallel'
      ? Math.max(bruteSteps.length, twoPtrSteps.length, hashSteps.length) - 1
      : bruteSteps.length - 1 + (twoPtrSteps.length - 1) + (hashSteps.length - 1);

  useEffect(() => {
    if (!isPlaying) return;
    if (tick >= totalTicks) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setTick((p) => {
        if (p >= totalTicks) {
          setIsPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, 550);
    return () => window.clearInterval(timer);
  }, [isPlaying, tick, totalTicks]);

  let bIdx = 0;
  let tIdx = 0;
  let hIdx = 0;

  if (mode === 'parallel') {
    bIdx = Math.min(tick, bruteSteps.length - 1);
    tIdx = Math.min(tick, twoPtrSteps.length - 1);
    hIdx = Math.min(tick, hashSteps.length - 1);
  } else {
    const bMax = bruteSteps.length - 1;
    const tMax = twoPtrSteps.length - 1;
    const hMax = hashSteps.length - 1;
    if (tick <= bMax) {
      bIdx = tick;
    } else if (tick <= bMax + tMax) {
      bIdx = bMax;
      tIdx = tick - bMax;
    } else {
      bIdx = bMax;
      tIdx = tMax;
      hIdx = Math.min(hMax, tick - bMax - tMax);
    }
  }

  const bStep = bruteSteps[bIdx];
  const tStep = twoPtrSteps[tIdx];
  const hStep = hashSteps[hIdx];

  const handleShuffle = () => {
    const next = generateTwoSumDataset();
    setArr(next.arr);
    setTarget(next.target);
    setTick(0);
    setIsPlaying(false);
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
            Two Sum: Brute Force vs Two Pointers vs Hash Map
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Why a hash map turns Two Sum into one pass, and what sorting first buys you.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (tick >= totalTicks) setTick(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTick((p) => Math.min(totalTicks, p + 1));
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>New Array</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTick(0);
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Target Pill */}
      <div className="mt-4 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800">
          <span className="tracking-wider text-slate-500 uppercase dark:text-slate-400">
            FIND A + B =
          </span>
          <span className="text-base font-bold text-[#172B4D] dark:text-white">{target}</span>
        </div>
      </div>

      {/* 3-way Comparison */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* 1. Brute Force */}
        <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded border border-amber-500/40 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  BRUTE FORCE
                </span>
                <span className="text-slate-500 dark:text-slate-400">try every pair</span>
              </div>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">O(n²)</span>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {arr.map((val, idx) => {
                const isPair = idx === bStep.i || idx === bStep.j;
                let cls =
                  'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                if (bStep.found && isPair) {
                  cls = 'border-emerald-600 bg-emerald-600 text-white font-bold';
                } else if (isPair) {
                  cls = 'border-amber-500 bg-amber-100 text-amber-900 font-bold dark:bg-amber-500/20 dark:text-amber-200';
                }
                return (
                  <div
                    key={`bf-${idx}`}
                    className={`flex h-11 w-11 items-center justify-center rounded border font-mono text-sm transition-all ${cls}`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 text-center">
            <div className="font-mono text-xs text-slate-600 dark:text-slate-300">{bStep.note}</div>
            <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-700">
              <div className="text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                Pairs Tried
              </div>
              <div className="font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
                {bStep.tried}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Sort + Two Pointers */}
        <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded border border-purple-500/40 bg-purple-50 px-2 py-0.5 font-mono text-[10px] font-bold text-purple-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300">
                  SORT + TWO POINTERS
                </span>
                <span className="text-slate-500 dark:text-slate-400">sort, then close in</span>
              </div>
              <span className="font-mono font-bold text-purple-600 dark:text-fuchsia-400">
                O(n log n)
              </span>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {tStep.arr.map((val, idx) => {
                const isL = idx === tStep.l;
                const isR = idx === tStep.r;
                const isElim = tStep.sorted && (idx < tStep.l || idx > tStep.r);
                let cls =
                  'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                if (tStep.found && (isL || isR)) {
                  cls = 'border-emerald-600 bg-emerald-600 text-white font-bold';
                } else if (isL || isR) {
                  cls = 'border-purple-500 bg-purple-100 text-purple-900 font-bold dark:bg-fuchsia-500/25 dark:text-fuchsia-200';
                } else if (isElim) {
                  cls =
                    'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600';
                }
                return (
                  <div
                    key={`tp-${idx}`}
                    className={`flex h-11 w-11 items-center justify-center rounded border font-mono text-sm transition-all ${cls}`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 text-center">
            <div className="font-mono text-xs text-slate-600 dark:text-slate-300">{tStep.note}</div>
            <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-700">
              <div className="text-[10px] font-bold tracking-wider text-purple-600 uppercase dark:text-fuchsia-400">
                Sums + Sort
              </div>
              <div className="font-mono text-2xl font-bold text-purple-600 dark:text-fuchsia-400">
                {tStep.ops}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Hash Map */}
        <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded border border-blue-500/40 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2563EB] dark:bg-sky-500/15 dark:text-sky-300">
                  HASH MAP
                </span>
                <span className="text-slate-500 dark:text-slate-400">remember what you pass</span>
              </div>
              <span className="font-mono font-bold text-[#2563EB] dark:text-sky-400">O(n)</span>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-1.5">
              {arr.map((val, idx) => {
                const isCurr = idx === hStep.idx;
                const isMatch = hStep.found && val === hStep.matchVal;
                let cls =
                  'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                if (hStep.found && (isCurr || isMatch)) {
                  cls = 'border-emerald-600 bg-emerald-600 text-white font-bold';
                } else if (isCurr) {
                  cls = 'border-[#2563EB] bg-blue-100 text-blue-900 font-bold dark:bg-sky-500/25 dark:text-sky-200';
                }
                return (
                  <div
                    key={`hm-${idx}`}
                    className={`flex h-11 w-11 items-center justify-center rounded border font-mono text-sm transition-all ${cls}`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>

            {/* seen? slots */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              <span className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                seen?
              </span>
              {arr.map((_, slotIdx) => {
                const val = hStep.seen[slotIdx];
                const isMatched = hStep.found && val === hStep.matchVal;
                return (
                  <div
                    key={`seen-${slotIdx}`}
                    className={`flex h-8 w-8 items-center justify-center rounded border font-mono text-xs transition-all ${
                      isMatched
                        ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : val !== undefined
                          ? 'border-blue-300 bg-blue-50 text-[#2563EB] dark:border-sky-500/50 dark:bg-sky-950/50 dark:text-sky-200'
                          : 'border-dashed border-slate-300 bg-transparent text-transparent dark:border-slate-700'
                    }`}
                  >
                    {val ?? ''}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-center">
            <div className="font-mono text-xs text-slate-600 dark:text-slate-300">{hStep.note}</div>
            <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-700">
              <div className="text-[10px] font-bold tracking-wider text-[#2563EB] uppercase dark:text-sky-400">
                Lookups
              </div>
              <div className="font-mono text-2xl font-bold text-[#2563EB] dark:text-sky-400">
                {hStep.lookups}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Parallel / Sequential Toggle */}
      <div className="mt-5 flex justify-center">
        <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('parallel');
              setTick(0);
              setIsPlaying(false);
            }}
            className={`rounded px-3 py-1 font-semibold transition-colors ${
              mode === 'parallel'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            Parallel
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sequential');
              setTick(0);
              setIsPlaying(false);
            }}
            className={`rounded px-3 py-1 font-semibold transition-colors ${
              mode === 'sequential'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            Sequential
          </button>
        </div>
      </div>
    </div>
  );
};

