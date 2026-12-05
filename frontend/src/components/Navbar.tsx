import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Bug,
  Code2,
  GitCompare,
  Globe,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { SUPPORTED_LOCALES, type LocaleCode } from '../i18n/translations';
import { PseudoVerseLogo } from './PseudoVerseLogo';

export const Navbar: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, languageMode, setLanguageMode, t } = useUser();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/explore', label: t.navAlgorithms, icon: BookOpen },
    { to: '/visualize/bubble-sort', label: t.navWorkspace, icon: Code2 },
    { to: '/compare', label: t.navCompare, icon: GitCompare },
    { to: '/complexity-lab', label: 'Complexity Lab', icon: Activity },
    { to: '/debugger', label: 'Visual Debugger', icon: Bug },
    { to: '/new-features', label: 'New Features', icon: Sparkles },
    { to: '/roadmaps', label: t.navRoadmaps, icon: GraduationCap },
    { to: '/quizzes', label: t.navQuizzes, icon: HelpCircle },
  ];

  const isActive = (path: string) => {
    if (path.startsWith('/visualize')) return location.pathname.startsWith('/visualize');
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div
        className={`mx-auto flex items-center justify-between px-4 ${
          compact ? 'h-12 max-w-full' : 'h-14 max-w-7xl sm:px-6'
        }`}
      >
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <PseudoVerseLogo size={28} />
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                PseudoVerse
              </span>
              <span className="hidden text-[10px] font-medium text-slate-500 sm:inline dark:text-slate-400">
                DSA Visualizer
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-slate-200 px-1.5 py-1 dark:border-slate-700">
            <Globe className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={languageMode}
              onChange={(e) => setLanguageMode(e.target.value as LocaleCode)}
              aria-label="Select website language"
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none dark:bg-slate-900 dark:text-slate-200"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.nativeName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <Link
            to={user ? '/dashboard' : '/login'}
            className="hidden items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 sm:inline-flex dark:bg-indigo-600 dark:hover:bg-indigo-700"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            {user ? user.name : t.signIn}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              to={user ? '/dashboard' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white dark:bg-indigo-600"
            >
              <LayoutDashboard className="h-4 w-4" />
              {user ? user.name : t.signIn}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
