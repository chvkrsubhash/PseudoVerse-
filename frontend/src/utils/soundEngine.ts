import type { ExecutionStep } from '../engine/types';

const SOUND_STORAGE_KEY = 'pseudoverse_sound_enabled';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function getInitialSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return stored === null ? true : stored === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  peakGain = 0.055,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

/**
 * Maps an array value to a pleasant musical frequency (240 Hz - 760 Hz).
 */
function valueToFreq(step: ExecutionStep, idx: number | undefined): number {
  const arr = step.array;
  if (!arr || arr.length === 0 || idx === undefined || idx < 0 || idx >= arr.length) {
    return 440;
  }
  const val = arr[idx];
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const ratio = max > min ? (val - min) / (max - min) : 0.5;
  return 240 + ratio * 520;
}

/**
 * Plays a neat, non-intrusive synth sound for an algorithm execution step.
 */
export function playStepSound(step: ExecutionStep | undefined, enabled: boolean): void {
  if (!enabled || !step) return;

  const op = step.operation;

  if (op === 'complete') {
    // Crisp ascending major triad chime
    playTone(523.25, 110, 'triangle', 0.05, 0);
    playTone(659.25, 110, 'triangle', 0.05, 0.07);
    playTone(783.99, 160, 'triangle', 0.055, 0.14);
    return;
  }

  if (op === 'delete') {
    // Soft descending tone for backtrack / removal
    const freq = valueToFreq(step, step.modifiedIndices[0] ?? step.activeIndices[0]);
    playTone(Math.max(180, freq * 0.72), 95, 'sine', 0.045);
    return;
  }

  if (op === 'swap' || op === 'insert' || op === 'update') {
    const idx = step.modifiedIndices[0] ?? step.activeIndices[0] ?? step.comparedIndices[0];
    const freq = valueToFreq(step, idx);
    playTone(freq, 95, 'triangle', 0.055);
    return;
  }

  if (
    op === 'compare' ||
    op === 'visit' ||
    op === 'traverse' ||
    op === 'mark' ||
    op === 'partition'
  ) {
    const idx = step.comparedIndices[0] ?? step.activeIndices[0] ?? step.foundIndex;
    const freq = valueToFreq(step, idx);
    playTone(freq * 1.12, 75, 'sine', 0.042);
    return;
  }

  // init / default subtle click
  playTone(360, 55, 'sine', 0.025);
}
