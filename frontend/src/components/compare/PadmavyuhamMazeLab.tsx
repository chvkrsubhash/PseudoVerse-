import React, { useEffect, useMemo, useState } from 'react';
import { Flag, MapPin, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';

type CellPos = { r: number; c: number };

const ROWS = 15;
const COLS = 19;

/**
 * Generates a Padmavyuham-inspired concentric spiral labyrinth with braided cross-passages
 * so both DFS (picks a branch first) and BFS (shortest-path wavefront) diverge clearly.
 */
function buildPadmavyuhamGrid(): number[][] {
  // 1 = wall, 0 = open
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(1));

  // Carve concentric rings at even coordinates
  for (let layer = 0; layer < 4; layer++) {
    const top = layer * 2 + 1;
    const left = layer * 2 + 1;
    const bottom = ROWS - 1 - (layer * 2 + 1);
    const right = COLS - 1 - (layer * 2 + 1);
    if (top > bottom || left > right) break;

    for (let c = left; c <= right; c++) {
      grid[top][c] = 0;
      grid[bottom][c] = 0;
    }
    for (let r = top; r <= bottom; r++) {
      grid[r][left] = 0;
      grid[r][right] = 0;
    }
  }

  // Carve center sanctum
  const midR = Math.floor(ROWS / 2);
  const midC = Math.floor(COLS / 2);
  for (let r = midR - 1; r <= midR + 1; r++) {
    for (let c = midC - 1; c <= midC + 1; c++) {
      grid[r][c] = 0;
    }
  }

  // Open spiral gates + strategic cross-links between rings
  grid[2][midC] = 0;
  grid[4][midC + 2] = 0;
  grid[4][midC - 4] = 0;
  grid[6][midC] = 0;
  grid[midR][2] = 0;
  grid[midR][4] = 0;
  grid[midR][COLS - 3] = 0;
  grid[midR][COLS - 5] = 0;
  grid[ROWS - 3][midC] = 0;
  grid[ROWS - 5][midC - 2] = 0;
  grid[ROWS - 5][midC + 3] = 0;

  return grid;
}

/**
 * Generates a randomized braided maze (multiple paths) for DFS vs BFS comparison.
 */
function buildRandomMaze(): number[][] {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
  const dirs = [
    [-2, 0],
    [0, 2],
    [2, 0],
    [0, -2],
  ];

  const stack: CellPos[] = [{ r: 1, c: 1 }];
  grid[1][1] = 0;

  while (stack.length > 0) {
    const curr = stack[stack.length - 1];
    const neighbors: { nr: number; nc: number; wr: number; wc: number }[] = [];

    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      if (nr > 0 && nr < ROWS - 1 && nc > 0 && nc < COLS - 1 && grid[nr][nc] === 1) {
        neighbors.push({ nr, nc, wr: curr.r + dr / 2, wc: curr.c + dc / 2 });
      }
    }

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[pick.wr][pick.wc] = 0;
      grid[pick.nr][pick.nc] = 0;
      stack.push({ r: pick.nr, c: pick.nc });
    }
  }

  // Braid a few walls to create loops so BFS shortest path differs from DFS first path
  for (let i = 0; i < 16; i++) {
    const r = 1 + Math.floor(Math.random() * (ROWS - 2));
    const c = 1 + Math.floor(Math.random() * (COLS - 2));
    if (grid[r][c] === 1) {
      const openV = grid[r - 1]?.[c] === 0 && grid[r + 1]?.[c] === 0;
      const openH = grid[r]?.[c - 1] === 0 && grid[r]?.[c + 1] === 0;
      if (openV || openH) grid[r][c] = 0;
    }
  }

  return grid;
}

const keyOf = (r: number, c: number) => `${r},${c}`;

interface MazeTrace {
  visitedOrder: string[];
  path: string[];
}

function runDfsTrace(grid: number[][], start: CellPos, exit: CellPos): MazeTrace {
  const visited = new Set<string>();
  const visitedOrder: string[] = [];
  const parent = new Map<string, string | null>();
  // Picks east, south, west, north
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  const stack: CellPos[] = [start];
  const startKey = keyOf(start.r, start.c);
  parent.set(startKey, null);
  let found = false;

  while (stack.length > 0) {
    const curr = stack.pop()!;
    const k = keyOf(curr.r, curr.c);
    if (visited.has(k)) continue;
    visited.add(k);
    visitedOrder.push(k);

    if (curr.r === exit.r && curr.c === exit.c) {
      found = true;
      break;
    }

    // Push in reverse so East is popped first
    for (let i = dirs.length - 1; i >= 0; i--) {
      const nr = curr.r + dirs[i][0];
      const nc = curr.c + dirs[i][1];
      const nk = keyOf(nr, nc);
      if (
        nr >= 0 &&
        nr < ROWS &&
        nc >= 0 &&
        nc < COLS &&
        grid[nr][nc] === 0 &&
        !visited.has(nk)
      ) {
        if (!parent.has(nk)) parent.set(nk, k);
        stack.push({ r: nr, c: nc });
      }
    }
  }

  const path: string[] = [];
  if (found) {
    let cur: string | null = keyOf(exit.r, exit.c);
    while (cur) {
      path.push(cur);
      cur = parent.get(cur) ?? null;
    }
    path.reverse();
  }

  return { visitedOrder, path };
}

function runBfsTrace(grid: number[][], start: CellPos, exit: CellPos): MazeTrace {
  const startKey = keyOf(start.r, start.c);
  const visited = new Set<string>([startKey]);
  const visitedOrder: string[] = [];
  const parent = new Map<string, string | null>([[startKey, null]]);
  const queue: CellPos[] = [start];
  const dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  let found = false;

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const k = keyOf(curr.r, curr.c);
    visitedOrder.push(k);

    if (curr.r === exit.r && curr.c === exit.c) {
      found = true;
      break;
    }

    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      const nk = keyOf(nr, nc);
      if (
        nr >= 0 &&
        nr < ROWS &&
        nc >= 0 &&
        nc < COLS &&
        grid[nr][nc] === 0 &&
        !visited.has(nk)
      ) {
        visited.add(nk);
        parent.set(nk, k);
        queue.push({ r: nr, c: nc });
      }
    }
  }

  const path: string[] = [];
  if (found) {
    let cur: string | null = keyOf(exit.r, exit.c);
    while (cur) {
      path.push(cur);
      cur = parent.get(cur) ?? null;
    }
    path.reverse();
  }

  return { visitedOrder, path };
}

export const PadmavyuhamMazeLab: React.FC = () => {
  const [preset, setPreset] = useState<'padmavyuham' | 'random'>('padmavyuham');
  const [grid, setGrid] = useState<number[][]>(() => buildPadmavyuhamGrid());
  const [start, setStart] = useState<CellPos>({ r: 1, c: 1 });
  const [exit, setExit] = useState<CellPos>({ r: Math.floor(ROWS / 2), c: Math.floor(COLS / 2) });
  const [pickMode, setPickMode] = useState<'start' | 'exit'>('start');
  const [tick, setTick] = useState<number>(0);
  const [isRacing, setIsRacing] = useState<boolean>(false);

  const dfsTrace = useMemo(() => runDfsTrace(grid, start, exit), [grid, start, exit]);
  const bfsTrace = useMemo(() => runBfsTrace(grid, start, exit), [grid, start, exit]);

  const maxTicks = Math.max(dfsTrace.visitedOrder.length, bfsTrace.visitedOrder.length);

  useEffect(() => {
    if (!isRacing) return;
    if (tick >= maxTicks) {
      setIsRacing(false);
      return;
    }
    const timer = window.setInterval(() => {
      setTick((prev) => {
        if (prev >= maxTicks) {
          setIsRacing(false);
          return prev;
        }
        return prev + 1;
      });
    }, 35);
    return () => window.clearInterval(timer);
  }, [isRacing, tick, maxTicks]);

  const dfsVisitedSet = useMemo(
    () => new Set(dfsTrace.visitedOrder.slice(0, tick)),
    [dfsTrace.visitedOrder, tick]
  );
  const bfsVisitedSet = useMemo(
    () => new Set(bfsTrace.visitedOrder.slice(0, tick)),
    [bfsTrace.visitedOrder, tick]
  );

  const dfsDone = tick >= dfsTrace.visitedOrder.length;
  const bfsDone = tick >= bfsTrace.visitedOrder.length;

  const dfsPathSet = useMemo(
    () => (dfsDone ? new Set(dfsTrace.path) : new Set<string>()),
    [dfsDone, dfsTrace.path]
  );
  const bfsPathSet = useMemo(
    () => (bfsDone ? new Set(bfsTrace.path) : new Set<string>()),
    [bfsDone, bfsTrace.path]
  );

  const handleCellClick = (r: number, c: number) => {
    if (grid[r][c] === 1) return;
    setIsRacing(false);
    setTick(0);
    if (pickMode === 'start') {
      setStart({ r, c });
      setPickMode('exit');
    } else {
      setExit({ r, c });
      setPickMode('start');
    }
  };

  const handleLoadPreset = (kind: 'padmavyuham' | 'random') => {
    setIsRacing(false);
    setTick(0);
    setPreset(kind);
    if (kind === 'padmavyuham') {
      setGrid(buildPadmavyuhamGrid());
      setStart({ r: 1, c: 1 });
      setExit({ r: Math.floor(ROWS / 2), c: Math.floor(COLS / 2) });
    } else {
      setGrid(buildRandomMaze());
      setStart({ r: 1, c: 1 });
      setExit({ r: ROWS - 2, c: COLS - 2 });
    }
  };

  const renderMaze = (
    mode: 'dfs' | 'bfs',
    visitedSet: Set<string>,
    pathSet: Set<string>,
    currentKey: string | undefined
  ) => {
    const isDfs = mode === 'dfs';
    return (
      <div
        className="grid gap-[2px] rounded-lg border border-slate-200 bg-slate-100 p-2 dark:border-slate-800 dark:bg-slate-950"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const k = keyOf(r, c);
            const isStart = r === start.r && c === start.c;
            const isExit = r === exit.r && c === exit.c;
            const isPath = pathSet.has(k);
            const isVisited = visitedSet.has(k);
            const isHead = k === currentKey;

            let bg =
              cell === 1
                ? 'bg-slate-400 dark:bg-slate-700'
                : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800';
            if (isPath) {
              bg = isDfs ? 'bg-amber-500' : 'bg-[#2563EB]';
            } else if (isHead) {
              bg = isDfs ? 'bg-amber-400' : 'bg-sky-400';
            } else if (isVisited) {
              bg = isDfs ? 'bg-amber-200 dark:bg-amber-500/30' : 'bg-sky-200 dark:bg-sky-500/30';
            }

            return (
              <button
                key={`${mode}-${k}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                disabled={cell === 1}
                aria-label={cell === 1 ? 'Wall' : `Cell ${r},${c}`}
                className={`relative flex aspect-square items-center justify-center rounded-[2px] transition-colors ${bg}`}
              >
                {isStart && <MapPin className="h-3 w-3 text-emerald-700 dark:text-white drop-shadow" />}
                {isExit && <Flag className="h-3 w-3 text-rose-600 dark:text-emerald-300 drop-shadow" />}
              </button>
            );
          })
        )}
      </div>
    );
  };

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-[#172B4D] dark:text-white">
            DFS vs BFS in Padmavyuham (Maze)
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Why BFS finds the shortest way through a Padmavyuham labyrinth and DFS finds the first
            one.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleLoadPreset('padmavyuham')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                preset === 'padmavyuham'
                  ? 'bg-white text-[#2563EB] shadow-xs font-semibold dark:bg-slate-700 dark:text-sky-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Padmavyuham
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('random')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                preset === 'random'
                  ? 'bg-white text-[#2563EB] shadow-xs font-semibold dark:bg-slate-700 dark:text-sky-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Random Maze
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleLoadPreset('random')}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>New Maze</span>
          </button>
        </div>
      </div>

      {/* Prompt + Race CTA */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {pickMode === 'start'
            ? 'Tap an open cell for the start, then one for the exit'
            : 'Now tap an open cell for the exit'}
        </span>
        <button
          type="button"
          onClick={() => {
            if (tick >= maxTicks) setTick(0);
            setIsRacing((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 rounded bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          {isRacing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isRacing ? 'Pause' : 'Race'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setIsRacing(false);
            setTick(0);
          }}
          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Side-by-side Mazes */}
      <div className="mt-4 grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        {/* DFS */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded border border-amber-500/40 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                DEPTH-FIRST
              </span>
              <span className="font-semibold text-slate-700 dark:text-amber-200">
                Two ways, picks east
              </span>
            </div>
            <span className="font-mono text-amber-600 dark:text-amber-400">O(V+E)</span>
          </div>

          {renderMaze(
            'dfs',
            dfsVisitedSet,
            dfsPathSet,
            dfsTrace.visitedOrder[Math.min(tick, dfsTrace.visitedOrder.length) - 1]
          )}

          <div className="mt-3 text-center">
            <div className="text-[10px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
              DFS Path Steps
            </div>
            <div className="font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
              {dfsDone ? Math.max(0, dfsTrace.path.length - 1) : dfsVisitedSet.size}
            </div>
            <div className="text-[11px] text-slate-500">
              {dfsDone
                ? `Visited ${dfsTrace.visitedOrder.length} cells · Path length ${Math.max(0, dfsTrace.path.length - 1)}`
                : 'Exploring first branch...'}
            </div>
          </div>
        </div>

        {/* VS Divider */}
        <div className="flex flex-col items-center justify-center">
          <div className="hidden h-24 w-px bg-slate-200 lg:block dark:bg-slate-800" />
          <span className="my-2 font-mono text-xs font-bold tracking-widest text-slate-400 uppercase">
            vs
          </span>
          <div className="hidden h-24 w-px bg-slate-200 lg:block dark:bg-slate-800" />
        </div>

        {/* BFS */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="rounded border border-blue-500/40 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2563EB] dark:bg-sky-500/15 dark:text-sky-300">
                BREADTH-FIRST
              </span>
              <span className="font-semibold text-slate-700 dark:text-sky-200">
                Every way at once
              </span>
            </div>
            <span className="font-mono text-[#2563EB] dark:text-sky-400">O(V+E)</span>
          </div>

          {renderMaze(
            'bfs',
            bfsVisitedSet,
            bfsPathSet,
            bfsTrace.visitedOrder[Math.min(tick, bfsTrace.visitedOrder.length) - 1]
          )}

          <div className="mt-3 text-center">
            <div className="text-[10px] font-bold tracking-wider text-[#2563EB] uppercase dark:text-sky-400">
              BFS Path Steps
            </div>
            <div className="font-mono text-2xl font-bold text-[#2563EB] dark:text-sky-400">
              {bfsDone ? Math.max(0, bfsTrace.path.length - 1) : bfsVisitedSet.size}
            </div>
            <div className="text-[11px] text-slate-500">
              {bfsDone
                ? `Visited ${bfsTrace.visitedOrder.length} cells · Shortest path ${Math.max(0, bfsTrace.path.length - 1)}`
                : 'Expanding wavefront...'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

