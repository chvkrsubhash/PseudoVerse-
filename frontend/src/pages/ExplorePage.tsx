import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, Play, Search } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ALGORITHM_CATEGORIES, IMPLEMENTED_ALGORITHMS } from '../engine';
import type { AlgorithmCategory, DifficultyLevel } from '../engine/types';
import { useUser } from '../context/UserContext';
import { translateDynamicText } from '../i18n/translations';
import { useSeo } from '../hooks/useSeo';

export const ExplorePage: React.FC = () => {
  const { bookmarks, toggleBookmark, languageMode, t } = useUser();
  useSeo(
    'Explore Algorithms & Data Structures | PseudoVerse',
    'Browse 70+ interactive 2D and 3D algorithm visualizations across Sorting, Searching, Trees, Graphs, Dynamic Programming, and more.'
  );
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AlgorithmCategory | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [showPlanned, setShowPlanned] = useState(false);

  const filteredReady = IMPLEMENTED_ALGORITHMS.filter((alg) => {
    const matchesQuery =
      alg.name.toLowerCase().includes(query.toLowerCase()) ||
      alg.shortDescription.toLowerCase().includes(query.toLowerCase());
    const matchesCat = selectedCategory === 'all' || alg.category === selectedCategory;
    const matchesDiff = selectedDifficulty === 'all' || alg.difficulty === selectedDifficulty;
    return matchesQuery && matchesCat && matchesDiff;
  });

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">
              {t.exploreBtn}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Browse {IMPLEMENTED_ALGORITHMS.length} interactive algorithms ready for visualization
              and step-by-step learning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search algorithms..."
                className="w-56 rounded border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as AlgorithmCategory | 'all')}
              aria-label="Filter by category"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Categories</option>
              {ALGORITHM_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as DifficultyLevel | 'all')}
              aria-label="Filter by difficulty"
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Implemented & Functional Algorithms */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredReady.map((alg) => {
            const isBookmarked = bookmarks.includes(alg.id);
            return (
              <div
                key={alg.id}
                className="flex flex-col justify-between rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-[#16A34A] dark:bg-green-950/50">
                        Ready
                      </span>
                      <span className="text-[11px] font-medium capitalize text-slate-500 dark:text-slate-400">
                        {alg.category} · {alg.difficulty}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(alg.id)}
                      aria-label={`Bookmark ${alg.name}`}
                      className={`rounded p-1 ${
                        isBookmarked
                          ? 'text-[#2563EB]'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-[#172B4D] dark:text-white">
                    {alg.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {translateDynamicText(alg.shortDescription, languageMode, alg.shortDescriptionTe)}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Avg: {alg.complexity.average}</span>
                    <span>Worst: {alg.complexity.worst}</span>
                    <span>Space: {alg.complexity.space}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/visualize/${alg.id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Visualize</span>
                    </Link>
                    <Link
                      to={`/algorithm/${alg.id}`}
                      className="flex items-center justify-center gap-1.5 rounded border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Learn</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredReady.length === 0 && (
          <div className="mt-8 rounded-md border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
            No ready algorithms match your current filters.
          </div>
        )}

        {/* Upcoming Curriculum Roadmap */}
        <div className="mt-10 border-t border-slate-200 pt-8 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
                Curriculum Roadmap (Upcoming Phases)
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Algorithms are added progressively once their deterministic visualizations and
                explanations are verified.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPlanned(!showPlanned)}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {showPlanned ? 'Hide Planned Topics' : 'Show Planned Topics'}
            </button>
          </div>

          {showPlanned && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ALGORITHM_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <h3 className="text-sm font-semibold text-[#172B4D] dark:text-white">
                    {cat.name}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5">
                    {cat.plannedAlgorithms.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400"
                      >
                        <span>{item.name}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800">
                          Planned
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
