import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePlayback } from '../usePlayback';

describe('usePlayback hook', () => {
  it('supports next, prev, jumpToStart, jumpToEnd, and seekTo', () => {
    const { result } = renderHook(() =>
      usePlayback({ totalSteps: 10, baseIntervalMs: 500 })
    );

    expect(result.current.currentStep).toBe(0);

    act(() => result.current.nextStep());
    expect(result.current.currentStep).toBe(1);

    act(() => result.current.prevStep());
    expect(result.current.currentStep).toBe(0);

    // Should not go below 0
    act(() => result.current.prevStep());
    expect(result.current.currentStep).toBe(0);

    act(() => result.current.seekTo(6));
    expect(result.current.currentStep).toBe(6);

    act(() => result.current.jumpToEnd());
    expect(result.current.currentStep).toBe(9);

    // Should not exceed maxIndex
    act(() => result.current.nextStep());
    expect(result.current.currentStep).toBe(9);

    act(() => result.current.jumpToStart());
    expect(result.current.currentStep).toBe(0);
  });
});

