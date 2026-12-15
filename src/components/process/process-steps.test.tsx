import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { ProcessSteps } from './process-steps';

/** jsdom has no IntersectionObserver: a test reports which steps are in view. */
class FakeObserver {
  static latest: FakeObserver | null = null;
  targets: Element[] = [];

  constructor(private readonly callback: IntersectionObserverCallback) {
    FakeObserver.latest = this;
  }

  observe(target: Element) {
    this.targets.push(target);
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }

  report(inView: number[]) {
    const entries = this.targets.map(
      (target, index) => ({ target, isIntersecting: inView.includes(index) }) as unknown as IntersectionObserverEntry
    );
    act(() => this.callback(entries, this as unknown as IntersectionObserver));
  }
}

const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

beforeEach(() => {
  FakeObserver.latest = null;
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  // Motion allowed: no reduced-motion preference.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query === '(prefers-reduced-motion: no-preference)',
      media: query,
      addEventListener() {},
      removeEventListener() {}
    })
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  else Reflect.deleteProperty(window, 'matchMedia');
});

const list = () => screen.getByRole('list');
const litStates = () => screen.getAllByRole('listitem').map((step) => step.dataset.lit);

describe('ProcessSteps', () => {
  it('keeps every step lit until the observer first reports, then dims only those out of view', () => {
    render(<ProcessSteps />);

    // Motion is allowed, but nothing is known about the viewport yet.
    expect(list()).toHaveAttribute('data-armed', 'false');
    expect(litStates()).toEqual(['true', 'true', 'true', 'true']);

    // Opened on #proceso: the first two steps are already in view.
    FakeObserver.latest!.report([0, 1]);
    expect(list()).toHaveAttribute('data-armed', 'true');
    expect(litStates()).toEqual(['true', 'true', 'false', 'false']);
  });

  it('a step coming into view lights the ones before it', () => {
    render(<ProcessSteps />);
    FakeObserver.latest!.report([]);
    expect(litStates()).toEqual(['false', 'false', 'false', 'false']);

    FakeObserver.latest!.report([2]);
    expect(litStates()).toEqual(['true', 'true', 'true', 'false']);
  });
});
