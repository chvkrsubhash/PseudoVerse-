import type {
  ComplexityClass,
  CurveFitScore,
  EmpiricalAnalysisResult,
  EmpiricalDataPoint,
} from './types';

type FittableClass = Exclude<ComplexityClass, 'Unable to determine reliably'>;

const BASIS_FUNCTIONS: { name: FittableClass; fn: (n: number) => number }[] = [
  { name: 'O(1)', fn: () => 1 },
  { name: 'O(log n)', fn: (n) => Math.log2(Math.max(2, n)) },
  { name: 'O(n)', fn: (n) => n },
  { name: 'O(n log n)', fn: (n) => n * Math.log2(Math.max(2, n)) },
  { name: 'O(n²)', fn: (n) => n * n },
  { name: 'O(n³)', fn: (n) => n * n * n },
  { name: 'O(2ⁿ)', fn: (n) => (n <= 32 ? Math.pow(2, n) : Number.POSITIVE_INFINITY) },
  {
    name: 'O(n!)',
    fn: (n) => {
      if (n > 14) return Number.POSITIVE_INFINITY;
      let acc = 1;
      for (let i = 2; i <= n; i++) acc *= i;
      return acc;
    },
  },
];

function fitLinearBasis(xs: number[], ys: number[], basis: (n: number) => number): CurveFitScore | null {
  const fs = xs.map(basis);
  if (fs.some((v) => !Number.isFinite(v))) {
    return null;
  }

  const m = xs.length;
  const meanF = fs.reduce((a, b) => a + b, 0) / m;
  const meanY = ys.reduce((a, b) => a + b, 0) / m;

  let num = 0;
  let den = 0;
  for (let i = 0; i < m; i++) {
    const df = fs[i] - meanF;
    num += df * (ys[i] - meanY);
    den += df * df;
  }

  // Constant basis O(1) has den === 0
  const scaleA = den > 1e-12 ? Math.max(0, num / den) : 0;
  const offsetB = Math.max(0, meanY - scaleA * meanF);

  const predictedY = fs.map((f) => scaleA * f + offsetB);

  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < m; i++) {
    const err = ys[i] - predictedY[i];
    ssRes += err * err;
    const dev = ys[i] - meanY;
    ssTot += dev * dev;
  }

  const rmse = Math.sqrt(ssRes / m);
  const rangeY = Math.max(1e-9, Math.max(...ys) - Math.min(...ys), meanY);
  const normalizedError = rmse / rangeY;
  const r2 = ssTot > 1e-12 ? Math.max(0, 1 - ssRes / ssTot) : normalizedError < 0.15 ? 1 : 0;

  return {
    complexity: 'O(1)', // overwritten by caller
    normalizedError: Number(normalizedError.toFixed(4)),
    r2: Number(r2.toFixed(4)),
    scaleA,
    offsetB,
    predictedY,
  };
}

/**
 * Fits measured empirical data points against standard complexity classes.
 * Uses operation counts when available (less noisy than wall-clock ms), falling back to medianTimeMs.
 * Never fabricates certainty: returns 'Unable to determine reliably' when evidence is insufficient.
 */
export function fitEmpiricalComplexity(points: EmpiricalDataPoint[]): EmpiricalAnalysisResult {
  const limitations: string[] = [
    'Empirical curve fitting reflects observed runtime/operations on tested input sizes and does not mathematically prove worst-case theoretical bounds.',
  ];

  if (points.length < 3) {
    limitations.push('Fewer than 3 input sizes tested; insufficient data for curve fitting.');
    return {
      points,
      bestFit: 'Unable to determine reliably',
      allFits: [],
      confidence: 'Low',
      limitations,
    };
  }

  const xs = points.map((p) => p.n);
  const hasOps = points.every((p) => p.avgOps !== null && p.avgOps >= 0);
  const ys = hasOps
    ? points.map((p) => p.avgOps as number)
    : points.map((p) => p.medianTimeMs);

  const maxY = Math.max(...ys);
  const minY = Math.min(...ys);

  if (!hasOps && maxY < 0.05) {
    limitations.push(
      'Measured execution times are below browser timer resolution (< 0.05 ms). Enable operation counting or increase input sizes.'
    );
  }

  const xRatio = Math.max(...xs) / Math.max(1, Math.min(...xs));
  const yRatio = maxY / Math.max(1e-6, minY);
  const isStronglySublinear = xRatio >= 20 && yRatio <= 6;

  const fits: CurveFitScore[] = [];
  for (const b of BASIS_FUNCTIONS) {
    if (
      isStronglySublinear &&
      (b.name === 'O(n)' ||
        b.name === 'O(n log n)' ||
        b.name === 'O(n²)' ||
        b.name === 'O(n³)' ||
        b.name === 'O(2ⁿ)' ||
        b.name === 'O(n!)')
    ) {
      continue;
    }
    const res = fitLinearBasis(xs, ys, b.fn);
    if (res) {
      fits.push({ ...res, complexity: b.name });
    }
  }

  // Sort by lowest normalizedError (prefer simpler class on near-ties)
  fits.sort((a, b) => a.normalizedError - b.normalizedError);

  if (fits.length === 0) {
    return {
      points,
      bestFit: 'Unable to determine reliably',
      allFits: [],
      confidence: 'Low',
      limitations,
    };
  }

  const top = fits[0];
  const spread = maxY - minY;

  // If spread is tiny and not instrumented, timer noise may mask true growth
  if (!hasOps && spread < 0.02 && xs[xs.length - 1] / Math.max(1, xs[0]) < 10) {
    return {
      points,
      bestFit: 'Unable to determine reliably',
      allFits: fits,
      confidence: 'Low',
      limitations,
    };
  }

  if (top.normalizedError > 0.35 && top.r2 < 0.6) {
    limitations.push(
      `Best candidate (${top.complexity}) had high normalized error (${top.normalizedError}).`
    );
    return {
      points,
      bestFit: 'Unable to determine reliably',
      allFits: fits,
      confidence: 'Low',
      limitations,
    };
  }

  const confidence: 'Low' | 'Medium' | 'High' =
    top.normalizedError < 0.08 && (top.r2 > 0.94 || top.complexity === 'O(1)')
      ? 'High'
      : top.normalizedError < 0.2
        ? 'Medium'
        : 'Low';

  return {
    points,
    bestFit: top.complexity,
    allFits: fits,
    confidence,
    limitations,
  };
}

