import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Code2, Copy, Download } from 'lucide-react';
import type { AlgorithmDefinition, ExecutionStep, SupportedLanguage } from '../../engine/types';
import { useUser } from '../../context/UserContext';
import { translateDynamicText } from '../../i18n/translations';

interface CodeInspectorProps {
  algorithm: AlgorithmDefinition;
  step: ExecutionStep;
  steps?: ExecutionStep[];
  onSelectStep?: (stepIndex: number) => void;
}

const LANGUAGE_LABELS: Record<SupportedLanguage, { label: string; ext: string }> = {
  pseudocode: { label: 'Pseudocode', ext: 'txt' },
  python: { label: 'Python', ext: 'py' },
  javascript: { label: 'JavaScript', ext: 'js' },
  typescript: { label: 'TypeScript', ext: 'ts' },
  java: { label: 'Java', ext: 'java' },
  cpp: { label: 'C++', ext: 'cpp' },
  c: { label: 'C', ext: 'c' },
};

export const CodeInspector: React.FC<CodeInspectorProps> = ({
  algorithm,
  step,
  steps = [],
  onSelectStep,
}) => {
  const { languageMode, t } = useUser();
  const [activeTab, setActiveTab] = useState<'explanation' | 'code'>('explanation');
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('python');
  const [copied, setCopied] = useState(false);

  const codeText = algorithm.code[selectedLang] || algorithm.code.pseudocode;
  const lines = codeText.split('\n');
  const activeLine = step.codeLines[selectedLang] ?? 1;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDownload = () => {
    const ext = LANGUAGE_LABELS[selectedLang].ext;
    const blob = new Blob([codeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${algorithm.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStepText = (s: ExecutionStep) =>
    translateDynamicText(s.explanation, languageMode, s.explanationTe);

  const describeStepDetails = (s: ExecutionStep): string[] => {
    const details: string[] = [];
    if (s.comparedIndices.length > 0) {
      details.push(`Comparing indices: [${s.comparedIndices.join(', ')}]`);
    }
    if (s.modifiedIndices.length > 0) {
      details.push(`Modified indices: [${s.modifiedIndices.join(', ')}]`);
    }
    if (s.activeIndices.length > 0) {
      details.push(`Active indices: [${s.activeIndices.join(', ')}]`);
    }
    if (s.range) {
      details.push(`Active sub-range: [${s.range[0]}..${s.range[1]}]`);
    }
    const vars = Object.entries(s.variables)
      .filter(([, v]) => v !== null && v !== undefined)
      .map(([k, v]) => `${k} = ${v}`);
    if (vars.length > 0) {
      details.push(`State: ${vars.join(', ')}`);
    }
    return details;
  };

  return (
    <div className="flex h-full flex-col bg-slate-50/50 dark:bg-slate-900">
      {/* Tab Switcher: Explanation | Code & Vars */}
      <div className="flex border-b border-slate-200 bg-slate-50 px-2 pt-2 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveTab('explanation')}
          className={`flex items-center gap-1.5 rounded-t-md border-x border-t px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'explanation'
              ? 'border-slate-200 bg-white text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400'
              : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>{t.explanationTab} ({steps.length || 1})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('code')}
          className={`flex items-center gap-1.5 rounded-t-md border-x border-t px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'code'
              ? 'border-slate-200 bg-white text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400'
              : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>{t.codeTab}</span>
        </button>
      </div>

      {activeTab === 'explanation' ? (
        <div className="flex flex-1 flex-col divide-y divide-slate-200 overflow-y-auto bg-white dark:divide-slate-800 dark:bg-slate-900">
          {/* Read the Lesson Banner */}
          <Link
            to={`/learn/${algorithm.category}/${algorithm.id}`}
            className="flex items-center justify-between gap-2 bg-indigo-600 px-3.5 py-2.5 text-white transition-colors hover:bg-indigo-700"
          >
            <div>
              <div className="text-xs font-bold">{t.readLessonTitle}</div>
              <div className="text-[11px] text-indigo-100">
                {t.readLessonSub}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>

          {/* Current Step Detailed Explanation */}
          <div className="bg-indigo-50/50 p-3.5 dark:bg-slate-800/40">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="rounded bg-indigo-600 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                Step {step.stepIndex + 1} · {step.operation}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Line {activeLine} ({LANGUAGE_LABELS[selectedLang].label})
              </span>
            </div>
            <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
              {getStepText(step)}
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
              {describeStepDetails(step).map((d, idx) => (
                <li key={idx}>• {d}</li>
              ))}
            </ul>
          </div>

          {/* Complete Every-Step Walkthrough */}
          <div className="flex-1 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.everyStepTitle}
              </h3>
            </div>
            <div className="space-y-2">
              {(steps.length > 0 ? steps : [step]).map((s) => {
                const isCurrent = s.stepIndex === step.stepIndex;
                const details = describeStepDetails(s);
                return (
                  <button
                    key={s.stepIndex}
                    type="button"
                    onClick={() => onSelectStep?.(s.stepIndex)}
                    className={`w-full rounded-md border p-2.5 text-left transition-colors ${
                      isCurrent
                        ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/30'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-900 dark:text-white">
                        Step {s.stepIndex + 1}
                      </span>
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        {s.operation}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {getStepText(s)}
                    </p>
                    {details.length > 0 && (
                      <div className="mt-1.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {details.join(' · ')}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Complexity Summary */}
          <div className="p-3.5">
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Time & Space Complexity
            </h3>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <div className="rounded border border-slate-200 px-2 py-1 dark:border-slate-800">
                <span className="text-slate-500">Best: </span>
                <span className="font-mono font-semibold text-emerald-600">{algorithm.complexity.best}</span>
              </div>
              <div className="rounded border border-slate-200 px-2 py-1 dark:border-slate-800">
                <span className="text-slate-500">Avg: </span>
                <span className="font-mono font-semibold text-amber-600">{algorithm.complexity.average}</span>
              </div>
              <div className="rounded border border-slate-200 px-2 py-1 dark:border-slate-800">
                <span className="text-slate-500">Worst: </span>
                <span className="font-mono font-semibold text-rose-600">{algorithm.complexity.worst}</span>
              </div>
              <div className="rounded border border-slate-200 px-2 py-1 dark:border-slate-800">
                <span className="text-slate-500">Space: </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{algorithm.complexity.space}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col divide-y divide-slate-200 overflow-hidden bg-white dark:divide-slate-800 dark:bg-slate-900">
          {/* Variable Inspector */}
          <div className="p-3.5">
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Variable Inspector
            </h3>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {Object.entries(step.variables).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <span className="text-slate-500 dark:text-slate-400">{key}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {value === null || value === undefined ? '—' : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Source Code */}
          <div className="flex flex-1 flex-col overflow-hidden p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value as SupportedLanguage)}
                aria-label="Select programming language"
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang].label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  title="Copy code"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  title="Download source file"
                >
                  <Download className="h-3 w-3" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto rounded border border-slate-800 bg-slate-950 p-2 font-mono text-xs text-slate-100">
              {lines.map((line, i) => {
                const lineNum = i + 1;
                const isActive = lineNum === activeLine;
                return (
                  <div
                    key={lineNum}
                    className={`flex items-start gap-2 rounded px-1.5 py-0.5 ${
                      isActive ? 'bg-indigo-600/35 text-white ring-1 ring-indigo-500/80' : ''
                    }`}
                  >
                    <span className="w-5 shrink-0 select-none text-right text-slate-500">
                      {lineNum}
                    </span>
                    <pre className="whitespace-pre-wrap break-all">{line || ' '}</pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
