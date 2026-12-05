import type { ComplexityReport } from './types';

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportReportAsJson(report: ComplexityReport): void {
  triggerDownload(
    JSON.stringify(report, null, 2),
    `pseudoverse-complexity-${report.id}.json`,
    'application/json;charset=utf-8'
  );
}

export function exportReportAsCsv(report: ComplexityReport): void {
  const points = report.empiricalAnalysis?.points ?? [];
  const header = [
    'Input Size (n)',
    'Median Time (ms)',
    'Min Time (ms)',
    'Max Time (ms)',
    'Total Time (ms)',
    'Avg Operations',
    'Peak Python Memory (bytes)',
    'Browser Heap (bytes)',
    'Repetitions',
  ];
  const rows = points.map((p) => [
    p.n,
    p.medianTimeMs,
    p.minTimeMs,
    p.maxTimeMs,
    p.totalTimeMs,
    p.avgOps ?? '',
    p.peakPythonBytes ?? '',
    p.browserHeapBytes ?? '',
    p.repetitions,
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(csv, `pseudoverse-benchmark-${report.id}.csv`, 'text/csv;charset=utf-8');
}

export function exportReportAsHtml(report: ComplexityReport): void {
  const points = report.empiricalAnalysis?.points ?? [];
  const rowsHtml = points
    .map(
      (p) => `<tr>
        <td>${p.n}</td>
        <td>${p.medianTimeMs} ms</td>
        <td>${p.minTimeMs} ms</td>
        <td>${p.maxTimeMs} ms</td>
        <td>${p.avgOps ?? '—'}</td>
        <td>${p.peakPythonBytes !== null ? `${(p.peakPythonBytes / 1024).toFixed(2)} KB` : '—'}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>PseudoVerse Complexity Report — ${report.algorithmName}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 900px; margin: 2rem auto; padding: 0 1rem; color: #0f172a; }
    h1 { font-size: 1.5rem; margin-bottom: 0.25rem; }
    .meta { color: #475569; font-size: 0.85rem; margin-bottom: 1.5rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 1.5rem; }
    .card { border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.75rem; background: #f8fafc; }
    .card .label { font-size: 0.7rem; text-transform: uppercase; color: #64748b; font-weight: 700; }
    .card .val { font-size: 1.05rem; font-weight: 700; font-family: monospace; margin-top: 0.25rem; }
    table { width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-top: 1rem; }
    th, td { border: 1px solid #e2e8f0; padding: 0.5rem; text-align: left; font-family: monospace; }
    th { background: #f1f5f9; font-family: system-ui, sans-serif; }
  </style>
</head>
<body>
  <h1>PseudoVerse Complexity Analysis Report</h1>
  <div class="meta">${report.algorithmName} · ${report.language.toUpperCase()} · ${new Date(report.createdAt).toLocaleString()}</div>
  <div class="grid">
    <div class="card"><div class="label">Estimated Time</div><div class="val">${report.estimatedTimeComplexity}</div></div>
    <div class="card"><div class="label">Estimated Space</div><div class="val">${report.estimatedSpaceComplexity}</div></div>
    <div class="card"><div class="label">Confidence</div><div class="val">${report.confidence}</div></div>
    <div class="card"><div class="label">Median Time</div><div class="val">${report.medianTimeMs} ms</div></div>
  </div>
  <h2>Benchmark Results</h2>
  <table>
    <thead><tr><th>n</th><th>Median</th><th>Min</th><th>Max</th><th>Avg Ops</th><th>Peak Python Mem</th></tr></thead>
    <tbody>${rowsHtml || '<tr><td colspan="6">No benchmark points recorded.</td></tr>'}</tbody>
  </table>
  <h2>Environment &amp; Warnings</h2>
  <p>${report.benchmarkEnvironment}</p>
  <ul>${report.warnings.map((w) => `<li>${w}</li>`).join('')}</ul>
</body>
</html>`;

  triggerDownload(html, `pseudoverse-report-${report.id}.html`, 'text/html;charset=utf-8');
}

export function printReportAsPdf(): void {
  window.print();
}

