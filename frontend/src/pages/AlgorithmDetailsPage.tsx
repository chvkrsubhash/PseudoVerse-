import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, GitCompare, Play } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { getRelatedCompareLabs } from '../components/compare/compareLabs';
import { IMPLEMENTED_ALGORITHMS, getAlgorithmById } from '../engine';
import type { SupportedLanguage } from '../engine/types';
import { useUser } from '../context/UserContext';
import { useSeo } from '../hooks/useSeo';
import { exportAlgorithmAsPdf } from '../utils/exportPdf';

export const AlgorithmDetailsPage: React.FC = () => {
  const { algorithmId } = useParams<{ algorithmId: string }>();
  const { languageMode, setLanguageMode, notes, saveNote } = useUser();
  const algorithm = getAlgorithmById(algorithmId) ?? IMPLEMENTED_ALGORITHMS[0];
  useSeo(
    `${algorithm.name} — Lesson, Code & Derivations | PseudoVerse`,
    `${algorithm.shortDescription} Full explanation, complexity derivations, dry-run table, and 7-language code examples.`
  );
  const [codeLang, setCodeLang] = useState<SupportedLanguage>('python');
  const [noteDraft, setNoteDraft] = useState(notes[algorithm.id] ?? '');
  const [noteSaved, setNoteSaved] = useState(false);

  const dryRunSteps = useMemo(() => {
    const res = algorithm.execute(algorithm.defaultInput);
    return res.steps.slice(0, 14);
  }, [algorithm]);

  const handleExportDryRunCsv = () => {
    const header = ['Step', 'Operation', 'Array State', 'Comparisons', 'Swaps', 'Explanation'];
    const rows = dryRunSteps.map((s) => [
      s.stepIndex + 1,
      s.operation,
      `"[${s.array.join(', ')}]"`,
      s.counters.comparisons,
      s.counters.swaps,
      `"${s.explanation.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sutra-${algorithm.id}-dry-run.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const res = algorithm.execute(algorithm.defaultInput);
    exportAlgorithmAsPdf(algorithm.id, algorithm.name, res.steps, {
      description: algorithm.shortDescription,
      complexity: algorithm.complexity,
      code: algorithm.code,
    });
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleSaveNote = () => {
    saveNote(algorithm.id, noteDraft);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1500);
  };

  const isTe = languageMode === 'te';
  const relatedLabs = useMemo(() => getRelatedCompareLabs(algorithm.id), [algorithm.id]);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#172B4D] dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Algorithms</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguageMode(isTe ? 'en' : 'te')}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              {isTe ? 'Switch to English' : 'తెలుగులో చదవండి (Telugu)'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5 text-rose-600" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            {relatedLabs.length > 0 && (
              <Link
                to={
                  relatedLabs[0].mode === 'side-by-side'
                    ? `/compare?left=${algorithm.id}&mid=merge-sort&right=quick-sort&count=3`
                    : `/compare?mode=${relatedLabs[0].mode}`
                }
                className="inline-flex items-center gap-1.5 rounded border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
              >
                <GitCompare className="h-3.5 w-3.5" />
                <span>
                  {relatedLabs[0].mode === 'side-by-side'
                    ? 'Compare 2/3 Sorts'
                    : relatedLabs[0].shortLabel}
                </span>
              </Link>
            )}
            <Link
              to={`/visualize/${algorithm.id}`}
              className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Open Interactive Visualizer</span>
            </Link>
          </div>
        </div>

        <header className="mt-6 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="capitalize">{algorithm.category}</span>
            <span>·</span>
            <span>{algorithm.difficulty}</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold text-[#172B4D] dark:text-white">
            {algorithm.name}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {isTe ? algorithm.shortDescriptionTe : algorithm.shortDescription}
          </p>
        </header>

        <div className="mt-8 space-y-8">
          {/* Introduction & Definition */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Introduction
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {isTe ? algorithm.learning.introductionTe : algorithm.learning.introduction}
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Formal Definition
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {isTe ? algorithm.learning.definitionTe : algorithm.learning.definition}
              </p>
            </div>
          </section>

          {/* Complexity Table & Mathematical Derivations */}
          <section className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Time & Space Complexity + Derivations
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500">Best Case</div>
                <div className="mt-1 font-mono text-base font-bold text-emerald-600">
                  {algorithm.complexity.best}
                </div>
              </div>
              <div className="rounded border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500">Average Case</div>
                <div className="mt-1 font-mono text-base font-bold text-amber-600">
                  {algorithm.complexity.average}
                </div>
              </div>
              <div className="rounded border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500">Worst Case</div>
                <div className="mt-1 font-mono text-base font-bold text-rose-600">
                  {algorithm.complexity.worst}
                </div>
              </div>
              <div className="rounded border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500">Space Complexity</div>
                <div className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white">
                  {algorithm.complexity.space}
                </div>
              </div>
            </div>

            {/* Step-by-Step Mathematical Derivation */}
            <div className="mt-4 rounded-md border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Mathematical Derivation
              </h3>
              <div className="mt-2 space-y-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                {algorithm.complexity.worst.includes('n²') ? (
                  <>
                    <p>• Inner loop executes (n − 1) + (n − 2) + … + 1 = n(n − 1) / 2 times.</p>
                    <p>• Expanding: (n² − n) / 2 → dropping lower-order terms and constants gives {algorithm.complexity.worst}.</p>
                  </>
                ) : algorithm.complexity.worst.includes('log n') && algorithm.complexity.worst.includes('n') ? (
                  <>
                    <p>• Recurrence: T(n) = 2T(n / 2) + Θ(n) (or log₂ n heap/partition levels × n work per level).</p>
                    <p>• By Master Theorem (Case 2, a = 2, b = 2, f(n) = Θ(n)): T(n) = {algorithm.complexity.worst}.</p>
                  </>
                ) : algorithm.complexity.worst.includes('log') ? (
                  <>
                    <p>• Search space halves each step: n → n/2 → n/4 → … → n / 2^k = 1.</p>
                    <p>• Solving 2^k = n gives k = log₂(n) steps → {algorithm.complexity.worst}.</p>
                  </>
                ) : (
                  <>
                    <p>• Each element / state is processed a bounded number of times: T(n) = {algorithm.complexity.average}.</p>
                    <p>• Auxiliary memory footprint across execution: {algorithm.complexity.space}.</p>
                  </>
                )}
                <p>• Observed on default input: {dryRunSteps.length} step(s) captured deterministically.</p>
              </div>
            </div>
          </section>

          {/* Working Principle */}
          <section className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
              Working Principle (Step-by-Step)
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
              {(isTe
                ? algorithm.learning.workingPrincipleTe
                : algorithm.learning.workingPrinciple
              ).map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          {/* Dry-Run Table */}
          <section className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Dry-Run Table (Default Input)
              </h2>
              <button
                type="button"
                onClick={handleExportDryRunCsv}
                className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Download className="h-3 w-3" />
                <span>Export CSV</span>
              </button>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-3">Step</th>
                    <th className="py-2 pr-3">Operation</th>
                    <th className="py-2 pr-3">Array State</th>
                    <th className="py-2">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dryRunSteps.map((s) => (
                    <tr key={s.stepIndex}>
                      <td className="py-2 pr-3 font-mono">{s.stepIndex + 1}</td>
                      <td className="py-2 pr-3 font-mono uppercase text-[#2563EB]">
                        {s.operation}
                      </td>
                      <td className="py-2 pr-3 font-mono">[{s.array.join(', ')}]</td>
                      <td className="py-2 text-slate-600 dark:text-slate-300">
                        {isTe && s.explanationTe ? s.explanationTe : s.explanation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Source Code Examples */}
          <section className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Programming Examples
              </h2>
              <div className="flex flex-wrap gap-1">
                {(
                  ['pseudocode', 'python', 'javascript', 'typescript', 'java', 'cpp', 'c'] as const
                ).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setCodeLang(lang)}
                    className={`rounded px-2.5 py-1 text-xs font-medium capitalize ${
                      codeLang === lang
                        ? 'bg-[#172B4D] text-white dark:bg-[#2563EB]'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'cpp' ? 'C++' : lang}
                  </button>
                ))}
              </div>
            </div>
            <pre className="mt-3 overflow-x-auto rounded bg-slate-950 p-4 font-mono text-xs text-slate-100">
              {algorithm.code[codeLang]}
            </pre>
          </section>

          {/* Pros, Cons, Applications, Mistakes */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#16A34A]">
                Advantages
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {algorithm.learning.advantages.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
              <h2 className="mt-5 text-sm font-bold uppercase tracking-wider text-[#DC2626]">
                Disadvantages
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {algorithm.learning.disadvantages.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Real-World Applications
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {algorithm.learning.realWorldApplications.map((app, i) => (
                  <li key={i}>{app}</li>
                ))}
              </ul>
              <h2 className="mt-5 text-sm font-bold uppercase tracking-wider text-[#F59E0B]">
                Common Mistakes
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {algorithm.learning.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Interview Questions & Personal Notes */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                Interview Questions
              </h2>
              <div className="mt-3 space-y-4">
                {algorithm.learning.interviewQuestions.map((iq, i) => (
                  <div key={i} className="border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {iq.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {iq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
                  Personal Notes
                </h2>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="rounded bg-[#172B4D] px-2.5 py-1 text-xs font-medium text-white dark:bg-[#2563EB]"
                >
                  {noteSaved ? 'Saved!' : 'Save Note'}
                </button>
              </div>
              <textarea
                rows={5}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write your own study notes, edge cases, or reminders..."
                className="mt-3 w-full rounded border border-slate-200 bg-slate-50 p-2.5 text-xs focus:border-[#2563EB] focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </section>

          {/* Related Algorithms */}
          <section className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
              Related Algorithms
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {algorithm.learning.relatedAlgorithmIds.map((relId) => {
                const rel = getAlgorithmById(relId);
                if (!rel) return null;
                return (
                  <Link
                    key={rel.id}
                    to={`/algorithm/${rel.id}`}
                    className="rounded border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    {rel.name}
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
