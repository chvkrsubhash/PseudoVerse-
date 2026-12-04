import { describe, expect, it } from 'vitest';
import { encodeFramesToGif } from '../exportMedia';
import { buildAlgorithmPdfBlob } from '../exportPdf';
import type { ExecutionStep } from '../../engine/types';

function makeDummyStep(idx: number): ExecutionStep {
  return {
    stepIndex: idx,
    operation: idx === 0 ? 'init' : 'compare',
    visualMode: 'bars',
    array: [12, 4, 19, 7, 2],
    activeIndices: [0],
    comparedIndices: [1],
    modifiedIndices: [],
    sortedIndices: [],
    codeLines: {
      pseudocode: 1,
      python: 1,
      javascript: 1,
      typescript: 1,
      java: 1,
      cpp: 1,
      c: 1,
    },
    variables: { i: idx, pivot: 12 },
    explanation: `Detailed explanation for step ${idx + 1}: comparing elements cleanly.`,
    counters: { comparisons: idx, swaps: 0, writes: 0, steps: idx + 1 },
  };
}

describe('GIF89a Media Exporter', () => {
  it('encodes valid GIF89a header and trailer', async () => {
    const w = 16;
    const h = 16;
    const frame = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      frame[i * 4] = 247;
      frame[i * 4 + 1] = 244;
      frame[i * 4 + 2] = 239;
      frame[i * 4 + 3] = 255;
    }

    const blob = encodeFramesToGif([frame], w, h, 80);
    expect(blob.type).toBe('image/gif');
    const buf = new Uint8Array(await blob.arrayBuffer());
    const header = String.fromCharCode(...buf.slice(0, 6));
    expect(header).toBe('GIF89a');
    expect(buf[buf.length - 1]).toBe(0x3b);
  });
});

describe('Step-by-Step PDF Exporter', () => {
  it('generates a valid multi-page PDF containing every step and explanation', async () => {
    const steps = Array.from({ length: 14 }, (_, i) => makeDummyStep(i));
    const blob = buildAlgorithmPdfBlob('Bubble Sort', steps, {
      description: 'Repeatedly swaps adjacent elements that are out of order.',
      complexity: { best: 'O(n)', average: 'O(n^2)', worst: 'O(n^2)', space: 'O(1)' },
    });

    expect(blob.type).toBe('application/pdf');
    const buf = new Uint8Array(await blob.arrayBuffer());
    const text = new TextDecoder('latin1').decode(buf);

    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(text).toContain('PseudoVerse - Bubble Sort');
    expect(text).toContain('Page 2 of');

    for (let i = 0; i < steps.length; i++) {
      expect(text).toContain(`Step ${i + 1} / 14`);
      expect(text).toContain(`Detailed explanation for step ${i + 1}:`);
    }
  });
});

