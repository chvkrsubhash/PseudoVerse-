import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { PlaybackSpeed } from '../../hooks/usePlayback';
import { useUser } from '../../context/UserContext';

interface PlaybackControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRestart: () => void;
  onJumpToStart: () => void;
  onJumpToEnd: () => void;
  onSeek: (step: number) => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  large?: boolean;
}

const SPEEDS: PlaybackSpeed[] = [0.25, 0.5, 1, 1.5, 2, 4];

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPlayPause,
  onNext,
  onPrev,
  onRestart,
  onJumpToStart,
  onJumpToEnd,
  onSeek,
  onSpeedChange,
  soundEnabled = true,
  onToggleSound,
  large = false,
}) => {
  const { t } = useUser();
  const maxIndex = Math.max(0, totalSteps - 1);
  const btnPadding = large ? 'p-2.5' : 'p-1.5';
  const iconSize = large ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className="flex flex-col gap-2 border-t border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Playback Buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onJumpToStart}
            disabled={currentStep <= 0}
            className={`${btnPadding} rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
            title="Jump to beginning (Home)"
            aria-label="Jump to beginning"
          >
            <SkipBack className={iconSize} />
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={currentStep <= 0}
            className={`${btnPadding} rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
            title="Previous step (Left Arrow)"
            aria-label="Previous step"
          >
            <ChevronLeft className={iconSize} />
          </button>

          <button
            type="button"
            onClick={onPlayPause}
            disabled={totalSteps <= 1}
            className={`${
              large ? 'px-4 py-2.5' : 'px-3 py-1.5'
            } flex items-center gap-1.5 rounded-md bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40`}
            title="Play / Pause (Space)"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className={iconSize} /> : <Play className={iconSize} />}
            <span>{isPlaying ? t.pause : t.play}</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={currentStep >= maxIndex}
            className={`${btnPadding} rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
            title="Next step (Right Arrow)"
            aria-label="Next step"
          >
            <ChevronRight className={iconSize} />
          </button>

          <button
            type="button"
            onClick={onJumpToEnd}
            disabled={currentStep >= maxIndex}
            className={`${btnPadding} rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
            title="Jump to end (End)"
            aria-label="Jump to end"
          >
            <SkipForward className={iconSize} />
          </button>

          <button
            type="button"
            onClick={onRestart}
            disabled={totalSteps <= 1}
            className={`${btnPadding} ml-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
            title="Restart animation"
            aria-label="Restart"
          >
            <RotateCcw className={iconSize} />
          </button>
        </div>

        {/* Timeline Scrubber */}
        <div className="flex min-w-[180px] flex-1 items-center gap-3">
          <input
            type="range"
            min={0}
            max={maxIndex}
            value={currentStep}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Execution timeline scrubber"
            className="h-1.5 w-full cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Step Counter & Speed Selector */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
            {t.step} <strong>{currentStep + 1}</strong> / {totalSteps}
          </span>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="speed-select"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              {t.speed}
            </label>
            <select
              id="speed-select"
              value={speed}
              onChange={(e) => onSpeedChange(Number(e.target.value) as PlaybackSpeed)}
              className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s}x
                </option>
              ))}
            </select>
          </div>

          {onToggleSound && (
            <button
              type="button"
              onClick={onToggleSound}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium transition-colors ${
                soundEnabled
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}
              title={soundEnabled ? 'Mute step sound' : 'Unmute step sound'}
              aria-label={soundEnabled ? 'Mute step sound' : 'Unmute step sound'}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
