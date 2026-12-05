import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  FileCheck,
  FileText,
  Film,
  Flag,
  Folder,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Share2,
  GitCompare,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ArrayVisualizer } from '../components/visualizer/ArrayVisualizer';
import { AlgorithmSpecBanner } from '../components/visualizer/AlgorithmSpecBanner';
import { NQueensVisualizer } from '../components/visualizer/backtracking/NQueensVisualizer';
import { SudokuVisualizer } from '../components/visualizer/backtracking/SudokuVisualizer';
import { RatInMazeVisualizer } from '../components/visualizer/backtracking/RatInMazeVisualizer';
import { TowerOfHanoiVisualizer } from '../components/visualizer/backtracking/TowerOfHanoiVisualizer';
import { PlaybackControls } from '../components/visualizer/PlaybackControls';
import { CodeInspector } from '../components/visualizer/CodeInspector';
import { LinearVsBinaryLab } from '../components/compare/LinearVsBinaryLab';
import { PadmavyuhamMazeLab } from '../components/compare/PadmavyuhamMazeLab';
import { TwoSumCompareLab } from '../components/compare/TwoSumCompareLab';
import { ContainsDuplicateLab } from '../components/compare/ContainsDuplicateLab';
import { RecursionVsMemoLab } from '../components/compare/RecursionVsMemoLab';
import { TreeTraversalsLab } from '../components/compare/TreeTraversalsLab';
import { getRelatedCompareLabs } from '../components/compare/compareLabs';
import {
  ALGORITHM_CATEGORIES,
  IMPLEMENTED_ALGORITHMS,
  generateDataset,
  getAlgorithmById,
  parseCommaSeparatedNumbers,
} from '../engine';
import type { DatasetPresetType } from '../engine';
import { usePlayback } from '../hooks/usePlayback';
import { useUser } from '../context/UserContext';
import { useSeo } from '../hooks/useSeo';
import { exportAlgorithmAsGif, exportAlgorithmAsVideo } from '../utils/exportMedia';
import { exportAlgorithmAsPdf } from '../utils/exportPdf';
import {
  getInitialSoundEnabled,
  playStepSound,
  saveSoundEnabled,
} from '../utils/soundEngine';

export const WorkspacePage: React.FC = () => {
  const { algorithmId } = useParams<{ algorithmId: string }>();
  const navigate = useNavigate();
  const { user, bookmarks, completedAlgorithms, toggleBookmark, recordView, markCompleted, loginDemo } =
    useUser();

  const algorithm = getAlgorithmById(algorithmId) ?? IMPLEMENTED_ALGORITHMS[0];
  useSeo(
    `${algorithm.name} Visualizer | PseudoVerse`,
    `${algorithm.shortDescription} Interactive 2D & 3D step-by-step visualization.`
  );

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [workspaceTab, setWorkspaceTab] = useState<'visualizer' | 'compare'>('visualizer');
  const relatedLabs = useMemo(() => getRelatedCompareLabs(algorithm.id), [algorithm.id]);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    [algorithm.category]: true,
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const [rawArrayInput, setRawArrayInput] = useState(algorithm.defaultInput.array.join(', '));
  const [rawTargetInput, setRawTargetInput] = useState(
    algorithm.defaultInput.target !== undefined ? String(algorithm.defaultInput.target) : '42'
  );
  const [rawTextInput, setRawTextInput] = useState(algorithm.defaultInput.text ?? '');
  const [rawPatternInput, setRawPatternInput] = useState(algorithm.defaultInput.pattern ?? '');
  const [datasetSize, setDatasetSize] = useState(8);
  const [activeInput, setActiveInput] = useState(algorithm.defaultInput);
  const [inputError, setInputError] = useState<string | null>(null);
  const [inputSuggestion, setInputSuggestion] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [exportingType, setExportingType] = useState<'gif' | 'video' | null>(null);
  const [authGateFor, setAuthGateFor] = useState<'gif' | 'video' | null>(null);
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Visualization Bug');
  const [reportDetails, setReportDetails] = useState('');
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  // Sync URL algorithm change
  useEffect(() => {
    setWorkspaceTab('visualizer');
    recordView(algorithm.id);

    // Check URL query params for shared configuration
    const params = new URLSearchParams(window.location.search);
    const sharedArr = params.get('arr');
    const sharedTarget = params.get('target');

    if (sharedArr) {
      const parsed = parseCommaSeparatedNumbers(sharedArr);
      if (parsed.numbers.length > 0 && !parsed.error) {
        const targetVal = sharedTarget !== null ? Number(sharedTarget) : algorithm.defaultInput.target;
        const candidate = { array: parsed.numbers, target: targetVal };
        const validation = algorithm.validateInput?.(candidate) ?? { valid: true };
        if (validation.valid) {
          setRawArrayInput(parsed.numbers.join(', '));
          if (targetVal !== undefined) setRawTargetInput(String(targetVal));
          setActiveInput(candidate);
          setInputError(null);
          setInputSuggestion(null);
          return;
        }
      }
    }

    setRawArrayInput(algorithm.defaultInput.array.join(', '));
    setRawTargetInput(
      algorithm.defaultInput.target !== undefined ? String(algorithm.defaultInput.target) : '42'
    );
    setRawTextInput(algorithm.defaultInput.text ?? '');
    setRawPatternInput(algorithm.defaultInput.pattern ?? '');
    setActiveInput(algorithm.defaultInput);
    setInputError(null);
    setInputSuggestion(null);
  }, [algorithm.id]);

  const execution = useMemo(() => {
    return algorithm.execute(activeInput);
  }, [algorithm, activeInput]);

  const playback = usePlayback({
    totalSteps: execution.steps.length,
    baseIntervalMs: 1200,
    enableKeyboard: true,
    onComplete: () => markCompleted(algorithm.id),
  });

  const activeStep = execution.steps[playback.currentStep] ?? execution.steps[0];
  const isBookmarked = bookmarks.includes(algorithm.id);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => getInitialSoundEnabled());

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundEnabled(next);
      return next;
    });
  };

  useEffect(() => {
    if (playback.currentStep > 0) {
      playStepSound(activeStep, soundEnabled);
    }
  }, [playback.currentStep, activeStep, soundEnabled]);

  const applyCustomInput = (arrOverride?: number[], targetOverride?: number) => {
    let numbers: number[] = [];
    if (!algorithm.requiresText) {
      const parsed = arrOverride
        ? { numbers: arrOverride, error: undefined }
        : parseCommaSeparatedNumbers(rawArrayInput);

      if (parsed.error) {
        setInputError(parsed.error);
        setInputSuggestion(null);
        return;
      }
      numbers = parsed.numbers;
    }

    const targetNum = algorithm.requiresTarget
      ? targetOverride ?? Number(rawTargetInput.trim())
      : undefined;

    const candidate = {
      array: numbers,
      target: targetNum,
      text: algorithm.requiresText ? rawTextInput : undefined,
      pattern: algorithm.requiresPattern ? rawPatternInput : undefined,
    };
    const validation = algorithm.validateInput?.(candidate) ?? { valid: true };

    if (!validation.valid) {
      setInputError(validation.error ?? 'Invalid input.');
      setInputSuggestion(validation.suggestion ?? null);
      return;
    }

    setInputError(null);
    setInputSuggestion(null);
    setActiveInput(candidate);
  };

  const handleGeneratePreset = (preset: DatasetPresetType) => {
    let generated = generateDataset(preset, datasetSize);
    if (algorithm.requiresSorted) {
      generated = [...generated].sort((a, b) => a - b);
    }
    const targetVal = algorithm.requiresTarget
      ? generated[Math.floor(generated.length / 2)]
      : undefined;

    setRawArrayInput(generated.join(', '));
    if (targetVal !== undefined) setRawTargetInput(String(targetVal));
    applyCustomInput(generated, targetVal);
  };

  const handleSortCurrentInput = () => {
    const parsed = parseCommaSeparatedNumbers(rawArrayInput);
    if (parsed.error || parsed.numbers.length === 0) return;
    const sorted = [...parsed.numbers].sort((a, b) => a - b);
    setRawArrayInput(sorted.join(', '));
    applyCustomInput(sorted);
  };

  const handleResetDefault = () => {
    setRawArrayInput(algorithm.defaultInput.array.join(', '));
    if (algorithm.defaultInput.target !== undefined) {
      setRawTargetInput(String(algorithm.defaultInput.target));
    }
    setInputError(null);
    setInputSuggestion(null);
    setActiveInput(algorithm.defaultInput);
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algolab-${algorithm.id}-step-${playback.currentStep + 1}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    exportAlgorithmAsPdf(algorithm.id, algorithm.name, execution.steps, {
      description: algorithm.shortDescription,
      complexity: algorithm.complexity,
      code: algorithm.code,
    });
  };

  const runMediaExport = async (kind: 'gif' | 'video') => {
    if (!user) {
      setAuthGateFor(kind);
      return;
    }
    setExportingType(kind);
    try {
      if (kind === 'gif') {
        await exportAlgorithmAsGif(algorithm.id, algorithm.name, execution.steps);
      } else {
        await exportAlgorithmAsVideo(algorithm.id, algorithm.name, execution.steps);
      }
    } catch (err) {
      setInputError(err instanceof Error ? err.message : 'Export failed in this browser.');
    } finally {
      setExportingType(null);
    }
  };

  const handleSignupAndExport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupEmail.trim()) return;
    const pending = authGateFor;
    loginDemo(signupEmail, signupName || signupEmail.split('@')[0], 'student');
    setAuthGateFor(null);
    if (pending) {
      setExportingType(pending);
      const runner =
        pending === 'gif'
          ? exportAlgorithmAsGif(algorithm.id, algorithm.name, execution.steps)
          : exportAlgorithmAsVideo(algorithm.id, algorithm.name, execution.steps);
      runner.finally(() => setExportingType(null));
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    const apiBase =
      import.meta.env.VITE_API_BASE_URL ??
      (window.location.port === '5173' ? 'http://localhost:5000' : '');
    try {
      await fetch(`${apiBase}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          algorithm_id: algorithm.id,
          algorithm_name: algorithm.name,
          reason: reportReason,
          details: reportDetails.trim(),
          step_index: playback.currentStep,
        }),
      });
    } catch {
      // Backend may be offline in local browser-only mode; store locally as fallback
      const existing = JSON.parse(localStorage.getItem('algolab_local_reports') || '[]');
      existing.unshift({
        algorithm_id: algorithm.id,
        reason: reportReason,
        details: reportDetails.trim(),
        step_index: playback.currentStep,
        created_at: new Date().toISOString(),
      });
      localStorage.setItem('algolab_local_reports', JSON.stringify(existing.slice(0, 50)));
    }
    setReportDetails('');
    setReportStatus('Report submitted. Thank you for helping improve AlgoLab!');
    setTimeout(() => {
      setReportStatus(null);
      setReportOpen(false);
    }, 1600);
  };

  const handleShareLink = async () => {
    const params = new URLSearchParams();
    params.set('arr', activeInput.array.join(','));
    if (algorithm.requiresTarget && activeInput.target !== undefined) {
      params.set('target', String(activeInput.target));
    }
    const shareUrl = `${window.location.origin}/visualize/${algorithm.id}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement && workspaceRef.current) {
      try {
        await workspaceRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        setIsFullscreen(!isFullscreen);
      }
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    } else {
      setIsFullscreen(!isFullscreen);
    }
  };

  const filteredAlgos = IMPLEMENTED_ALGORITHMS.filter((a) =>
    a.name.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  return (
    <div
      ref={workspaceRef}
      className="flex h-screen flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100"
    >
      <Navbar compact />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel: Collapsible Folder-Tree Algorithm Sidebar */}
        {sidebarOpen && (
          <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-slate-50/70 lg:flex dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Curriculum
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded p-1 text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>

            <div className="p-2.5">
              <div className="relative">
                <Search className="absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  placeholder="Search topics..."
                  className="w-full rounded-md border border-slate-200 bg-white py-1.5 pr-2 pl-8 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2 pb-4">
              {ALGORITHM_CATEGORIES.filter((cat) =>
                filteredAlgos.some((a) => a.category === cat.id)
              ).map((cat) => {
                const catAlgos = filteredAlgos.filter((a) => a.category === cat.id);
                const allCatAlgos = IMPLEMENTED_ALGORITHMS.filter((a) => a.category === cat.id);
                const doneCount = allCatAlgos.filter((a) =>
                  completedAlgorithms.includes(a.id)
                ).length;
                const isExpanded =
                  sidebarSearch.trim().length > 0 ||
                  Boolean(expandedCategories[cat.id]) ||
                  cat.id === algorithm.category;

                return (
                  <div key={cat.id} className="mb-1">
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-[13px] font-medium transition-colors ${
                        isExpanded
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                        <Folder
                          className={`h-4 w-4 shrink-0 ${
                            isExpanded
                              ? 'fill-indigo-600 text-indigo-600'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[11px] text-slate-400">
                        {doneCount}/{allCatAlgos.length}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-0.5 ml-3.5 border-l border-slate-200 pl-2.5 dark:border-slate-700">
                        {catAlgos.map((alg) => {
                          const selected = alg.id === algorithm.id;
                          const isDone = completedAlgorithms.includes(alg.id);
                          return (
                            <button
                              key={alg.id}
                              type="button"
                              onClick={() => navigate(`/visualize/${alg.id}`)}
                              className={`relative my-0.5 flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                                selected
                                  ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              {isDone ? (
                                <FileCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              ) : (
                                <FileText
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    selected ? 'text-indigo-600' : 'text-slate-400'
                                  }`}
                                />
                              )}
                              <span className="truncate">{alg.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Central Panel: Header, Custom Input, Canvas */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {/* Workspace Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2.5">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="hidden rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 lg:inline-flex dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  title="Expand sidebar"
                  aria-label="Expand sidebar"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-[#172B4D] dark:text-white">
                    {algorithm.name}
                  </h1>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {algorithm.difficulty}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* 2D / 3D View Toggle (Default: 2D) */}
              <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`rounded px-2 py-0.5 transition-colors ${
                    viewMode === '2d'
                      ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  }`}
                >
                  2D
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`rounded px-2 py-0.5 transition-colors ${
                    viewMode === '3d'
                      ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  }`}
                >
                  3D
                </button>
              </div>

              {relatedLabs.length > 0 && (
                relatedLabs[0].mode === 'side-by-side' ? (
                  <Link
                    to={`/compare?left=${algorithm.id}&mid=merge-sort&right=quick-sort&count=3`}
                    className="inline-flex items-center gap-1 rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                    title="Compare 2 or 3 sorting algorithms side-by-side"
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    <span>Compare 2/3 Sorts</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setWorkspaceTab((t) => (t === 'visualizer' ? 'compare' : 'visualizer'))
                    }
                    className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      workspaceTab === 'compare'
                        ? 'border-sky-500 bg-sky-500 text-slate-950'
                        : 'border-sky-500/40 bg-sky-500/10 text-sky-700 hover:bg-sky-500/20 dark:text-sky-300'
                    }`}
                    title={`Open ${relatedLabs[0].label}`}
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    <span>
                      {workspaceTab === 'compare' ? 'Back to Visualizer' : relatedLabs[0].shortLabel}
                    </span>
                  </button>
                )
              )}

              <Link
                to={`/algorithm/${algorithm.id}`}
                className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Guide</span>
              </Link>

              <button
                type="button"
                onClick={() => toggleBookmark(algorithm.id)}
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
                  isBookmarked
                    ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
                title="Bookmark algorithm"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportSvg}
                className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Export current frame as SVG"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">SVG</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                title="Download all steps and explanations as PDF"
              >
                <FileText className="h-3.5 w-3.5 text-rose-600" />
                <span className="hidden sm:inline">PDF</span>
              </button>

              <button
                type="button"
                onClick={() => runMediaExport('gif')}
                disabled={exportingType !== null}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title={user ? 'Download animated GIF' : 'Sign up to download animated GIF'}
              >
                {!user ? <Lock className="h-3 w-3 text-indigo-600" /> : <ImageIcon className="h-3.5 w-3.5 text-indigo-600" />}
                <span className="hidden sm:inline">
                  {exportingType === 'gif' ? 'Rendering GIF...' : 'GIF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => runMediaExport('video')}
                disabled={exportingType !== null}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title={user ? 'Download WebM Video' : 'Sign up to download WebM Video'}
              >
                {!user ? <Lock className="h-3 w-3 text-indigo-600" /> : <Film className="h-3.5 w-3.5 text-indigo-600" />}
                <span className="hidden sm:inline">
                  {exportingType === 'video' ? 'Recording...' : 'Video'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShareLink}
                className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Copy shareable configuration URL"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{shareCopied ? 'Copied!' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Report an issue with this visualization"
              >
                <Flag className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Report</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex items-center gap-1 rounded border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                title="Toggle fullscreen mode"
                aria-label="Toggle fullscreen"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Custom Input Controls */}
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex flex-wrap items-center gap-2">
              {!algorithm.requiresText ? (
                <div className="flex min-w-[220px] flex-1 items-center gap-2">
                  <label
                    htmlFor="array-input"
                    className="shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Array:
                  </label>
                  <input
                    id="array-input"
                    type="text"
                    value={rawArrayInput}
                    onChange={(e) => setRawArrayInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && applyCustomInput()}
                    placeholder="e.g. 64, 34, 25, 12, 22, 11, 90"
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              ) : (
                <div className="flex min-w-[200px] flex-1 items-center gap-2">
                  <label
                    htmlFor="text-input"
                    className="shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Text:
                  </label>
                  <input
                    id="text-input"
                    type="text"
                    value={rawTextInput}
                    onChange={(e) => setRawTextInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && applyCustomInput()}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}

              {algorithm.requiresPattern && (
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="pattern-input"
                    className="text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Pattern:
                  </label>
                  <input
                    id="pattern-input"
                    type="text"
                    value={rawPatternInput}
                    onChange={(e) => setRawPatternInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && applyCustomInput()}
                    className="w-28 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}

              {algorithm.requiresTarget && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="target-input"
                    className="text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    {algorithm.targetLabel ?? 'Target'}:
                  </label>
                  <input
                    id="target-input"
                    type="text"
                    value={rawTargetInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRawTargetInput(val);
                      if (algorithm.id === 'big-o-notation' || algorithm.id === 'p-vs-np') {
                        const num = Number(val.trim());
                        if (Number.isFinite(num) && num >= 1) {
                          applyCustomInput(activeInput.array, num);
                        }
                      }
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && applyCustomInput()}
                    className="w-20 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:border-[#D95D42] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  {(algorithm.id === 'big-o-notation' || algorithm.id === 'p-vs-np') && (
                    <input
                      type="range"
                      min={algorithm.id === 'p-vs-np' ? 4 : 1}
                      max={16}
                      value={Number(rawTargetInput) || 4}
                      onChange={(e) => {
                        setRawTargetInput(e.target.value);
                        applyCustomInput(activeInput.array, Number(e.target.value));
                      }}
                      aria-label="Adjust input size N"
                      className="w-28 cursor-pointer accent-[#D95D42]"
                    />
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => applyCustomInput()}
                className="rounded bg-[#172B4D] px-3 py-1 text-xs font-semibold text-white hover:bg-[#1e3a66] dark:bg-[#2563EB] dark:hover:bg-blue-700"
              >
                Apply
              </button>

              <div className="flex flex-wrap items-center gap-1">
                <select
                  value={datasetSize}
                  onChange={(e) => setDatasetSize(Number(e.target.value))}
                  aria-label="Dataset size"
                  className="rounded border border-slate-200 bg-white px-1.5 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  {[6, 8, 12, 16, 24].map((sz) => (
                    <option key={sz} value={sz}>
                      n={sz}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleGeneratePreset('random')}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  Random
                </button>
                <button
                  type="button"
                  onClick={() => handleGeneratePreset('sorted')}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  Sorted
                </button>
                <button
                  type="button"
                  onClick={() => handleGeneratePreset('reverse')}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  Reverse
                </button>
                <button
                  type="button"
                  onClick={() => handleGeneratePreset('duplicates')}
                  className="hidden rounded border border-slate-200 bg-white px-2 py-1 text-xs hover:bg-slate-100 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  Duplicates
                </button>
                {!algorithm.requiresSorted && (
                  <button
                    type="button"
                    onClick={() => handleGeneratePreset('negatives')}
                    className="hidden rounded border border-slate-200 bg-white px-2 py-1 text-xs hover:bg-slate-100 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    Negatives
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                  title="Reset to default dataset"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {inputError && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded border border-[#DC2626]/40 bg-red-50 px-3 py-1.5 text-xs text-[#DC2626] dark:bg-red-950/30 dark:text-red-400">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    {inputError} {inputSuggestion && <span className="opacity-90">{inputSuggestion}</span>}
                  </span>
                </div>
                {algorithm.requiresSorted && (
                  <button
                    type="button"
                    onClick={handleSortCurrentInput}
                    className="rounded bg-[#DC2626] px-2.5 py-0.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Sort Input
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Interactive Visualization Canvas + Right Inspector */}
          {workspaceTab === 'compare' && relatedLabs.length > 0 ? (
            <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 dark:bg-slate-950">
              <div className="mx-auto max-w-6xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    Interactive Comparison Lab for <strong className="text-slate-900 dark:text-white">{algorithm.name}</strong>
                  </div>
                  <Link
                    to={`/compare?mode=${relatedLabs[0].mode}`}
                    className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-sky-400"
                  >
                    Open in Full Compare Laboratory →
                  </Link>
                </div>
                {relatedLabs[0].mode === 'linear-vs-binary' && <LinearVsBinaryLab />}
                {relatedLabs[0].mode === 'padmavyuham' && <PadmavyuhamMazeLab />}
                {relatedLabs[0].mode === 'two-sum' && <TwoSumCompareLab />}
                {relatedLabs[0].mode === 'contains-duplicate' && <ContainsDuplicateLab />}
                {relatedLabs[0].mode === 'recursion-vs-memo' && <RecursionVsMemoLab />}
                {relatedLabs[0].mode === 'tree-traversals' && <TreeTraversalsLab />}
              </div>
            </div>
          ) : (
            <>
              <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
                <div className="flex flex-col justify-center overflow-y-auto bg-white p-4 sm:p-6 lg:col-span-7 xl:col-span-8 dark:bg-slate-900">
                  {algorithm.id === 'n-queens' ? (
                    <NQueensVisualizer step={activeStep} svgRef={svgRef} />
                  ) : algorithm.id === 'sudoku-solver' ? (
                    <SudokuVisualizer step={activeStep} svgRef={svgRef} />
                  ) : algorithm.id === 'maze-solver' ? (
                    <RatInMazeVisualizer step={activeStep} svgRef={svgRef} />
                  ) : algorithm.id === 'tower-of-hanoi' ? (
                    <TowerOfHanoiVisualizer step={activeStep} svgRef={svgRef} />
                  ) : (
                    <>
                      <AlgorithmSpecBanner
                        algorithmId={algorithm.id}
                        step={activeStep}
                        input={activeInput}
                      />
                      <ArrayVisualizer step={activeStep} viewMode={viewMode} svgRef={svgRef} />
                    </>
                  )}
                </div>

                <aside className="overflow-y-auto border-t border-slate-200 bg-white lg:col-span-5 lg:border-t-0 lg:border-l xl:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                  <CodeInspector
                    algorithm={algorithm}
                    step={activeStep}
                    steps={execution.steps}
                    onSelectStep={playback.seekTo}
                  />
                </aside>
              </div>

              {/* Bottom Control Panel */}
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
                soundEnabled={soundEnabled}
                onToggleSound={toggleSound}
              />
            </>
          )}
        </main>
      </div>

      {/* Report Issue Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Report Issue — {algorithm.name}
              </h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Reporting at Step {playback.currentStep + 1} / {execution.steps.length}
            </p>
            {reportStatus ? (
              <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
                {reportStatus}
              </div>
            ) : (
              <form onSubmit={handleSubmitReport} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Issue Category
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Visualization Bug">Visualization Bug</option>
                    <option value="Incorrect Explanation">Incorrect Explanation</option>
                    <option value="Code Highlighting Issue">Code Highlighting Issue</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Details
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Describe what went wrong..."
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-md bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Submit Report
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Sign Up Gate Modal for GIF & Video Downloads */}
      {authGateFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Free Sign Up Required
              </h2>
              <button
                type="button"
                onClick={() => setAuthGateFor(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Close
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Create a free AlgoLab account to export animations as{' '}
              <strong>{authGateFor === 'gif' ? 'Animated GIF' : 'WebM Video'}</strong>.
            </p>
            <form onSubmit={handleSignupAndExport} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Sign Up & Download {authGateFor.toUpperCase()}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
