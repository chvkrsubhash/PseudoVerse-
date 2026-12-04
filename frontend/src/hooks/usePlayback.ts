import { useCallback, useEffect, useRef, useState } from 'react';

export type PlaybackSpeed = 0.25 | 0.5 | 1 | 1.5 | 2 | 4;

interface UsePlaybackOptions {
  totalSteps: number;
  baseIntervalMs?: number;
  onComplete?: () => void;
  enableKeyboard?: boolean;
}

export function usePlayback({
  totalSteps,
  baseIntervalMs = 1200,
  onComplete,
  enableKeyboard = false,
}: UsePlaybackOptions) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const currentStepRef = useRef(currentStep);
  currentStepRef.current = currentStep;

  const maxIndex = Math.max(0, totalSteps - 1);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Reset to step 0 whenever totalSteps changes (e.g., new input or algorithm)
  useEffect(() => {
    stopAnimation();
    setIsPlaying(false);
    setCurrentStep(0);
  }, [totalSteps, stopAnimation]);

  const pause = useCallback(() => {
    stopAnimation();
    setIsPlaying(false);
  }, [stopAnimation]);

  const play = useCallback(() => {
    if (totalSteps <= 1) return;
    if (currentStepRef.current >= maxIndex) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  }, [maxIndex, totalSteps]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const nextStep = useCallback(() => {
    pause();
    setCurrentStep((prev) => Math.min(maxIndex, prev + 1));
  }, [maxIndex, pause]);

  const prevStep = useCallback(() => {
    pause();
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, [pause]);

  const jumpToStart = useCallback(() => {
    pause();
    setCurrentStep(0);
  }, [pause]);

  const jumpToEnd = useCallback(() => {
    pause();
    setCurrentStep(maxIndex);
  }, [maxIndex, pause]);

  const restart = useCallback(() => {
    stopAnimation();
    setCurrentStep(0);
    if (totalSteps > 1) {
      lastTickRef.current = performance.now();
      setIsPlaying(true);
    }
  }, [stopAnimation, totalSteps]);

  const seekTo = useCallback(
    (stepIndex: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, stepIndex));
      setCurrentStep(clamped);
    },
    [maxIndex]
  );

  // RequestAnimationFrame loop for smooth, synchronized playback
  useEffect(() => {
    if (!isPlaying) {
      stopAnimation();
      return;
    }

    lastTickRef.current = performance.now();
    const interval = baseIntervalMs / speed;

    const tick = (now: number) => {
      if (now - lastTickRef.current >= interval) {
        lastTickRef.current = now;
        setCurrentStep((prev) => {
          if (prev >= maxIndex) {
            setIsPlaying(false);
            onComplete?.();
            return maxIndex;
          }
          const next = prev + 1;
          if (next >= maxIndex) {
            setIsPlaying(false);
            onComplete?.();
          }
          return next;
        });
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return stopAnimation;
  }, [isPlaying, speed, baseIntervalMs, maxIndex, stopAnimation, onComplete]);

  // Accessible keyboard navigation
  useEffect(() => {
    if (!enableKeyboard) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        nextStep();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      } else if (e.code === 'Home') {
        e.preventDefault();
        jumpToStart();
      } else if (e.code === 'End') {
        e.preventDefault();
        jumpToEnd();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboard, togglePlay, nextStep, prevStep, jumpToStart, jumpToEnd]);

  return {
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    play,
    pause,
    togglePlay,
    nextStep,
    prevStep,
    jumpToStart,
    jumpToEnd,
    restart,
    seekTo,
  };
}
