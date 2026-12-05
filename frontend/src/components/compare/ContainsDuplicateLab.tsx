import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, Shuffle, SkipForward } from 'lucide-react';

interface BruteDupStep {
  i: number;
  j: number;
  tried: number;
  found: boolean;
  note: string;
}

interface SortScanStep {
  arr: number[];
  l: number;
  r: number;
  checks: number;
  sorted: boolean;
  found: boolean;
  note: string;
}

interface HashSetStep {
  idx: number;
  currVal: number | null;
  seen: number[];
  lookups: number;
  found: boolean;
  note: string;
}

const DEFAULT_ARR = [42, 17, 88, 5, 63, 29, 29];

function generateDuplicateArray(): number[] {
  const set = new Set<number>();
  while (set.size < 6) {
    set.add(Math.floor(Math.random() * 88) + 5);
  }
  const unique = Array.from(set);
  const dupVal = unique[Math.floor(Math.random() * unique.length)];
  const insertAt = 3 + Math.floor(Math.random() * 4);
  unique.splice(insertAt, 0, dupVal);
  return unique;
}

function buildBruteDupSteps(arr: number[]): BruteDupStep[] {
  const steps: BruteDupStep[] = [
    { i: -1, j: -1, tried: 0, found: false, note: 'compare every pair' },
  ];
  let tried = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      tried++;
      const found = arr[i] === arr[j];
      steps.push({
        i,
        j,
        tried,
        found,
        note: found ? `${arr[i]} = ${arr[j]} ✓` : `${arr[i]} ≠ ${arr[j]}`,
      });
      if (found) return steps;
    }
  }
  return steps;
}

function buildSortScanSteps(arr: number[]): SortScanStep[] {
  const steps: SortScanStep[] = [
    {
      arr: [...arr],
      l: -1,
      r: -1,
      checks: 0,
      sorted: false,
      found: false,
      note: 'unsorted, sort first',
    },
  ];
  const sorted = [...arr].sort((a, b) => a - b);
  steps.push({
    arr: sorted,
    l: 0,
    r: 1,
    checks: 0,
    sorted: true,
    found: false,
    note: 'sorted, scan neighbours',
  });

  let checks = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    checks++;
    const found = sorted[i] === sorted[i + 1];
    steps.push({
      arr: sorted,
      l: i,
      r: i + 1,
      checks,
      sorted: true,
      found,
      note: found ? `${sorted[i]} = ${sorted[i + 1]} ✓` : `${sorted[i]} ≠ ${sorted[i + 1]}`,
    });
    if (found) return steps;
  }
  return steps;
}

function buildHashSetSteps(arr: number[]): HashSetStep[] {
  const steps: HashSetStep[] = [
    { idx: -1, currVal: null, seen: [], lookups: 0, found: false, note: 'one pass, left to right' },
  ];
  const seen: number[] = [];
  let lookups = 0;
  for (let i = 0; i < arr.length; i++) {
    lookups++;
    const val = arr[i];
    if (seen.includes(val)) {
      steps.push({
        idx: i,
        currVal: val,
        seen: [...seen],
        lookups,
        found: true,
        note: `${val}, seen before ✓`,
      });
      return steps;
    }
    seen.push(val);
    steps.push({
      idx: i,
      currVal: val,
      seen: [...seen],
      lookups,
      found: false,
      note: `${val} → add to set`,
    });
  }
  return steps;
}

export const ContainsDuplicateLab: React.FC = () => {
  const [arr, setArr] = useState<number[]>(DEFAULT_ARR);
  const [mode, setMode] = useState<'parallel' | 'sequential'>('parallel');
  const [tick, setTick] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const bruteSteps = useMemo(() => buildBruteDupSteps(arr), [arr]);
  const sortSteps = useMemo(() => buildSortScanSteps(arr), [arr]);
  const hashSteps = useMemo(() => buildHashSetSteps(arr), [arr]);

  const totalTicks =
    mode === 'parallel'
      ? Math.max(bruteSteps.length, sortSteps.length, hashSteps.length) - 1
      : bruteSteps.length - 1 + (sortSteps.length - 1) + (hashSteps.length - 1);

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
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying, tick, totalTicks]);

  let bIdx = 0;
  let sIdx = 0;
  let hIdx = 0;

  if (mode === 'parallel') {
    bIdx = Math.min(tick, bruteSteps.length - 1);
    sIdx = Math.min(tick, sortSteps.length - 1);
    hIdx = Math.min(tick, hashSteps.length - 1);
  } else {
    const bMax = bruteSteps.length - 1;
    const sMax = sortSteps.length - 1;
    const hMax = hashSteps.length - 1;
    if (tick <= bMax) {
      bIdx = tick;
    } else if (tick <= bMax + sMax) {
      bIdx = bMax;
      sIdx = tick - bMax;
    } else {
      bIdx = bMax;
      sIdx = sMax;
      hIdx = Math.min(hMax, tick - bMax - sMax);
    }
  }

  const bStep = bruteSteps[bIdx];
  const sStep = sortSteps[sIdx];
  const hStep = hashSteps[hIdx];

  const dupValue = hashSteps[hashSteps.length - 1]?.currVal;

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
            Contains Duplicate: Brute Force vs Sorting vs Hash Set
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Why a hash set finds a repeat in one pass, and what sorting first buys you.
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
            onClick={() => {
              setArr(generateDuplicateArray());
              setTick(0);
              setIsPlaying(false);
            }}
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

      {/* Question Pill */}
      <div className="mt-4 flex justify-center">
        <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-1 font-mono text-xs font-bold text-[#172B4D] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          any number twice?
        </div>
      </div>

      {/* 3 Columns */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* 1. Brute Force */}
        <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded border border-amber-500/40 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  BRUTE FORCE
                </span>
                <span className="text-slate-500 dark:text-slate-400">compare every pair</span>
              </div>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">O(n²)</span>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-1.5">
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
                    key={`dup-bf-${idx}`}
                    className={`flex h-11 w-11 items-center justify-center rounded border font-mono text-sm transition-all ${cls}`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 text-center">
            <div
              className={`font-mono text-xs font-semibold ${
                bStep.found
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {bStep.note}
            </div>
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

        {/* 2. Sort + Scan */}
        <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded border border-purple-500/40 bg-purple-50 px-2 py-0.5 font-mono text-[10px] font-bold text-purple-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300">
                  SORT + SCAN
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  sort, then check neighbours
                </span>
              </div>
              <span className="font-mono font-bold text-purple-600 dark:text-fuchsia-400">
                O(n log n)
              </span>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-1.5">
              {sStep.arr.map((val, idx) => {
                const isL = idx === sStep.l;
                const isR = idx === sStep.r;
                let cls =
                  'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                if (sStep.found && (isL || isR)) {
                  cls = 'border-emerald-600 bg-emerald-600 text-white font-bold';
                } else if (isL || isR) {
                  cls = 'border-purple-500 bg-purple-100 text-purple-900 font-bold dark:bg-fuchsia-500/25 dark:text-fuchsia-200';
                }
                return (
                  <div key={`dup-ss-${idx}`} className="flex flex-col items-center">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded border font-mono text-sm transition-all ${cls}`}
                    >
                      {val}
                    </div>
                    <span className="mt-1 h-3 font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                      {isL ? '▲ left' : isR ? '▲ right' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-center">
            <div
              className={`font-mono text-xs font-semibold ${
                sStep.found
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {sStep.note}
            </div>
            <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-700">
              <div className="text-[10px] font-bold tracking-wider text-purple-600 uppercase dark:text-fuchsia-400">
                Checks After Sort
              </div>
              <div className="font-mono text-2xl font-bold text-purple-600 dark:text-fuchsia-400">
                {sStep.checks}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Hash Set */}
        <div className="flex flex-col justify-between rounded-md border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded border border-blue-500/40 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2563EB] dark:bg-sky-500/15 dark:text-sky-300">
                  HASH SET
                </span>
                <span className="text-slate-500 dark:text-slate-400">remember what you pass</span>
              </div>
              <span className="font-mono font-bold text-[#2563EB] dark:text-sky-400">O(n)</span>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-1.5">
              {arr.map((val, idx) => {
                const isCurr = idx === hStep.idx;
                const isDup = hStep.found && val === hStep.currVal;
                let cls =
                  'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                if (isDup) {
                  cls = 'border-emerald-600 bg-emerald-600 text-white font-bold';
                } else if (isCurr) {
                  cls = 'border-[#2563EB] bg-blue-100 text-blue-900 font-bold dark:bg-sky-500/25 dark:text-sky-200';
                }
                return (
                  <div
                    key={`dup-hs-${idx}`}
                    className={`flex h-11 w-11 items-center justify-center rounded border font-mono text-sm transition-all ${cls}`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>

            {/* seen X? row */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              <span className="rounded border border-emerald-500/40 bg-emerald-50 px-2 py-1 font-mono text-[11px] text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                {hStep.currVal !== null ? `seen ${hStep.currVal}?` : 'seen?'}
              </span>
              {arr.map((_, slotIdx) => {
                const val = hStep.seen[slotIdx];
                const isMatch = hStep.found && val === hStep.currVal;
                return (
                  <div
                    key={`dup-slot-${slotIdx}`}
                    className={`flex h-8 w-8 items-center justify-center rounded border font-mono text-xs transition-all ${
                      isMatch
                        ? 'border-emerald-600 bg-emerald-600 text-white font-bold'
                        : val !== undefined
                          ? 'border-blue-300 bg-blue-50 text-[#2563EB] dark:border-sky-500/50 dark:bg-sky-950/50 dark:text-sky-200'
                          : 'border-dashed border-slate-300 bg-transparent text-transparent dark:border-slate-700'
                    }`}
                  >
                    {val ?? '·'}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 text-center">
            <div
              className={`font-mono text-xs font-semibold ${
                hStep.found
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {hStep.note}
            </div>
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

      {/* Summary + Parallel/Sequential Toggle */}
      <div className="mt-4 text-center">
        {bStep.found && sStep.found && hStep.found && dupValue !== null && (
          <div className="mb-3">
            <div className="text-xs font-bold text-[#172B4D] dark:text-white">
              Same answer: {dupValue} appears twice
            </div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              one pass: {hStep.lookups} lookups · brute force: {bStep.tried} pairs
            </div>
          </div>
        )}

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

