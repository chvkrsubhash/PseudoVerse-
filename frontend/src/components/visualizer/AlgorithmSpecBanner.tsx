import React from 'react';
import type { AlgorithmInput, ExecutionStep } from '../../engine/types';

interface AlgorithmSpecBannerProps {
  algorithmId: string;
  step: ExecutionStep;
  input: AlgorithmInput;
}

/**
 * Renders algorithm-specific live specification pills (pointer sums, LPS[], tries/backtracks,
 * Tower of Hanoi peg state) directly above PseudoVerse's standard ArrayVisualizer.
 */
export const AlgorithmSpecBanner: React.FC<AlgorithmSpecBannerProps> = ({
  algorithmId,
  step,
  input,
}) => {
  if (algorithmId === 'two-pointers') {
    const arr = step.array;
    const n = arr.length;
    const L = Math.max(0, Math.min(n - 1, typeof step.variables.L === 'number' ? step.variables.L : 0));
    const R = Math.max(
      0,
      Math.min(n - 1, typeof step.variables.R === 'number' ? step.variables.R : Math.max(0, n - 1))
    );
    const target =
      typeof step.variables.target === 'number'
        ? step.variables.target
        : input.target ?? (n >= 2 ? arr[0] + arr[n - 1] : 0);
    const sum =
      typeof step.variables.sum === 'number'
        ? step.variables.sum
        : n > 0
          ? arr[L] + arr[R]
          : 0;
    const isFound =
      step.variables.found === true ||
      (step.operation === 'complete' && step.sortedIndices.length >= 2);
    const isNotFound = step.operation === 'complete' && step.variables.found === false;

    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#2563EB]/10 px-2 py-0.5 font-mono font-semibold text-[#2563EB] dark:text-sky-300">
            Target Sum: {target}
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            L={L} ({arr[L] ?? '-'})
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            R={R} ({arr[R] ?? '-'})
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            Moves: {step.counters.comparisons}
          </span>
        </div>

        <span
          className={`rounded-full px-3 py-0.5 font-mono text-xs font-bold ${
            isFound
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
              : isNotFound
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
          }`}
        >
          {isFound
            ? `${arr[L]} + ${arr[R]} = ${target} ✓`
            : isNotFound
              ? `No pair sums to ${target}`
              : `${arr[L]} + ${arr[R]} = ${sum} ${sum < target ? '<' : sum > target ? '>' : '='} ${target}`}
        </span>
      </div>
    );
  }

  if (algorithmId === 'kmp-search') {
    const pat =
      typeof step.variables.pattern === 'string'
        ? step.variables.pattern
        : input.pattern ?? 'ABABC';
    const textChars =
      step.labels && step.labels.length > 0
        ? step.labels
        : step.array.map((c) => String.fromCharCode(c));
    const patChars = pat.split('');
    const lps = step.secondaryArray ?? [];
    const i = typeof step.variables.i === 'number' ? step.variables.i : 0;
    const j = typeof step.variables.j === 'number' ? step.variables.j : 0;
    const isComplete = step.operation === 'complete';
    const matchIdx =
      typeof step.variables.matchIndex === 'number' ? step.variables.matchIndex : -1;
    const rawMatches =
      typeof step.variables.matchIndices === 'string' && step.variables.matchIndices.length > 0
        ? step.variables.matchIndices.split(',').map(Number)
        : matchIdx >= 0
          ? [matchIdx]
          : [];
    const matchedCellSet = new Set<number>(step.sortedIndices);
    const isFound = (isComplete || step.operation === 'visit') && rawMatches.length > 0;
    const shift =
      step.operation === 'visit' && matchIdx >= 0
        ? matchIdx
        : isComplete && rawMatches.length > 0
          ? rawMatches[rawMatches.length - 1]
          : Math.max(0, i - j);

    return (
      <div className="mb-3 space-y-2.5 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#2563EB]/10 px-2 py-0.5 font-mono font-semibold text-[#2563EB] dark:text-sky-300">
              Substring: "{pat}"
            </span>
            <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              i={i} · j={j} · shift={shift}
            </span>
            {rawMatches.length > 0 && (
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                Matches ({rawMatches.length}): [{rawMatches.join(', ')}]
              </span>
            )}
          </div>
          {lps.length > 0 && (
            <div className="flex items-center gap-1 font-mono">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                LPS[]:
              </span>
              {lps.map((val, idx) => (
                <span
                  key={`lps-chip-${idx}`}
                  className={`inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-bold ${
                    idx === j && !isComplete
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {val}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Aligned Text & Substring/Pattern Strip */}
        <div className="overflow-x-auto rounded border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
          <div className="inline-flex flex-col gap-1.5 font-mono">
            {/* Text row */}
            <div className="flex items-center gap-1">
              <span className="w-16 shrink-0 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Text
              </span>
              {textChars.map((ch, idx) => {
                const isI = !isComplete && idx === i;
                const isMatch = matchedCellSet.has(idx);
                return (
                  <div
                    key={`kmp-t-${idx}`}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                      isMatch
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : isI
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-sky-500/20 dark:text-sky-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>

            {/* Aligned Substring / Pattern row */}
            <div className="flex items-center gap-1">
              <span className="w-16 shrink-0 text-[10px] font-bold tracking-wider text-purple-600 uppercase dark:text-purple-400">
                Substring
              </span>
              {Array.from({ length: shift }, (_, k) => (
                <div key={`kmp-pad-${k}`} className="h-7 w-7 shrink-0" />
              ))}
              {patChars.map((ch, idx) => {
                const isJ = !isComplete && idx === j;
                const isMatchedPrefix = isFound || (!isComplete && idx < j);
                return (
                  <div
                    key={`kmp-p-${idx}`}
                    className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                      isFound
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : isJ
                          ? 'border-purple-600 bg-purple-600 text-white'
                          : isMatchedPrefix
                            ? 'border-blue-300 bg-blue-50 text-[#2563EB] dark:border-sky-500/50 dark:bg-sky-950/50 dark:text-sky-300'
                            : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (algorithmId === 'n-queens') {
    const N = typeof step.variables.N === 'number' ? step.variables.N : 4;
    const placed = typeof step.variables.placed === 'number' ? step.variables.placed : 0;
    const tries = typeof step.variables.tries === 'number' ? step.variables.tries : 0;
    const backtracks =
      typeof step.variables.backtracks === 'number' ? step.variables.backtracks : 0;
    const conflict = typeof step.variables.conflict === 'string' ? step.variables.conflict : '';

    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center gap-2 font-mono">
          <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
            Placed: {placed}/{N}
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            Tries: {tries}
          </span>
          <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
            Backtracks: {backtracks}
          </span>
        </div>
        {conflict && (
          <span className="rounded bg-rose-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
            Conflict: {conflict}
          </span>
        )}
      </div>
    );
  }

  if (algorithmId === 'sudoku-solver') {
    const filled = typeof step.variables.filled === 'number' ? step.variables.filled : 0;
    const tries = typeof step.variables.tries === 'number' ? step.variables.tries : 0;
    const backtracks =
      typeof step.variables.backtracks === 'number' ? step.variables.backtracks : 0;

    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
            Filled: {filled}/81
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            Tries: {tries}
          </span>
          <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
            Backtracks: {backtracks}
          </span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          O(9^B) time · O(1) space
        </span>
      </div>
    );
  }

  if (algorithmId === 'maze-solver') {
    const moves = typeof step.variables.moves === 'number' ? step.variables.moves : 0;
    const backtracks =
      typeof step.variables.backtracks === 'number' ? step.variables.backtracks : 0;
    const pathLen =
      typeof step.variables.pathLength === 'number' ? step.variables.pathLength : 0;
    const ratR = typeof step.variables.ratRow === 'number' ? step.variables.ratRow : 0;
    const ratC = typeof step.variables.ratCol === 'number' ? step.variables.ratCol : 0;

    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#2563EB]/10 px-2 py-0.5 font-bold text-[#2563EB] dark:text-sky-300">
            Rat: ({ratR}, {ratC})
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            Moves: {moves}
          </span>
          <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
            Backtracks: {backtracks}
          </span>
          <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
            Path: {Math.max(0, pathLen - 1)}
          </span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          O(R × C) time · O(R × C) space
        </span>
      </div>
    );
  }

  if (algorithmId === 'tower-of-hanoi') {
    const n = typeof step.variables.n === 'number' ? step.variables.n : 3;
    const move = typeof step.variables.move === 'number' ? step.variables.move : 0;
    const totalMoves =
      typeof step.variables.totalMoves === 'number'
        ? step.variables.totalMoves
        : Math.pow(2, n) - 1;
    const from = typeof step.variables.from === 'string' ? step.variables.from : 'A';
    const to = typeof step.variables.to === 'string' ? step.variables.to : 'C';
    const disk = typeof step.variables.disk === 'number' ? step.variables.disk : 0;
    const rawPegs = typeof step.variables.pegs === 'string' ? step.variables.pegs : '';
    const [a = '', b = '', c = ''] = rawPegs.split('|');

    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#2563EB]/10 px-2 py-0.5 font-bold text-[#2563EB] dark:text-sky-300">
            Move {move}/{totalMoves}
          </span>
          {disk > 0 && (
            <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              Disk {disk}: {from} → {to}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          <span>A:[{a}]</span>
          <span>B:[{b}]</span>
          <span>C:[{c}]</span>
        </div>
      </div>
    );
  }

  return null;
};

