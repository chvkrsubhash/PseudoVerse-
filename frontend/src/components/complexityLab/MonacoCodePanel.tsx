import React, { useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  Activity,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Square,
  Undo2,
  Redo2,
  Wand2,
} from 'lucide-react';
import type { AlgorithmTemplate, LabLanguage } from '../../complexityLab/types';
import { ALGORITHM_TEMPLATES } from '../../complexityLab/templates';
import { useTheme } from '../../context/ThemeContext';

interface MonacoCodePanelProps {
  code: string;
  language: LabLanguage;
  selectedTemplateId: string;
  isRunning: boolean;
  highlightLines?: number[];
  errorMessage?: string | null;
  onChangeCode: (code: string) => void;
  onChangeLanguage: (lang: LabLanguage) => void;
  onSelectTemplate: (template: AlgorithmTemplate) => void;
  onRunCode: () => void;
  onAnalyzeComplexity: () => void;
  onStopExecution: () => void;
  onReset: () => void;
}

const LANGUAGE_OPTIONS: { id: LabLanguage; label: string; supported: boolean }[] = [
  { id: 'python', label: 'Python (Pyodide)', supported: true },
  { id: 'javascript', label: 'JavaScript (Worker)', supported: true },
  { id: 'c', label: 'C (Adapter Ready)', supported: false },
  { id: 'cpp', label: 'C++ (Adapter Ready)', supported: false },
  { id: 'java', label: 'Java (Adapter Ready)', supported: false },
];

export const MonacoCodePanel: React.FC<MonacoCodePanelProps> = ({
  code,
  language,
  selectedTemplateId,
  isRunning,
  errorMessage,
  onChangeCode,
  onChangeLanguage,
  onSelectTemplate,
  onRunCode,
  onAnalyzeComplexity,
  onStopExecution,
  onReset,
}) => {
  const { theme } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  const handleUndo = () => {
    editorRef.current?.trigger('toolbar', 'undo', null);
  };

  const handleRedo = () => {
    editorRef.current?.trigger('toolbar', 'redo', null);
  };

  const handleFormat = () => {
    editorRef.current?.getAction('editor.action.formatDocument')?.run();
  };

  const monacoLang =
    language === 'c' || language === 'cpp' ? 'cpp' : language;

  return (
    <div
      className={`flex flex-col rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
        isFullscreen ? 'fixed inset-3 z-50 shadow-2xl' : 'h-full min-h-[420px]'
      }`}
    >
      {/* IDE Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as LabLanguage)}
            aria-label="Programming language"
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={selectedTemplateId}
            onChange={(e) => {
              const tpl = ALGORITHM_TEMPLATES.find((t) => t.id === e.target.value);
              if (tpl) onSelectTemplate(tpl);
            }}
            aria-label="Algorithm template"
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {ALGORITHM_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                Template: {tpl.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            title="Undo"
            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            title="Redo"
            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFormat}
            title="Format Code"
            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Wand2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset to template"
            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Editor'}
            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRunCode}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Code</span>
          </button>

          <button
            type="button"
            onClick={onAnalyzeComplexity}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Analyze Complexity</span>
          </button>

          {isRunning && (
            <button
              type="button"
              onClick={onStopExecution}
              className="inline-flex items-center gap-1.5 rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <Square className="h-3.5 w-3.5" />
              <span>Stop Execution</span>
            </button>
          )}
        </div>

        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          Entry: <code>solve(arr, target)</code>
        </span>
      </div>

      {errorMessage && (
        <div className="border-b border-rose-200 bg-rose-50 px-3 py-1.5 font-mono text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {errorMessage}
        </div>
      )}

      {/* Monaco Editor */}
      <div className="min-h-[320px] flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={monacoLang}
          value={code}
          theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
          onChange={(val) => onChangeCode(val ?? '')}
          onMount={handleMount}
          options={{
            fontSize: 13,
            minimap: { enabled: false },
            automaticLayout: true,
            scrollBeyondLastLine: false,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            lineNumbers: 'on',
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>
    </div>
  );
};

