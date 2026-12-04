import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  GitCompare,
  GraduationCap,
  Layers,
  Play,
  Shuffle,
  Terminal,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ArrayVisualizer } from '../components/visualizer/ArrayVisualizer';
import { PlaybackControls } from '../components/visualizer/PlaybackControls';
import {
  ALGORITHM_CATEGORIES,
  IMPLEMENTED_ALGORITHMS,
  generateDataset,
  getAlgorithmById,
} from '../engine';
import { usePlayback } from '../hooks/usePlayback';
import { useUser } from '../context/UserContext';
import { translateDynamicText } from '../i18n/translations';
import { useSeo } from '../hooks/useSeo';

export const HomePage: React.FC = () => {
  const { t, languageMode } = useUser();
  useSeo(
    'PseudoVerse — Visualize Logic. Master Algorithms.',
    'Interactive 2D & 3D Data Structures and Algorithms visualizer with step-by-step code highlighting, complexity derivations, and 14 languages.'
  );
  const [demoAlgoId, setDemoAlgoId] = useState<'bubble-sort' | 'quick-sort' | 'binary-search'>(
    'bubble-sort'
  );
  const [demoArray, setDemoArray] = useState<number[]>([42, 17, 68, 25, 9, 54, 31]);

  const demoAlgo = getAlgorithmById(demoAlgoId) ?? IMPLEMENTED_ALGORITHMS[0];

  const execution = useMemo(() => {
    const arr =
      demoAlgoId === 'binary-search' ? [...demoArray].sort((a, b) => a - b) : [...demoArray];
    const target = arr[Math.floor(arr.length / 2)];
    return demoAlgo.execute({ array: arr, target });
  }, [demoAlgo, demoAlgoId, demoArray]);

  const playback = usePlayback({
    totalSteps: execution.steps.length,
    baseIntervalMs: 1200,
  });

  const activeStep = execution.steps[playback.currentStep] ?? execution.steps[0];
  const featured = IMPLEMENTED_ALGORITHMS.filter((a) => a.featured);
  const recent = IMPLEMENTED_ALGORITHMS.filter((a) => a.recentlyAdded);

  const handleShuffleDemo = () => {
    playback.pause();
    setDemoArray(generateDataset('random', 7));
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      {/* Hero + Interactive Live Demonstration */}
      <section className="sutra-grid-bg border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-5">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <span>{t.heroBadge}</span>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {t.heroTitle}
            </h1>

            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {t.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <span>{t.exploreBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/visualize/stacks"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Play className="h-4 w-4 text-indigo-600" />
                <span>{t.startLearningBtn}</span>
              </Link>
            </div>
          </div>

          {/* Live Interactive Demo */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Live Demo
                  </span>
                  <select
                    value={demoAlgoId}
                    onChange={(e) => {
                      playback.pause();
                      setDemoAlgoId(e.target.value as 'bubble-sort' | 'quick-sort' | 'binary-search');
                    }}
                    aria-label="Select demo algorithm"
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="bubble-sort">Bubble Sort</option>
                    <option value="quick-sort">Quick Sort</option>
                    <option value="binary-search">Binary Search</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShuffleDemo}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Shuffle className="h-3 w-3" />
                    <span>New Data</span>
                  </button>
                  <Link
                    to={`/visualize/${demoAlgo.id}`}
                    className="text-xs font-medium text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Open Full Workspace →
                  </Link>
                </div>
              </div>

              <div className="p-4">
                <ArrayVisualizer step={activeStep} compact />
                <p className="mt-2 rounded bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                  {translateDynamicText(activeStep.explanation, languageMode, activeStep.explanationTe)}
                </p>
              </div>

              <PlaybackControls
                currentStep={playback.currentStep}
                totalSteps={execution.steps.length}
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
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Algorithms */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#172B4D] dark:text-white">
              Featured Algorithms
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Interactive visualizations with full code highlighting and step-by-step explanations.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
          >
            View All →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((alg) => (
            <div
              key={alg.id}
              className="flex flex-col justify-between rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {alg.category}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {alg.difficulty}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#172B4D] dark:text-white">
                  {alg.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {alg.shortDescription}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Avg: <strong className="text-slate-800 dark:text-slate-200">{alg.complexity.average}</strong>
                </span>
                <div className="flex items-center gap-3 text-xs font-medium">
                  <Link
                    to={`/algorithm/${alg.id}`}
                    className="text-slate-600 hover:text-[#172B4D] dark:text-slate-400 dark:hover:text-white"
                  >
                    Learn
                  </Link>
                  <Link
                    to={`/visualize/${alg.id}`}
                    className="text-[#2563EB] hover:underline dark:text-blue-400"
                  >
                    Visualize →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Algorithm Category Directory */}
      <section className="border-y border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-xl font-bold text-[#172B4D] dark:text-white">
            Algorithm Category Directory
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Progressive curriculum across 10 core Computer Science domains. Only verified,
            functional algorithms are marked Ready.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ALGORITHM_CATEGORIES.map((cat) => {
              const readyCount = IMPLEMENTED_ALGORITHMS.filter((a) => a.category === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="rounded-md border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#172B4D] dark:text-white">
                      {cat.name}
                    </h3>
                    {readyCount > 0 ? (
                      <span className="rounded bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-[#16A34A] dark:bg-green-950/50">
                        {readyCount} Ready
                      </span>
                    ) : (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        Roadmap
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {cat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Features + Roadmaps + Interview Prep + Recently Added */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Platform Features */}
          <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[#172B4D] dark:text-white">
              <Cpu className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-base font-bold">Platform Features</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <Code2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>Synchronized line-by-line highlighting in 7 languages + Pseudocode.</span>
              </li>
              <li className="flex items-start gap-2">
                <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>Deterministic snapshot engine supporting reversible step navigation.</span>
              </li>
              <li className="flex items-start gap-2">
                <GitCompare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>Side-by-side Algorithm Comparison Lab with exact operation counters.</span>
              </li>
              <li className="flex items-start gap-2">
                <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>Bilingual English and Telugu explanations for accessible learning.</span>
              </li>
            </ul>
          </div>

          {/* Learning Roadmaps & Interview Prep */}
          <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[#172B4D] dark:text-white">
              <GraduationCap className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-base font-bold">Roadmaps & Interview Prep</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Follow structured paths for DSA Beginners, Python, Java, C++, and Technical Interview
              Preparation with original quizzes and complexity drills.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to="/roadmaps"
                className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <span>Structured Learning Roadmaps</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
              </Link>
              <Link
                to="/quizzes"
                className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <span>Interview Practice & Quizzes</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
              </Link>
              <Link
                to="/compare"
                className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
              >
                <span>Algorithm Comparison Laboratory</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#2563EB]" />
              </Link>
            </div>
          </div>

          {/* Recently Added & About AkashaVyom Labs */}
          <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-[#172B4D] dark:text-white">
              <BookOpen className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-base font-bold">Recently Added & Documentation</h2>
            </div>

            <div className="mt-3 space-y-2">
              {recent.map((alg) => (
                <Link
                  key={alg.id}
                  to={`/visualize/${alg.id}`}
                  className="flex items-center justify-between rounded border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  <span className="font-semibold text-[#172B4D] dark:text-white">{alg.name}</span>
                  <span className="font-mono text-[11px] text-[#16A34A]">New</span>
                </Link>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                About PseudoVerse
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                PseudoVerse builds lightweight, accessible educational engineering tools designed to
                run smoothly on low-end devices directly in the browser.
              </p>
              <div className="mt-3 flex items-center gap-4 text-xs font-medium">
                <Link to="/docs" className="text-indigo-600 hover:underline dark:text-indigo-400">
                  Documentation
                </Link>
                <Link to="/feedback" className="text-indigo-600 hover:underline dark:text-indigo-400">
                  Send Feedback
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
