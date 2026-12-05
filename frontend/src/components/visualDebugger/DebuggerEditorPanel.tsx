import React, { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { AlertTriangle, CheckCircle2, Redo2, Undo2 } from 'lucide-react';
import { DEBUGGER_TEMPLATES } from '../../visualDebugger/templates';
import type { DebuggerTemplate, StaticAstPreview } from '../../visualDebugger/types';
import { useTheme } from '../../context/ThemeContext';

interface DebuggerEditorPanelProps {
  code: string;
  onChangeCode: (code: string) => void;
  selectedTemplateId: string;
  onSelectTemplate: (tpl: DebuggerTemplate) => void;
  activeLine: number | null;
  errorLine: number | null;
  breakpoints: number[];
  onToggleBreakpoint: (line: number) => void;
  astPreview: StaticAstPreview | null;
}

export const DebuggerEditorPanel: React.FC<DebuggerEditorPanelProps> = ({
  code,
  onChangeCode,
  selectedTemplateId,
  onSelectTemplate,
  activeLine,
  errorLine,
  breakpoints,
  onToggleBreakpoint,
  astPreview,
}) => {
  const { theme } = useTheme();
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const decorationsRef = useRef<string[]>([]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.onMouseDown((e) => {
      if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) {
        const line = e.target.position?.lineNumber;
        if (line) onToggleBreakpoint(line);
      }
    });
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const newDecorations: Parameters<typeof editor.deltaDecorations>[1] = [];

    if (activeLine && activeLine > 0) {
      newDecorations.push({
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: 'bg-blue-500/15 border-l-2 border-blue-500',
        },
      });
    }

    if (errorLine && errorLine > 0) {
      newDecorations.push({
        range: new monaco.Range(errorLine, 1, errorLine, 1),
        options: {
          isWholeLine: true,
          className: 'bg-rose-500/20 border-l-2 border-rose-600',
        },
      });
    }

    for (const bp of breakpoints) {
      newDecorations.push({
        range: new monaco.Range(bp, 1, bp, 1),
        options: {
          isWholeLine: false,
          glyphMarginClassName: 'bg-rose-500 rounded-full w-2.5 h-2.5 ml-1 mt-1',
        },
      });
    }

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  }, [activeLine, errorLine, breakpoints]);

  return (
    <div className="flex h-full min-h-[420px] flex-col rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center gap-2">
          <select
            value={selectedTemplateId}
            onChange={(e) => {
              const tpl = DEBUGGER_TEMPLATES.find((t) => t.id === e.target.value);
              if (tpl) onSelectTemplate(tpl);
            }}
            aria-label="Starter code template"
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {DEBUGGER_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                Example: {t.name}
              </option>
            ))}
          </select>

          {astPreview && (
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                astPreview.valid
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
              }`}
              title={astPreview.error ?? 'AST valid'}
            >
              {astPreview.valid ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>AST OK ({astPreview.loops} loops)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3 w-3" />
                  <span>Syntax Warning</span>
                </>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => editorRef.current?.trigger('toolbar', 'undo', null)}
            title="Undo"
            className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editorRef.current?.trigger('toolbar', 'redo', null)}
            title="Redo"
            className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {astPreview && !astPreview.valid && astPreview.error && (
        <div className="border-b border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[11px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          {astPreview.error} (retaining last valid static preview)
        </div>
      )}

      <div className="min-h-[340px] flex-1 overflow-hidden">
        <Editor
          height="100%"
          language="python"
          value={code}
          theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
          onChange={(v) => onChangeCode(v ?? '')}
          onMount={handleMount}
          options={{
            fontSize: 13,
            minimap: { enabled: false },
            glyphMargin: true,
            folding: true,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            tabSize: 4,
          }}
        />
      </div>
    </div>
  );
};

