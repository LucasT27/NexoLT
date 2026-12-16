import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { TypedKicker } from './typed-kicker';

const WORDS = ['uno', 'dos'] as const;

function typed(container: HTMLElement) {
  return container.querySelector('.hero__typed')?.textContent;
}

describe('TypedKicker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with the first word whole, and gives screen readers every word', () => {
    const { container } = render(<TypedKicker words={WORDS} running={false} />);
    expect(typed(container)).toBe('uno');
    expect(container.querySelector('.hero__typed')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.visually-hidden')).toHaveTextContent('uno, dos');
  });

  it('holds, erases and types the next word while running', () => {
    const { container } = render(<TypedKicker words={WORDS} running />);
    // Hold, then the first letter goes.
    act(() => {
      vi.advanceTimersByTime(1800);
    });
    act(() => {
      vi.advanceTimersByTime(35);
    });
    expect(typed(container)).toBe('un');
    // Erase the rest, pause, then type "dos" one letter at a time.
    for (let step = 0; step < 2; step += 1) {
      act(() => {
        vi.advanceTimersByTime(35);
      });
    }
    expect(typed(container)).toBe('');
    act(() => {
      vi.advanceTimersByTime(300);
    });
    for (let step = 0; step < 3; step += 1) {
      act(() => {
        vi.advanceTimersByTime(70);
      });
    }
    expect(typed(container)).toBe('dos');
  });

  it('stays still while stopped, and completes a half-typed word when it stops', () => {
    const { container, rerender } = render(<TypedKicker words={WORDS} running={false} />);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(typed(container)).toBe('uno');

    rerender(<TypedKicker words={WORDS} running />);
    act(() => {
      vi.advanceTimersByTime(1800);
    });
    act(() => {
      vi.advanceTimersByTime(35);
    });
    expect(typed(container)).toBe('un');
    rerender(<TypedKicker words={WORDS} running={false} />);
    expect(typed(container)).toBe('uno');
  });
});
