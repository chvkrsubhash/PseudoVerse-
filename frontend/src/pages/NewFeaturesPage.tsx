import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bug,
  GitCompare,
  Layers,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useSeo } from '../hooks/useSeo';

interface FeatureItem {
  title: string;
  category: string;
  description: string;
  to: string;
  badge: string;
}

const NEW_FEATURES: FeatureItem[] = [
  {
    title: 'Visual Debugger (Live Code Visualizer)',
    category: 'Live Debugging',
    description:
      'Input-driven Python sys.settrace() execution engine in Pyodide with 15 dynamic visualization modes, breakpoints, watch expressions, and automatic AST flowcharts.',
    to: '/debugger',
    badge: 'Sign-In',
  },
  {
    title: 'Complexity Lab (Live Compiler & Analyzer)',
    category: 'Performance',
    description:
      'Monaco IDE, Python AST static analysis, empirical curve fitting across 8 complexity classes, Plotly.js live graphs, and downloadable PDF/HTML/CSV/JSON reports.',
    to: '/complexity-lab',
    badge: 'Sign-In',
  },
  {
    title: 'Linear vs Binary Search Race',
    category: 'Compare Lab',
    description:
      '100-tile interactive grid starting from 0 guesses, comparing sequential scanning against halving the search space.',
    to: '/compare?mode=linear-vs-binary',
    badge: 'Compare',
  },
  {
    title: 'DFS vs BFS in Padmavyuham (Maze)',
    category: 'Compare Lab',
    description:
      'Concentric Padmavyuham labyrinth and random maze generator with tap-to-place start/exit cells comparing DFS vs shortest-path BFS.',
    to: '/compare?mode=padmavyuham',
    badge: 'Compare',
  },
  {
    title: 'Two Sum: Brute Force vs 2-Pointers vs Hash Map',
    category: 'Compare Lab',
    description:
      '3-way live comparison of O(n²), O(n log n) sort + two pointers, and O(n) hash map lookup in Parallel or Sequential mode.',
    to: '/compare?mode=two-sum',
    badge: 'Compare',
  },
  {
    title: 'Contains Duplicate: Brute Force vs Sorting vs Hash Set',
    category: 'Compare Lab',
    description:
      'Compare nested pair checks, sort + neighbour scan, and single-pass hash set duplicate detection.',
    to: '/compare?mode=contains-duplicate',
    badge: 'Compare',
  },
  {
    title: 'Recursion vs Memoization',
    category: 'Compare Lab',
    description:
      'Side-by-side Fibonacci call trees showing how caching turns an exponential O(2ⁿ) tree into a linear O(n) chain.',
    to: '/compare?mode=recursion-vs-memo',
    badge: 'Compare',
  },
  {
    title: 'Tree Traversals: Pre, In, Post & Level Order',
    category: 'Compare Lab',
    description:
      'Four synchronized BST traversals walking beat-by-beat to show why only In-Order produces a sorted sequence.',
    to: '/compare?mode=tree-traversals',
    badge: 'Compare',
  },
  {
    title: '2 or 3 Sorting Algorithms Side-by-Side',
    category: 'Compare Lab',
    description:
      'Compare Bubble, Merge, Quick, Insertion, Selection, and Heap Sort simultaneously on identical arrays.',
    to: '/compare?left=bubble-sort&mid=merge-sort&right=quick-sort&count=3',
    badge: 'Compare',
  },
  {
    title: 'N-Queens, Sudoku Solver, Rat in a Maze & Tower of Hanoi',
    category: 'Backtracking',
    description:
      'Ordered 4-algorithm recursive backtracking track with custom SVG chessboard, 9×9 Sudoku grid, walled maze trail, and 3-peg Tower of Hanoi.',
    to: '/visualize/n-queens',
    badge: 'Visualizer',
  },
  {
    title: 'KMP Search (LPS[] & Duplicate Match Alignment)',
    category: 'Strings',
    description:
      'Aligned Text and Substring rows with live LPS[] chips highlighting every duplicate substring occurrence.',
    to: '/visualize/kmp-search',
    badge: 'Visualizer',
  },
  {
    title: 'Interactive Step Sound Synthesizer',
    category: 'Audio',
    description:
      'Neat Web Audio pitch-mapped tones on every comparison, swap, and completion with a persistent Mute/Unmute toggle.',
    to: '/visualize/bubble-sort',
    badge: 'Audio',
  },
];

export const NewFeaturesPage: React.FC = () => {
  useSeo(
    'New Features | PseudoVerse',
    'Explore the latest PseudoVerse features: Visual Debugger, Complexity Lab, Interactive Compare Labs, Backtracking Visualizers, and Audio Synthesis.'
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] dark:bg-sky-950/60 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>What&apos;s New in PseudoVerse</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#172B4D] dark:text-white">
            New Features &amp; Interactive Labs
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Jump directly into the new Visual Debugger, Complexity Lab, head-to-head Comparison
            Labs, and custom Backtracking visualizers.
          </p>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {NEW_FEATURES.map((feat) => (
            <Link
              key={feat.title}
              to={feat.to}
              className="group flex flex-col justify-between rounded-md border border-slate-200 bg-white p-4 transition-colors hover:border-[#2563EB] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
                    {feat.category === 'Live Debugging' ? (
                      <Bug className="h-3.5 w-3.5 text-[#2563EB]" />
                    ) : feat.category === 'Performance' ? (
                      <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
                    ) : feat.category === 'Audio' ? (
                      <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : feat.category === 'Compare Lab' ? (
                      <GitCompare className="h-3.5 w-3.5 text-[#2563EB]" />
                    ) : (
                      <Layers className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    {feat.category}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#172B4D] dark:bg-slate-800 dark:text-slate-200">
                    {feat.badge}
                  </span>
                </div>

                <h2 className="mt-2 text-sm font-bold text-[#172B4D] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-sky-400">
                  {feat.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {feat.description}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-sky-400">
                <span>Open Feature</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

