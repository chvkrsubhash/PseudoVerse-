import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { InputParam, InputParamType, StaticAstPreview } from '../../visualDebugger/types';

interface InputConfigPanelProps {
  params: InputParam[];
  onChangeParams: (params: InputParam[]) => void;
  entryPoint: string;
  onChangeEntryPoint: (entry: string) => void;
  stdinText: string;
  onChangeStdin: (s: string) => void;
  expectedOutput: string;
  onChangeExpectedOutput: (s: string) => void;
  astPreview: StaticAstPreview | null;
}

const PARAM_TYPES: { id: InputParamType; label: string }[] = [
  { id: 'int', label: 'Integer' },
  { id: 'float', label: 'Float' },
  { id: 'string', label: 'String' },
  { id: 'array', label: 'Array / List' },
  { id: 'matrix', label: '2D Matrix' },
  { id: 'dict', label: 'Dictionary (Hash Map)' },
  { id: 'set', label: 'Set' },
  { id: 'linked-list', label: 'Linked List (ListNode)' },
  { id: 'tree', label: 'Binary Tree (TreeNode)' },
  { id: 'graph', label: 'Graph (Adjacency Dict)' },
  { id: 'json', label: 'JSON' },
];

export const InputConfigPanel: React.FC<InputConfigPanelProps> = ({
  params,
  onChangeParams,
  entryPoint,
  onChangeEntryPoint,
  stdinText,
  onChangeStdin,
  expectedOutput,
  onChangeExpectedOutput,
  astPreview,
}) => {
  const availableEntries: string[] = [];
  if (astPreview?.valid) {
    for (const fn of astPreview.functions) availableEntries.push(fn);
    for (const cls of astPreview.classes) {
      for (const m of cls.methods) {
        if (m !== '__init__') availableEntries.push(`${cls.name}.${m}`);
      }
    }
  }
  availableEntries.push('<module>');
  if (entryPoint && !availableEntries.includes(entryPoint)) {
    availableEntries.unshift(entryPoint);
  }

  const handleAddParam = () => {
    const nextIdx = params.length + 1;
    onChangeParams([
      ...params,
      { id: `p_${Date.now()}`, name: `arg${nextIdx}`, type: 'array', value: '[1, 2, 3]' },
    ]);
  };

  return (
    <div className="space-y-3 rounded-md border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <span className="font-bold tracking-wider text-[#172B4D] uppercase dark:text-white">
          1. Input Configuration (Required Before Run)
        </span>
        <div className="flex items-center gap-2">
          <label className="text-[11px] font-medium text-slate-500">Entry Point:</label>
          <select
            value={entryPoint}
            onChange={(e) => onChangeEntryPoint(e.target.value)}
            aria-label="Entry point function or method"
            className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            {availableEntries.map((ent) => (
              <option key={ent} value={ent}>
                {ent}()
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Parameter Rows */}
      <div className="space-y-2">
        {params.map((p, idx) => (
          <div key={p.id} className="grid grid-cols-1 gap-1.5 sm:grid-cols-[120px_165px_1fr_auto]">
            <input
              type="text"
              value={p.name}
              onChange={(e) => {
                const next = [...params];
                next[idx] = { ...p, name: e.target.value };
                onChangeParams(next);
              }}
              placeholder="name"
              aria-label={`Parameter ${idx + 1} name`}
              className="rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={p.type}
              onChange={(e) => {
                const next = [...params];
                next[idx] = { ...p, type: e.target.value as InputParamType };
                onChangeParams(next);
              }}
              aria-label={`Parameter ${idx + 1} type`}
              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              {PARAM_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={p.value}
              onChange={(e) => {
                const next = [...params];
                next[idx] = { ...p, value: e.target.value };
                onChangeParams(next);
              }}
              placeholder="value"
              aria-label={`Parameter ${idx + 1} value`}
              className="rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => onChangeParams(params.filter((x) => x.id !== p.id))}
              title="Remove parameter"
              className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleAddParam}
          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Parameter</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={expectedOutput}
            onChange={(e) => onChangeExpectedOutput(e.target.value)}
            placeholder="Expected output (optional)"
            aria-label="Expected output"
            className="w-44 rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
          />
          <input
            type="text"
            value={stdinText}
            onChange={(e) => onChangeStdin(e.target.value)}
            placeholder="stdin (optional)"
            aria-label="Standard input"
            className="w-36 rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>
    </div>
  );
};

