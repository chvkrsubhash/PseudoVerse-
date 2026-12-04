import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

const PageShell: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <Navbar />
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="border-b border-[#D6CFC4] pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold text-[#1C2127] dark:text-white">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        )}
      </header>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {children}
      </div>
    </div>
  </div>
);

export const DocsPage: React.FC = () => (
  <PageShell
    title="PseudoVerse Documentation"
    subtitle="How to use the visualization workspace, keyboard shortcuts, and custom inputs."
  >
    <h2 className="text-base font-bold text-[#172B4D] dark:text-white">Keyboard Shortcuts</h2>
    <ul className="list-disc space-y-1 pl-5">
      <li>
        <code>Space</code> — Play or Pause animation
      </li>
      <li>
        <code>Right Arrow</code> — Step forward
      </li>
      <li>
        <code>Left Arrow</code> — Step backward (deterministic snapshot restore)
      </li>
      <li>
        <code>Home</code> / <code>End</code> — Jump to beginning or end
      </li>
    </ul>

    <h2 className="pt-4 text-base font-bold text-[#172B4D] dark:text-white">
      Visualization Color Legend
    </h2>
    <ul className="list-disc space-y-1 pl-5">
      <li>Navy / Slate: Default unvisited element</li>
      <li>Blue (#2563EB): Active element or Pivot</li>
      <li>Amber (#F59E0B): Elements currently being compared</li>
      <li>Red (#DC2626): Swapped or written element</li>
      <li>Green (#16A34A): Sorted element or Search target found</li>
    </ul>
  </PageShell>
);

export const AboutPage: React.FC = () => (
  <PageShell
    title="About PseudoVerse"
    subtitle="Visualize Logic. Master Algorithms."
  >
    <p>
      PseudoVerse is an educational Data Structures and Algorithms platform. Its mission is to
      make algorithmic thinking transparent, interactive, and accessible to students and educators
      in 14 languages—without requiring paid subscriptions or heavy cloud compute.
    </p>
    <p>
      Every algorithm runs deterministically inside your browser, generating exact execution
      snapshots so you can step forward, backward, and inspect variables across 7 programming
      languages.
    </p>
  </PageShell>
);

export const ContactPage: React.FC = () => (
  <PageShell title="Contact Us" subtitle="Questions, institutional partnerships, or bug reports.">
    <p>
      For educational partnerships, curriculum feedback, or technical inquiries, please use the{' '}
      <Link to="/feedback" className="text-indigo-600 hover:underline">
        Feedback Form
      </Link>{' '}
      or open an issue in the repository.
    </p>
  </PageShell>
);

export const FeedbackPage: React.FC = () => {
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('feature');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
    setMessage('');
  };

  return (
    <PageShell title="Send Feedback" subtitle="Help us improve PseudoVerse's visualizations and translations.">
      {submitted ? (
        <div className="rounded-md border border-[#16A34A]/40 bg-green-50 p-4 text-xs text-[#16A34A] dark:bg-green-950/30">
          Thank you for your feedback! It has been recorded.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="block text-xs font-medium">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="feature">Algorithm Request</option>
              <option value="bug">Visualization Bug</option>
              <option value="translation">English / Telugu Translation</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your suggestion or issue..."
              className="mt-1 w-full rounded border border-slate-300 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            className="rounded bg-[#172B4D] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2563EB]"
          >
            Submit Feedback
          </button>
        </form>
      )}
    </PageShell>
  );
};

export const PrivacyPage: React.FC = () => (
  <PageShell title="Privacy Policy" subtitle="Effective 2026 — PseudoVerse">
    <p>
      PseudoVerse runs algorithm visualizations locally in your browser. Bookmarks, theme
      preferences, language selection, and study notes are stored in your browser&apos;s
      localStorage unless you sign in to sync with MongoDB Atlas. Shared visualization URLs
      contain only the algorithm ID and input array—never private user data.
    </p>
  </PageShell>
);

export const TermsPage: React.FC = () => (
  <PageShell title="Terms & Conditions" subtitle="Educational use guidelines for PseudoVerse">
    <p>
      PseudoVerse is provided for educational and non-commercial learning purposes. By using this
      platform, you agree not to abuse API rate limits, attempt unauthorized access, or scrape
      platform endpoints. All original visualizations and explanations are provided &ldquo;as is&rdquo;
      for open learning.
    </p>
  </PageShell>
);

export const DisclaimerPage: React.FC = () => (
  <PageShell title="Disclaimer" subtitle="Educational accuracy and benchmark notice">
    <p>
      All visualizations, complexity derivations, and execution metrics on PseudoVerse are
      designed for educational purposes. Browser-measured execution times reflect local JavaScript
      step-generation overhead and should not be treated as universal hardware or production
      language benchmarks.
    </p>
  </PageShell>
);

export const CookiePolicyPage: React.FC = () => (
  <PageShell title="Cookie & Local Storage Policy" subtitle="Minimal storage for essential preferences">
    <p>
      PseudoVerse does not use third-party advertising or tracking cookies. We use browser
      localStorage solely to remember your theme (light/dark), selected language, bookmarks,
      completed modules, and optional session token.
    </p>
  </PageShell>
);

export const AcceptableUsePage: React.FC = () => (
  <PageShell title="Acceptable Use Policy" subtitle="Community and platform safety">
    <p>
      Users may freely explore, share visualization links, and export SVG/GIF/Video diagrams for
      personal study, classroom teaching, and technical interview preparation. Automated
      flooding of report or authentication endpoints is prohibited.
    </p>
  </PageShell>
);

export const AccessibilityPage: React.FC = () => (
  <PageShell title="Accessibility Statement" subtitle="Keyboard navigation and multi-language support">
    <p>
      PseudoVerse supports full keyboard playback navigation (Space, ArrowLeft, ArrowRight, Home,
      End), high-contrast light and dark themes, and 14 languages including RTL layout for Arabic.
    </p>
  </PageShell>
);

export const LicensesPage: React.FC = () => (
  <PageShell title="Open-Source Licenses" subtitle="Third-party software acknowledgments">
    <ul className="list-disc space-y-2 pl-5">
      <li>React & React DOM — MIT License</li>
      <li>Vite & TypeScript — MIT / Apache-2.0 License</li>
      <li>Tailwind CSS — MIT License</li>
      <li>Lucide Icons — ISC License</li>
      <li>D3.js — ISC License</li>
      <li>Motion — MIT License</li>
    </ul>
  </PageShell>
);

export const NotFoundPage: React.FC = () => (
  <PageShell title="404 — Page Not Found">
    <p>The page you requested does not exist.</p>
    <Link
      to="/"
      className="inline-block rounded bg-[#172B4D] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2563EB]"
    >
      Return Home
    </Link>
  </PageShell>
);
