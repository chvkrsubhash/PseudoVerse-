import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Play } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useUser } from '../context/UserContext';

interface RoadmapModule {
  title: string;
  algorithmId?: string;
  note: string;
}

interface Roadmap {
  id: string;
  title: string;
  description: string;
  prerequisites: string;
  modules: RoadmapModule[];
}

const ROADMAPS: Roadmap[] = [
  {
    id: 'recursive-backtracking',
    title: 'Recursive Backtracking (In Order)',
    description: '4 algorithms. Each one builds on the last.',
    prerequisites: 'Recursion and call-stack fundamentals',
    modules: [
      {
        title: '01 · N-Queens',
        algorithmId: 'n-queens',
        note: 'Place queens row by row and back up when one is attacked. O(N!) time · O(N) space',
      },
      {
        title: '02 · Sudoku Solver',
        algorithmId: 'sudoku-solver',
        note: 'Try a digit, move on, and undo it when the grid gets stuck. O(9^B) time · O(1) space',
      },
      {
        title: '03 · Rat in a Maze',
        algorithmId: 'maze-solver',
        note: 'Try every turn and back out of dead ends. O(R × C) time · O(R × C) space',
      },
      {
        title: '04 · Tower of Hanoi',
        algorithmId: 'tower-of-hanoi',
        note: 'Move the tower one disk at a time, never big on small. O(2^n) time · O(n) space',
      },
    ],
  },
  {
    id: 'dsa-beginners',
    title: 'DSA for Beginners',
    description: 'Build strong foundations in sorting and searching before moving to non-linear structures.',
    prerequisites: 'Basic loops, arrays, and conditionals',
    modules: [
      { title: 'Bubble Sort', algorithmId: 'bubble-sort', note: 'Understand adjacent swaps and loop invariants.' },
      { title: 'Selection Sort', algorithmId: 'selection-sort', note: 'Minimize writes by selecting the minimum.' },
      { title: 'Insertion Sort', algorithmId: 'insertion-sort', note: 'Adaptive sorting on nearly sorted data.' },
      { title: 'Linear Search', algorithmId: 'linear-search', note: 'Sequential scanning on unsorted arrays.' },
      { title: 'Binary Search', algorithmId: 'binary-search', note: 'O(log n) search on sorted arrays.' },
    ],
  },
  {
    id: 'technical-interview',
    title: 'Technical Interview Preparation',
    description: 'Master divide-and-conquer sorting, logarithmic searching, and complexity tradeoffs.',
    prerequisites: 'Recursion and Big-O notation',
    modules: [
      { title: 'Binary Search', algorithmId: 'binary-search', note: 'Overflow-safe mid calculation and boundary handling.' },
      { title: 'Merge Sort', algorithmId: 'merge-sort', note: 'Guaranteed O(n log n) stable divide-and-conquer.' },
      { title: 'Quick Sort', algorithmId: 'quick-sort', note: 'Lomuto partitioning and pivot analysis.' },
      { title: 'Insertion Sort', algorithmId: 'insertion-sort', note: 'Why hybrid sorts use it for small subarrays.' },
    ],
  },
  {
    id: 'dsa-python',
    title: 'DSA with Python',
    description: 'Idiomatic Python implementations with live line highlighting and dry-run tables.',
    prerequisites: 'Python lists and functions',
    modules: [
      { title: 'Bubble Sort in Python', algorithmId: 'bubble-sort', note: 'Tuple unpacking swaps and early exit.' },
      { title: 'Merge Sort in Python', algorithmId: 'merge-sort', note: 'Recursive slicing and merging.' },
      { title: 'Quick Sort in Python', algorithmId: 'quick-sort', note: 'In-place partitioning.' },
      { title: 'Binary Search in Python', algorithmId: 'binary-search', note: 'Integer floor division `//`.' },
    ],
  },
  {
    id: 'dsa-java-cpp',
    title: 'DSA with Java & C++',
    description: 'Static-typed implementations focusing on integer overflow prevention and memory.',
    prerequisites: 'Java or C++ syntax',
    modules: [
      { title: 'Selection Sort', algorithmId: 'selection-sort', note: 'Minimizing memory writes.' },
      { title: 'Quick Sort', algorithmId: 'quick-sort', note: 'In-place partitioning with O(log n) stack.' },
      { title: 'Binary Search', algorithmId: 'binary-search', note: 'Using `low + (high - low) / 2`.' },
    ],
  },
];

export const RoadmapsPage: React.FC = () => {
  const { completedAlgorithms } = useUser();

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">
            Learning Roadmaps
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Structured paths with real progress tracking based on the visualizations you complete.
          </p>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {ROADMAPS.map((rm) => {
            const total = rm.modules.length;
            const done = rm.modules.filter(
              (m) => m.algorithmId && completedAlgorithms.includes(m.algorithmId)
            ).length;
            const pct = Math.round((done / Math.max(1, total)) * 100);

            return (
              <div
                key={rm.id}
                className="flex flex-col justify-between rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">{rm.title}</h2>
                    <span className="font-mono text-xs font-semibold text-[#2563EB]">{pct}%</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{rm.description}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Prerequisites: <strong>{rm.prerequisites}</strong>
                  </p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full bg-[#16A34A] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {rm.modules.map((mod) => {
                      const isDone = mod.algorithmId
                        ? completedAlgorithms.includes(mod.algorithmId)
                        : false;
                      return (
                        <li
                          key={mod.title}
                          className="flex items-center justify-between gap-2 rounded border border-slate-100 p-2.5 dark:border-slate-800"
                        >
                          <div className="flex items-start gap-2">
                            {isDone ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                            )}
                            <div>
                              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                                {mod.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {mod.note}
                              </div>
                            </div>
                          </div>
                          {mod.algorithmId && (
                            <Link
                              to={`/visualize/${mod.algorithmId}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#172B4D] hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <Play className="h-3 w-3" />
                              <span>Start</span>
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
