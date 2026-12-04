import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { PseudoVerseLogo } from './PseudoVerseLogo';

export const Footer: React.FC = () => {
  const { t } = useUser();

  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <PseudoVerseLogo size={28} />
              <span className="text-base font-bold text-slate-900 dark:text-white">
                PseudoVerse
              </span>
            </div>
            <p className="mt-2 text-xs font-medium text-slate-800 dark:text-slate-300">
              {t.heroTitle}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              An interactive Data Structures and Algorithms learning platform built for students,
              educators, and interview candidates.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Learning
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/explore" className="hover:text-indigo-600">
                  {t.exploreBtn}
                </Link>
              </li>
              <li>
                <Link to="/visualize/stacks" className="hover:text-indigo-600">
                  {t.navWorkspace}
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-indigo-600">
                  {t.navCompare}
                </Link>
              </li>
              <li>
                <Link to="/roadmaps" className="hover:text-indigo-600">
                  {t.navRoadmaps}
                </Link>
              </li>
              <li>
                <Link to="/quizzes" className="hover:text-indigo-600">
                  {t.navQuizzes}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/docs" className="hover:text-indigo-600">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/teacher" className="hover:text-indigo-600">
                  Teacher Mode
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-indigo-600">
                  About PseudoVerse
                </Link>
              </li>
              <li>
                <Link to="/feedback" className="hover:text-indigo-600">
                  Send Feedback
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-indigo-600">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {t.footerLegal}
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/terms" className="hover:text-indigo-600">
                  {t.terms}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-indigo-600">
                  {t.privacy}
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-indigo-600">
                  {t.disclaimer}
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:text-indigo-600">
                  {t.cookies}
                </Link>
              </li>
              <li>
                <Link to="/acceptable-use" className="hover:text-indigo-600">
                  {t.acceptableUse}
                </Link>
              </li>
              <li>
                <Link to="/accessibility" className="hover:text-indigo-600">
                  {t.accessibility}
                </Link>
              </li>
              <li>
                <Link to="/licenses" className="hover:text-indigo-600">
                  {t.licenses}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} PseudoVerse. All rights reserved.</p>
          <p>Runs locally in your browser · 14 Languages Supported</p>
        </div>
      </div>
    </footer>
  );
};
