import type {
  BenchmarkConfig,
  CustomRunResult,
  EmpiricalDataPoint,
  LabLanguage,
  StaticAnalysisResult,
} from './types';

let activeWorker: Worker | null = null;
let msgSeq = 1;

function getOrCreateWorker(): Worker {
  if (!activeWorker) {
    activeWorker = new Worker(new URL('./pyodideWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return activeWorker;
}

export function terminateActiveWorker(): void {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
}

function runWorkerTask<T>(
  payload: Record<string, unknown>,
  timeoutMs: number,
  onProgress?: (point: EmpiricalDataPoint) => void
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const worker = getOrCreateWorker();
    const id = msgSeq++;

    // Allow up to 45s for initial Pyodide WASM download; once ready or on progress, enforce timeoutMs
    let timer = window.setTimeout(() => {
      terminateActiveWorker();
      reject(
        new Error(
          `Execution timed out after ${(timeoutMs / 1000).toFixed(1)}s and was terminated to prevent infinite loops.`
        )
      );
    }, Math.max(45000, timeoutMs));

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        terminateActiveWorker();
        reject(
          new Error(
            `Execution timed out after ${(timeoutMs / 1000).toFixed(1)}s and was terminated to prevent infinite loops.`
          )
        );
      }, timeoutMs);
    };

    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.id !== id) return;

      if (data.type === 'pyodide-ready') {
        resetTimer();
        return;
      }

      if (data.type === 'progress' && data.point) {
        resetTimer();
        if (onProgress) onProgress(data.point as EmpiricalDataPoint);
        return;
      }

      cleanup();
      if (data.ok) {
        resolve(data.result as T);
      } else {
        reject(new Error(data.error || 'Worker execution failed.'));
      }
    };

    const handleError = (err: ErrorEvent) => {
      cleanup();
      terminateActiveWorker();
      reject(new Error(err.message || 'Worker crashed during execution.'));
    };

    const cleanup = () => {
      window.clearTimeout(timer);
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);
    worker.postMessage({ id, ...payload });
  });
}

export function analyzeStaticInWorker(
  code: string,
  language: LabLanguage,
  timeoutMs = 15000
): Promise<StaticAnalysisResult> {
  return runWorkerTask<StaticAnalysisResult>(
    { action: 'analyze-static', code, language },
    timeoutMs
  );
}

export function runCustomInWorker(params: {
  code: string;
  language: LabLanguage;
  inputArg: unknown;
  targetArg: unknown;
  stdinText: string;
  instrumentOps: boolean;
  timeoutMs: number;
}): Promise<CustomRunResult> {
  return runWorkerTask<CustomRunResult>(
    {
      action: 'run-custom',
      code: params.code,
      language: params.language,
      inputArg: params.inputArg,
      targetArg: params.targetArg,
      stdinText: params.stdinText,
      instrumentOps: params.instrumentOps,
    },
    params.timeoutMs
  );
}

export function runBenchmarkInWorker(params: {
  code: string;
  language: LabLanguage;
  config: BenchmarkConfig;
  onProgress?: (point: EmpiricalDataPoint) => void;
}): Promise<{ points: EmpiricalDataPoint[] }> {
  return runWorkerTask<{ points: EmpiricalDataPoint[] }>(
    {
      action: 'run-benchmark',
      code: params.code,
      language: params.language,
      sizes: params.config.sizes,
      repetitions: params.config.repetitions,
      seed: params.config.seed,
      pattern: params.config.pattern,
      customGeneratorCode: params.config.customGeneratorCode,
      instrumentOps: params.config.instrumentOps,
    },
    params.config.timeoutMs,
    params.onProgress
  );
}

