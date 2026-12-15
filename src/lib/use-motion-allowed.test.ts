import { afterEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useMotionAllowed } from './use-motion-allowed';

type Listener = () => void;

// jsdom ships its own matchMedia; each test replaces it and afterEach puts it back.
const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

function setMatchMedia(value: unknown) {
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value });
}

function stubMatchMedia(noPreference: boolean) {
  const listeners = new Set<Listener>();
  const mql = {
    matches: noPreference,
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener)
  };
  setMatchMedia((query: string) => {
    expect(query).toBe('(prefers-reduced-motion: no-preference)');
    return mql;
  });
  return {
    set(value: boolean) {
      mql.matches = value;
      listeners.forEach((listener) => listener());
    },
    listenerCount: () => listeners.size
  };
}

describe('useMotionAllowed', () => {
  afterEach(() => {
    if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    else Reflect.deleteProperty(window, 'matchMedia');
  });

  it('allows motion when the visitor has no reduced-motion preference', () => {
    stubMatchMedia(true);
    const { result } = renderHook(() => useMotionAllowed());
    expect(result.current).toBe(true);
  });

  it('stays still when the visitor prefers reduced motion', () => {
    stubMatchMedia(false);
    const { result } = renderHook(() => useMotionAllowed());
    expect(result.current).toBe(false);
  });

  it('follows a preference change and stops listening on unmount', () => {
    const media = stubMatchMedia(true);
    const { result, unmount } = renderHook(() => useMotionAllowed());
    act(() => media.set(false));
    expect(result.current).toBe(false);
    unmount();
    expect(media.listenerCount()).toBe(0);
  });

  it('works with the older addListener API (Safari before 14)', () => {
    const listeners = new Set<Listener>();
    const mql = {
      matches: true,
      addListener: (listener: Listener) => listeners.add(listener),
      removeListener: (listener: Listener) => listeners.delete(listener)
    };
    setMatchMedia(() => mql);
    const { result, unmount } = renderHook(() => useMotionAllowed());
    expect(result.current).toBe(true);
    act(() => {
      mql.matches = false;
      listeners.forEach((listener) => listener());
    });
    expect(result.current).toBe(false);
    unmount();
    expect(listeners.size).toBe(0);
  });

  it('stays still where matchMedia is not available', () => {
    setMatchMedia(undefined);
    const { result } = renderHook(() => useMotionAllowed());
    expect(result.current).toBe(false);
  });
});
