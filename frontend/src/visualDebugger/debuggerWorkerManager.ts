import type {
  DebugSessionResult,
  InputParam,
  StaticAstPreview,
} from './types';

let worker: Worker | null = null;
let seq = 1;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./debuggerWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return worker;
}

export function terminateDebuggerWorker(): void {
  if (worker) {
    worker.terminate();
    worker = null;
  }
}

function postTask<T>(payload: Record<string, unknown>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const w = getWorker();
    const id = seq++;

    const timer = window.setTimeout(() => {
      terminateDebuggerWorker();
      reject(
        new Error(
          `Execution timed out after ${(timeoutMs / 1000).toFixed(1)}s and the worker was terminated.`
        )
      );
    }, timeoutMs);

    const onMessage = (ev: MessageEvent) => {
      if (!ev.data || ev.data.id !== id) return;
      cleanup();
      if (ev.data.ok) {
        resolve(ev.data.result as T);
      } else {
        reject(new Error(ev.data.error || 'Debugger worker failed.'));
      }
    };

    const onError = (err: ErrorEvent) => {
      cleanup();
      terminateDebuggerWorker();
      reject(new Error(err.message || 'Debugger worker crashed.'));
    };

    const cleanup = () => {
      window.clearTimeout(timer);
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
    };

    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    w.postMessage({ id, ...payload });
  });
}

export function parseAstInDebuggerWorker(
  code: string,
  language: 'python' | 'java' | 'cpp' = 'python',
  timeoutMs = 15000
): Promise<StaticAstPreview> {
  return postTask<StaticAstPreview>({ action: 'parse-ast', code, language }, timeoutMs);
}

export function runTracedInDebuggerWorker(params: {
  code: string;
  language?: 'python' | 'java' | 'cpp';
  entryPoint: string;
  params: InputParam[];
  stdinText: string;
  watches: string[];
  maxSteps?: number;
  timeoutMs?: number;
}): Promise<DebugSessionResult> {
  return postTask<DebugSessionResult>(
    {
      action: 'trace-execute',
      code: params.code,
      language: params.language ?? 'python',
      entryPoint: params.entryPoint,
      params: params.params,
      stdinText: params.stdinText,
      watches: params.watches,
      maxSteps: params.maxSteps ?? 1200,
    },
    params.timeoutMs ?? 20000
  );
}

