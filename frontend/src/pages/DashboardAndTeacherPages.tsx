import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, CheckCircle2, LogOut, Presentation, Settings, Shield, Trash2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ArrayVisualizer } from '../components/visualizer/ArrayVisualizer';
import { PlaybackControls } from '../components/visualizer/PlaybackControls';
import { IMPLEMENTED_ALGORITHMS, getAlgorithmById } from '../engine';
import { useUser } from '../context/UserContext';
import { SUPPORTED_LOCALES, type LocaleCode } from '../i18n/translations';
import { useTheme } from '../context/ThemeContext';
import { usePlayback } from '../hooks/usePlayback';

export const DashboardPage: React.FC = () => {
  const { user, bookmarks, completedAlgorithms, recentlyViewed, quizAttempts, logout } = useUser();
  const navigate = useNavigate();

  const totalScore = quizAttempts.reduce((a, b) => a + b.score, 0);
  const totalQ = quizAttempts.reduce((a, b) => a + b.total, 0);
  const accuracy = totalQ > 0 ? Math.round((totalScore / totalQ) * 100) : 0;

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">
              {user ? `Welcome, ${user.name}` : 'Personal Learning Dashboard'}
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              All statistics below are calculated from your actual browser learning activity.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/settings"
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#DC2626] dark:border-slate-700 dark:bg-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Real Activity Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500">Completed Algorithms</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#16A34A]">
              {completedAlgorithms.length} / {IMPLEMENTED_ALGORITHMS.length}
            </div>
          </div>
          <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500">Bookmarked Topics</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#2563EB]">
              {bookmarks.length}
            </div>
          </div>
          <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500">Quizzes Taken</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#172B4D] dark:text-white">
              {quizAttempts.length}
            </div>
          </div>
          <div className="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500">Quiz Accuracy</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#F59E0B]">{accuracy}%</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Bookmarked Algorithms
              </h2>
              <Link to="/bookmarks" className="text-xs text-[#2563EB] hover:underline">
                Manage
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {bookmarks.length === 0 ? (
                <p className="text-xs text-slate-500">No bookmarks yet.</p>
              ) : (
                bookmarks.map((id) => {
                  const alg = getAlgorithmById(id);
                  if (!alg) return null;
                  return (
                    <Link
                      key={id}
                      to={`/visualize/${id}`}
                      className="flex items-center justify-between rounded border border-slate-100 px-3 py-2 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <span className="font-semibold">{alg.name}</span>
                      <span className="text-[#2563EB]">Visualize →</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
              Recently Viewed
            </h2>
            <div className="mt-3 space-y-2">
              {recentlyViewed.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Open any algorithm in the workspace to track your history.
                </p>
              ) : (
                recentlyViewed.map((id) => {
                  const alg = getAlgorithmById(id);
                  if (!alg) return null;
                  return (
                    <Link
                      key={id}
                      to={`/visualize/${id}`}
                      className="flex items-center justify-between rounded border border-slate-100 px-3 py-2 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-2 font-medium">
                        {completedAlgorithms.includes(id) && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                        )}
                        {alg.name}
                      </span>
                      <span className="text-slate-400">{alg.difficulty}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TeacherModePage: React.FC = () => {
  const [algoId, setAlgoId] = useState('merge-sort');
  const alg = getAlgorithmById(algoId) ?? IMPLEMENTED_ALGORITHMS[0];
  const exec = useMemo(() => alg.execute(alg.defaultInput), [alg]);
  const playback = usePlayback({ totalSteps: exec.steps.length, baseIntervalMs: 700, enableKeyboard: true });
  const step = exec.steps[playback.currentStep] ?? exec.steps[0];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar compact />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Presentation className="h-5 w-5 text-[#2563EB]" />
          <h1 className="text-base font-bold text-[#172B4D] dark:text-white">
            Teacher Presentation Mode
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={algoId}
            onChange={(e) => setAlgoId(e.target.value)}
            aria-label="Select lesson algorithm"
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            {IMPLEMENTED_ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            Print Lesson Handout
          </button>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center p-6">
        <ArrayVisualizer step={step} />
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 text-base font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          {step.explanation}
        </div>
      </div>

      <PlaybackControls
        large
        currentStep={playback.currentStep}
        totalSteps={exec.steps.length}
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
  );
};

export const BookmarksPage: React.FC = () => {
  const { bookmarks, toggleBookmark } = useUser();
  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">Bookmarked Algorithms</h1>
        <div className="mt-6 space-y-3">
          {bookmarks.length === 0 ? (
            <p className="text-sm text-slate-500">You have no bookmarked algorithms yet.</p>
          ) : (
            bookmarks.map((id) => {
              const alg = getAlgorithmById(id);
              if (!alg) return null;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <h2 className="text-sm font-bold">{alg.name}</h2>
                    <p className="text-xs text-slate-500">{alg.shortDescription}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/visualize/${alg.id}`}
                      className="rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(id)}
                      className="rounded border border-slate-200 p-1.5 text-slate-500 hover:text-[#DC2626] dark:border-slate-700"
                      title="Remove bookmark"
                    >
                      <Bookmark className="h-4 w-4" fill="currentColor" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { languageMode, setLanguageMode, logout } = useUser();
  const [cleared, setCleared] = useState(false);

  const handleClearLocalData = () => {
    localStorage.removeItem('sutra_user_state_v1');
    logout();
    setCleared(true);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">Settings</h1>
        <div className="mt-6 space-y-4 rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Appearance Theme</div>
              <div className="text-xs text-slate-500">Choose clean light or dark workspace mode.</div>
            </div>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="light">Light Theme</option>
              <option value="dark">Dark Theme</option>
            </select>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold">Language</div>
              <div className="text-xs text-slate-500">Choose from 14 supported languages.</div>
            </div>
            <select
              value={languageMode}
              onChange={(e) => setLanguageMode(e.target.value as LocaleCode)}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeName} ({loc.name})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold text-[#DC2626]">Clear Local Activity Data</div>
              <div className="text-xs text-slate-500">
                Removes locally stored bookmarks, notes, and quiz attempts.
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearLocalData}
              className="inline-flex items-center gap-1 rounded border border-[#DC2626] px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{cleared ? 'Cleared' : 'Clear Data'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { loginDemo } = useUser();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('student');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginDemo(email, name, role);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-xl font-bold text-[#1C2127] dark:text-white">Sign In to PseudoVerse</h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Explore all algorithms freely without an account, or sign in locally to organize your
            learning dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Sharma"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'student' | 'teacher' | 'admin')}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="student">Student / Learner</option>
                <option value="teacher">Teacher / Instructor</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded bg-[#172B4D] py-2 text-xs font-semibold text-white hover:bg-[#1e3a66] dark:bg-[#2563EB]"
            >
              Continue to Dashboard
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const AdminPage: React.FC = () => {
  const { user } = useUser();
  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-[#172B4D] dark:text-white">
            <Shield className="h-5 w-5 text-[#2563EB]" />
            <h1 className="text-xl font-bold">Admin Portal</h1>
          </div>
          {user?.role === 'admin' ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              Admin session active. Connect your Python Flask + MongoDB Atlas backend to manage
              published metadata, translations, reports, and audit logs.
            </p>
          ) : (
            <p className="mt-3 text-sm text-rose-600">
              Access Denied: Administrator authorization is required and enforced by the Flask
              backend via MongoDB-backed JWT roles.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
