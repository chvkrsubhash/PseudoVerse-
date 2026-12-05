import { describe, expect, it } from 'vitest';
import { fitEmpiricalComplexity } from '../empiricalFitter';
import type { EmpiricalDataPoint } from '../types';

function makePoints(xs: number[], fn: (n: number) => number): EmpiricalDataPoint[] {
  return xs.map((n) => {
    const ops = fn(n);
    return {
      n,
      medianTimeMs: Number((ops * 0.001).toFixed(4)),
      minTimeMs: Number((ops * 0.0009).toFixed(4)),
      maxTimeMs: Number((ops * 0.0011).toFixed(4)),
      totalTimeMs: Number((ops * 0.003).toFixed(4)),
      avgOps: ops,
      peakPythonBytes: 1024,
      browserHeapBytes: null,
      repetitions: 3,
      outputPreview: '0',
    };
  });
}

describe('fitEmpiricalComplexity', () => {
  it('returns Unable to determine reliably when fewer than 3 points exist', () => {
    const res = fitEmpiricalComplexity(makePoints([10, 50], (n) => n));
    expect(res.bestFit).toBe('Unable to determine reliably');
    expect(res.confidence).toBe('Low');
  });

  it('identifies O(n) linear growth accurately', () => {
    const res = fitEmpiricalComplexity(
      makePoints([10, 50, 100, 500, 1000, 5000], (n) => 2 * n + 3)
    );
    expect(res.bestFit).toBe('O(n)');
    expect(res.confidence).toBe('High');
  });

  it('identifies O(n²) quadratic growth accurately', () => {
    const res = fitEmpiricalComplexity(
      makePoints([10, 50, 100, 250, 500, 1000], (n) => 0.5 * n * n + 2 * n)
    );
    expect(res.bestFit).toBe('O(n²)');
    expect(res.confidence).toBe('High');
  });

  it('identifies O(log n) logarithmic growth accurately', () => {
    const res = fitEmpiricalComplexity(
      makePoints([10, 50, 100, 500, 1000, 5000, 10000], (n) => Math.ceil(Math.log2(n)))
    );
    expect(res.bestFit).toBe('O(log n)');
  });
});

