import type { AlgorithmDefinition, ComplexityInfo, ExecutionStep } from '../engine/types';
import type { ComplexityReport } from '../complexityLab/types';
import type { DebugSessionResult, InputParam } from '../visualDebugger/types';

export interface PdfExportOptions {
  description?: string;
  complexity?: ComplexityInfo;
  code?: Partial<AlgorithmDefinition['code']>;
}

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN_X = 40;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_Y = PAGE_H - 44;
const BOTTOM_Y = 48;

function sanitizePdfText(input: string): string {
  return input
    .replace(/→|⇒/g, '->')
    .replace(/←/g, '<-')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠/g, '!=')
    .replace(/×/g, 'x')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•/g, '*')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '?');
}

function escapePdfLiteral(input: string): string {
  return sanitizePdfText(input)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const clean = sanitizePdfText(text).replace(/\s+/g, ' ').trim();
  if (!clean) return [''];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (word.length > maxCharsPerLine) {
      if (current) {
        lines.push(current);
        current = '';
      }
      for (let i = 0; i < word.length; i += maxCharsPerLine) {
        lines.push(word.slice(i, i + maxCharsPerLine));
      }
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function rgbFill(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg`;
}

function rgbStroke(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG`;
}

function drawText(
  font: 'F1' | 'F2' | 'F3',
  size: number,
  x: number,
  y: number,
  text: string,
  color: [number, number, number] = [15, 23, 42]
): string {
  return `BT /${font} ${size} Tf ${rgbFill(...color)} 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfLiteral(text)}) Tj ET`;
}

function drawRect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill?: [number, number, number],
  stroke?: [number, number, number],
  lineWidth = 0.75
): string {
  const cmds: string[] = [];
  if (fill && stroke) {
    cmds.push(`${lineWidth} w ${rgbFill(...fill)} ${rgbStroke(...stroke)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);
  } else if (fill) {
    cmds.push(`${rgbFill(...fill)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  } else if (stroke) {
    cmds.push(`${lineWidth} w ${rgbStroke(...stroke)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  }
  return cmds.join('\n');
}

function stepBarColor(step: ExecutionStep, idx: number): { fill: [number, number, number]; text: [number, number, number] } {
  if (step.foundIndex === idx) return { fill: [22, 163, 74], text: [255, 255, 255] };
  if (step.modifiedIndices.includes(idx)) return { fill: [225, 29, 72], text: [255, 255, 255] };
  if (step.comparedIndices.includes(idx)) return { fill: [245, 158, 11], text: [15, 23, 42] };
  if (step.pivotIndex === idx || step.activeIndices.includes(idx)) return { fill: [79, 70, 229], text: [255, 255, 255] };
  if (step.sortedIndices.includes(idx)) return { fill: [16, 185, 129], text: [255, 255, 255] };
  return { fill: [226, 232, 240], text: [15, 23, 42] };
}

function formatStateSummary(step: ExecutionStep): string {
  if (step.labels && step.labels.length > 0) {
    return `State: [${step.labels.slice(0, 24).join(', ')}${step.labels.length > 24 ? ', ...' : ''}]`;
  }
  if (step.array.length > 0) {
    return `Array: [${step.array.slice(0, 24).join(', ')}${step.array.length > 24 ? ', ...' : ''}]`;
  }
  if (step.matrix && step.matrix.length > 0) {
    return `Matrix: ${step.matrix.length}x${step.matrix[0]?.length ?? 0}`;
  }
  if (step.graphNodes && step.graphNodes.length > 0) {
    return `Graph Nodes: ${step.graphNodes.length}, Edges: ${step.graphEdges?.length ?? 0}`;
  }
  return 'State: (visual step)';
}

function formatVariablesSummary(step: ExecutionStep): string {
  const entries = Object.entries(step.variables ?? {}).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return '';
  return `Vars: ${entries.map(([k, v]) => `${k}=${String(v)}`).join(', ')}`;
}

/**
 * Builds a valid multi-page PDF 1.4 document containing every execution step,
 * its visual array/bar diagram, state/variables, and full wrapped explanation.
 */
export function buildAlgorithmPdfBlob(
  algorithmName: string,
  steps: ExecutionStep[],
  options: PdfExportOptions = {}
): Blob {
  const pages: string[][] = [];
  let currentCmds: string[] = [];
  let cursorY = TOP_Y;

  const startNewPage = (isFirst: boolean) => {
    if (!isFirst) {
      pages.push(currentCmds);
    }
    currentCmds = [];
    cursorY = TOP_Y;

    if (isFirst) {
      // Top dark navy banner
      currentCmds.push(drawRect(MARGIN_X, cursorY - 48, CONTENT_W, 48, [15, 23, 42]));
      currentCmds.push(drawText('F2', 15, MARGIN_X + 14, cursorY - 22, `PseudoVerse - ${algorithmName}`, [255, 255, 255]));
      currentCmds.push(
        drawText(
          'F1',
          9.5,
          MARGIN_X + 14,
          cursorY - 38,
          `Complete Step-by-Step Execution & Explanation Guide (${steps.length} Steps)`,
          [199, 210, 254]
        )
      );
      cursorY -= 58;

      if (options.description) {
        const descLines = wrapText(options.description, 95);
        for (const line of descLines) {
          currentCmds.push(drawText('F1', 9.5, MARGIN_X, cursorY, line, [51, 65, 85]));
          cursorY -= 13;
        }
        cursorY -= 4;
      }

      if (options.complexity) {
        const c = options.complexity;
        const compText = `Complexity: Best ${c.best} | Avg ${c.average} | Worst ${c.worst} | Space ${c.space}`;
        currentCmds.push(drawRect(MARGIN_X, cursorY - 18, CONTENT_W, 20, [241, 245, 249], [203, 213, 225]));
        currentCmds.push(drawText('F3', 8.5, MARGIN_X + 8, cursorY - 12, compText, [30, 41, 59]));
        cursorY -= 28;
      }

      // Color legend
      const legendItems: Array<{ label: string; color: [number, number, number] }> = [
        { label: 'Active/Pivot', color: [79, 70, 229] },
        { label: 'Compared', color: [245, 158, 11] },
        { label: 'Modified', color: [225, 29, 72] },
        { label: 'Sorted/Found', color: [16, 185, 129] },
      ];
      let lx = MARGIN_X;
      for (const item of legendItems) {
        currentCmds.push(drawRect(lx, cursorY - 8, 8, 8, item.color));
        currentCmds.push(drawText('F1', 8, lx + 12, cursorY - 7, item.label, [71, 85, 105]));
        lx += 95;
      }
      cursorY -= 20;
    } else {
      // Running header on continuation pages
      currentCmds.push(drawText('F2', 9, MARGIN_X, cursorY, `PseudoVerse - ${algorithmName}`, [79, 70, 229]));
      currentCmds.push(drawText('F1', 8.5, PAGE_W - MARGIN_X - 110, cursorY, `Step-by-Step Guide`, [100, 116, 139]));
      currentCmds.push(drawRect(MARGIN_X, cursorY - 6, CONTENT_W, 0.75, [226, 232, 240]));
      cursorY -= 20;
    }
  };

  startNewPage(true);

  // Source Code Section (Pseudocode, Python, JavaScript)
  if (options.code) {
    const codeEntries: Array<{ title: string; text: string }> = [];
    if (options.code.pseudocode) codeEntries.push({ title: 'Pseudocode', text: options.code.pseudocode });
    if (options.code.python) codeEntries.push({ title: 'Python', text: options.code.python });
    if (options.code.javascript) codeEntries.push({ title: 'JavaScript', text: options.code.javascript });

    if (codeEntries.length > 0) {
      currentCmds.push(drawText('F2', 11, MARGIN_X, cursorY, 'Source Code Reference', [30, 41, 59]));
      cursorY -= 16;

      for (const entry of codeEntries) {
        const rawLines = entry.text.split('\n').flatMap((ln) => wrapText(ln, 92));
        const boxH = 20 + rawLines.length * 10.5 + 8;
        if (cursorY - boxH < BOTTOM_Y) {
          startNewPage(false);
        }
        const top = cursorY;
        currentCmds.push(drawRect(MARGIN_X, top - boxH, CONTENT_W, boxH, [248, 250, 252], [203, 213, 225], 0.75));
        currentCmds.push(drawText('F2', 8.5, MARGIN_X + 8, top - 13, entry.title, [79, 70, 229]));
        let cy = top - 25;
        for (const cl of rawLines) {
          currentCmds.push(drawText('F3', 8, MARGIN_X + 10, cy, cl, [15, 23, 42]));
          cy -= 10.5;
        }
        cursorY = top - boxH - 8;
      }
    }
  }

  if (steps.length === 0) {
    currentCmds.push(drawText('F1', 11, MARGIN_X, cursorY - 20, 'No execution steps available.', [71, 85, 105]));
  }

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const hasBars = step.array.length > 0 && step.array.length <= 28;
    const barSectionH = hasBars ? 38 : 0;
    const stateLines = wrapText(formatStateSummary(step), 92);
    const varsStr = formatVariablesSummary(step);
    const varLines = varsStr ? wrapText(varsStr, 92) : [];
    const expLines = wrapText(step.explanation || 'Step executed.', 90);

    const cardH =
      26 + // header bar
      barSectionH +
      stateLines.length * 11 +
      varLines.length * 11 +
      expLines.length * 12 +
      16;

    if (cursorY - cardH < BOTTOM_Y) {
      startNewPage(false);
    }

    const cardTop = cursorY;
    const cardBottom = cardTop - cardH;

    // Card background + border
    currentCmds.push(drawRect(MARGIN_X, cardBottom, CONTENT_W, cardH, [255, 255, 255], [203, 213, 225], 0.75));

    // Step header strip
    currentCmds.push(drawRect(MARGIN_X, cardTop - 22, CONTENT_W, 22, [248, 250, 252], [226, 232, 240], 0.5));
    const stepTitle = `Step ${step.stepIndex + 1} / ${steps.length}   |   ${step.operation.toUpperCase()}`;
    currentCmds.push(drawText('F2', 9.5, MARGIN_X + 8, cardTop - 15, stepTitle, [15, 23, 42]));

    const countersText = `Cmp: ${step.counters.comparisons}  Swaps: ${step.counters.swaps}  Writes: ${step.counters.writes}`;
    currentCmds.push(drawText('F3', 8, PAGE_W - MARGIN_X - 185, cardTop - 15, countersText, [71, 85, 105]));

    let innerY = cardTop - 32;

    // Mini vector bar chart
    if (hasBars) {
      const arr = step.array;
      const minVal = Math.min(...arr, 0);
      const maxVal = Math.max(...arr, 1);
      const span = Math.max(1, maxVal - minVal);
      const chartW = CONTENT_W - 16;
      const slotW = chartW / arr.length;
      const barW = Math.min(24, Math.max(8, slotW * 0.72));
      const baseY = innerY - 22;

      arr.forEach((val, idx) => {
        const norm = (val - minVal) / span;
        const bh = Math.max(8, norm * 18 + 6);
        const bx = MARGIN_X + 8 + idx * slotW + (slotW - barW) / 2;
        const { fill, text } = stepBarColor(step, idx);
        currentCmds.push(drawRect(bx, baseY, barW, bh, fill, [148, 163, 184], 0.35));
        if (arr.length <= 18) {
          const lbl = step.labels?.[idx] ?? String(val);
          const shortLbl = lbl.length > 3 ? lbl.slice(0, 3) : lbl;
          currentCmds.push(drawText('F3', 6.5, bx + 2, baseY + 2, shortLbl, text));
        }
      });

      innerY -= barSectionH;
    }

    // State & variables
    for (const sLine of stateLines) {
      currentCmds.push(drawText('F3', 8, MARGIN_X + 8, innerY, sLine, [51, 65, 85]));
      innerY -= 11;
    }
    for (const vLine of varLines) {
      currentCmds.push(drawText('F3', 8, MARGIN_X + 8, innerY, vLine, [79, 70, 229]));
      innerY -= 11;
    }

    // Full explanation
    innerY -= 2;
    for (const eLine of expLines) {
      currentCmds.push(drawText('F1', 9.5, MARGIN_X + 8, innerY, eLine, [15, 23, 42]));
      innerY -= 12;
    }

    cursorY = cardBottom - 10;
  }

  pages.push(currentCmds);
  return assemblePdfBlob(pages);
}

function assemblePdfBlob(pages: string[][]): Blob {
  // Add page footers now that total page count is known
  const totalPages = pages.length;
  const pageStreams = pages.map((cmds, idx) => {
    const footer = [
      drawRect(MARGIN_X, 34, CONTENT_W, 0.5, [226, 232, 240]),
      drawText('F1', 8, MARGIN_X, 22, 'Generated by PseudoVerse (pseudoverse.vercel.app)', [100, 116, 139]),
      drawText('F1', 8, PAGE_W - MARGIN_X - 55, 22, `Page ${idx + 1} of ${totalPages}`, [100, 116, 139]),
    ];
    return [...cmds, ...footer].join('\n');
  });

  // Assemble PDF 1.4 objects
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjIds: number[] = [];
  let nextId = 6;
  const pageAndContentObjs: string[] = [];

  for (const streamContent of pageStreams) {
    const contentId = nextId++;
    const pageId = nextId++;
    pageObjIds.push(pageId);

    pageAndContentObjs.push(
      `${contentId} 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`
    );
    pageAndContentObjs.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
  }

  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`);
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>\nendobj\n');
  objects.push(...pageAndContentObjs);

  const chunks: string[] = ['%PDF-1.4\n'];
  const offsets: number[] = [0];
  let byteOffset = chunks[0].length;

  for (const obj of objects) {
    offsets.push(byteOffset);
    chunks.push(obj);
    byteOffset += obj.length;
  }

  const xrefOffset = byteOffset;
  chunks.push(`xref\n0 ${objects.length + 1}\n`);
  chunks.push('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    chunks.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  chunks.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const pdfString = chunks.join('');
  const bytes = new Uint8Array(pdfString.length);
  for (let i = 0; i < pdfString.length; i++) {
    bytes[i] = pdfString.charCodeAt(i) & 0xff;
  }

  return new Blob([bytes], { type: 'application/pdf' });
}

function downloadPdfBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAlgorithmAsPdf(
  algorithmId: string,
  algorithmName: string,
  steps: ExecutionStep[],
  options: PdfExportOptions = {}
): void {
  const blob = buildAlgorithmPdfBlob(algorithmName, steps, options);
  downloadPdfBlob(blob, `pseudoverse-${algorithmId}-steps.pdf`);
}

export function exportComplexityReportAsPdf(report: ComplexityReport, code: string): void {
  const pages: string[][] = [];
  let cmds: string[] = [];
  let y = TOP_Y;

  const newPage = (first: boolean) => {
    if (!first) pages.push(cmds);
    cmds = [];
    y = TOP_Y;
    if (first) {
      cmds.push(drawRect(MARGIN_X, y - 44, CONTENT_W, 44, [23, 43, 77]));
      cmds.push(drawText('F2', 14, MARGIN_X + 12, y - 20, `PseudoVerse Complexity Report - ${report.algorithmName}`, [255, 255, 255]));
      cmds.push(drawText('F1', 9, MARGIN_X + 12, y - 35, `Language: ${report.language.toUpperCase()} | Generated: ${new Date(report.createdAt).toLocaleString()}`, [199, 210, 254]));
      y -= 58;
    } else {
      cmds.push(drawText('F2', 9, MARGIN_X, y, `PseudoVerse Complexity Report - ${report.algorithmName}`, [37, 99, 235]));
      y -= 18;
    }
  };

  newPage(true);

  const summaryLines = [
    `Estimated Time Complexity: ${report.estimatedTimeComplexity}   |   Estimated Space: ${report.estimatedSpaceComplexity}`,
    `Best Case: ${report.bestCase}   |   Average Case: ${report.averageCase}   |   Worst Case: ${report.worstCase}`,
    `Median Time: ${report.medianTimeMs} ms   |   Min: ${report.minTimeMs} ms   |   Max: ${report.maxTimeMs} ms   |   Confidence: ${report.confidence}`,
    `Environment: ${report.benchmarkEnvironment}`,
  ];
  cmds.push(drawRect(MARGIN_X, y - 58, CONTENT_W, 58, [241, 245, 249], [203, 213, 225]));
  let sy = y - 14;
  for (const sl of summaryLines) {
    cmds.push(drawText('F3', 8.5, MARGIN_X + 8, sy, sl, [15, 23, 42]));
    sy -= 12;
  }
  y -= 72;

  // Source code
  const codeLines = code.split('\n').flatMap((ln) => wrapText(ln, 92));
  const codeBoxH = 20 + codeLines.length * 10.5 + 8;
  if (y - codeBoxH < BOTTOM_Y) newPage(false);
  cmds.push(drawRect(MARGIN_X, y - codeBoxH, CONTENT_W, codeBoxH, [248, 250, 252], [203, 213, 225]));
  cmds.push(drawText('F2', 9, MARGIN_X + 8, y - 13, `Source Code (${report.language.toUpperCase()})`, [37, 99, 235]));
  let cy = y - 25;
  for (const cl of codeLines) {
    cmds.push(drawText('F3', 8, MARGIN_X + 10, cy, cl, [15, 23, 42]));
    cy -= 10.5;
  }
  y -= codeBoxH + 14;

  // Benchmark Table
  const points = report.empiricalAnalysis?.points ?? [];
  if (points.length > 0) {
    if (y - 40 < BOTTOM_Y) newPage(false);
    cmds.push(drawText('F2', 10.5, MARGIN_X, y, 'Benchmark Results', [15, 23, 42]));
    y -= 16;
    cmds.push(drawRect(MARGIN_X, y - 16, CONTENT_W, 16, [226, 232, 240]));
    cmds.push(drawText('F2', 8.5, MARGIN_X + 8, y - 11, 'Size (n)        Median (ms)     Min / Max (ms)         Avg Ops        Peak Mem', [15, 23, 42]));
    y -= 18;

    for (const pt of points) {
      if (y - 14 < BOTTOM_Y) newPage(false);
      const row = `${String(pt.n).padEnd(16)}${String(pt.medianTimeMs).padEnd(16)}${`${pt.minTimeMs}/${pt.maxTimeMs}`.padEnd(23)}${String(pt.avgOps ?? '-').padEnd(15)}${pt.peakPythonBytes !== null ? `${(pt.peakPythonBytes / 1024).toFixed(1)} KB` : '-'}`;
      cmds.push(drawText('F3', 8, MARGIN_X + 8, y - 10, row, [30, 41, 59]));
      y -= 14;
    }
    y -= 10;
  }

  pages.push(cmds);
  downloadPdfBlob(assemblePdfBlob(pages), `pseudoverse-complexity-${report.id}.pdf`);
}

export function exportDebuggerSessionAsPdf(params: {
  language: string;
  entryPoint: string;
  code: string;
  inputs: InputParam[];
  session: DebugSessionResult;
}): void {
  const { language, entryPoint, code, inputs, session } = params;
  const pages: string[][] = [];
  let cmds: string[] = [];
  let y = TOP_Y;

  const newPage = (first: boolean) => {
    if (!first) pages.push(cmds);
    cmds = [];
    y = TOP_Y;
    if (first) {
      cmds.push(drawRect(MARGIN_X, y - 44, CONTENT_W, 44, [23, 43, 77]));
      cmds.push(drawText('F2', 14, MARGIN_X + 12, y - 20, `PseudoVerse Visual Debugger Trace - ${entryPoint}()`, [255, 255, 255]));
      cmds.push(drawText('F1', 9, MARGIN_X + 12, y - 35, `Language: ${language.toUpperCase()} | Steps: ${session.snapshots.length} | Time: ${session.execTimeMs} ms`, [199, 210, 254]));
      y -= 58;
    } else {
      cmds.push(drawText('F2', 9, MARGIN_X, y, `PseudoVerse Visual Debugger - ${entryPoint}()`, [37, 99, 235]));
      y -= 18;
    }
  };

  newPage(true);

  const inputSummary = inputs.map((p) => `${p.name} (${p.type}) = ${p.value}`).join('  |  ');
  const metaLines = [
    ...wrapText(`Inputs: ${inputSummary || 'None'}`, 92),
    `Final Return: ${session.finalReturn}   |   Ops: ${session.totalOps}   |   Calls: ${session.functionCalls}   |   Max Depth: ${session.maxRecursionDepth}`,
  ];
  const metaH = 12 + metaLines.length * 12;
  cmds.push(drawRect(MARGIN_X, y - metaH, CONTENT_W, metaH, [241, 245, 249], [203, 213, 225]));
  let my = y - 14;
  for (const ml of metaLines) {
    cmds.push(drawText('F3', 8.5, MARGIN_X + 8, my, ml, [15, 23, 42]));
    my -= 12;
  }
  y -= metaH + 12;

  // Source Code
  const codeLines = code.split('\n').flatMap((ln, idx) => wrapText(`${idx + 1}: ${ln}`, 92));
  const codeBoxH = 20 + codeLines.length * 10.5 + 8;
  if (y - codeBoxH < BOTTOM_Y) newPage(false);
  cmds.push(drawRect(MARGIN_X, y - codeBoxH, CONTENT_W, codeBoxH, [248, 250, 252], [203, 213, 225]));
  cmds.push(drawText('F2', 9, MARGIN_X + 8, y - 13, `Source Code (${language.toUpperCase()})`, [37, 99, 235]));
  let cy = y - 25;
  for (const cl of codeLines) {
    cmds.push(drawText('F3', 8, MARGIN_X + 10, cy, cl, [15, 23, 42]));
    cy -= 10.5;
  }
  y -= codeBoxH + 14;

  // Execution Trace Steps (cap at 120 steps for compact PDF)
  if (y - 30 < BOTTOM_Y) newPage(false);
  cmds.push(drawText('F2', 10.5, MARGIN_X, y, `Execution Trace (${Math.min(120, session.snapshots.length)} of ${session.snapshots.length} steps)`, [15, 23, 42]));
  y -= 16;

  for (const snap of session.snapshots.slice(0, 120)) {
    const localsStr = Object.entries(snap.locals)
      .map(([k, v]) => `${k}=${v.kind === 'primitive' ? String(v.value) : (snap.objects[v.refId ?? '']?.repr ?? v.typeName)}`)
      .join(', ');
    const lineTxt = `#${snap.stepIndex + 1} [${snap.event}] L${snap.line} ${snap.funcName}(): ${localsStr}`;
    const wrapped = wrapText(lineTxt, 94);
    if (y - wrapped.length * 11 < BOTTOM_Y) newPage(false);
    for (const wl of wrapped) {
      cmds.push(drawText('F3', 8, MARGIN_X + 4, y - 8, wl, [30, 41, 59]));
      y -= 11;
    }
  }

  pages.push(cmds);
  downloadPdfBlob(assemblePdfBlob(pages), `pseudoverse-debugger-${entryPoint.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
}
