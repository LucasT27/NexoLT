import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { processSteps } from '@/content/site';
import { ProcessSteps } from './process-steps';

type Callback = (entries: Array<{ isIntersecting: boolean }>) => void;

const observers: Array<{ callback: Callback; options?: IntersectionObserverInit; disconnect: ReturnType<typeof vi.fn> }> = [];

/** An IntersectionObserver that reports every observed card as intersecting. */
function mockIntersectionObserver(intersecting: boolean) {
  class MockObserver {
    disconnect = vi.fn();
    constructor(
      private callback: Callback,
      options?: IntersectionObserverInit
    ) {
      observers.push({ callback, options, disconnect: this.disconnect });
    }
    observe() {
      this.callback([{ isIntersecting: intersecting }]);
    }
    unobserve() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal('IntersectionObserver', MockObserver);
}

function mockMatchMedia(reduced: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reduced : false,
    media: query,
    addEventListener() {},
    removeEventListener() {}
  }));
}

beforeEach(() => {
  observers.length = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProcessSteps', () => {
  it('numbers the four steps in order, with the number hidden from screen readers', () => {
    const { container } = render(<ProcessSteps />);
    const list = container.querySelector('ol.steps') as HTMLElement;
    expect(list).not.toBeNull();

    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)).toEqual([
      'Diagnóstico',
      'Diseño',
      'Desarrollo',
      'Acompañamiento'
    ]);
    processSteps.forEach((step, index) => expect(within(items[index]).getByText(step.text)).toBeInTheDocument());

    const number = items[0].querySelector('.step__number');
    expect(number).toHaveTextContent('01');
    expect(number).toHaveAttribute('aria-hidden', 'true');
  });

  it('gives each card its own decorative drawing and beam', () => {
    const { container } = render(<ProcessSteps />);
    const items = Array.from(container.querySelectorAll('li.step'));
    expect(items).toHaveLength(4);

    const drawings = items.map((item) => item.querySelector('svg.step__art'));
    drawings.forEach((svg) => {
      expect(svg).not.toBeNull();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect((svg as Element).querySelectorAll('*').length).toBeLessThan(40);
    });
    // Different per step.
    expect(new Set(drawings.map((svg) => (svg as Element).innerHTML)).size).toBe(4);
    items.forEach((item) => expect(item.querySelector('.step__beam')).toHaveAttribute('aria-hidden', 'true'));
    // The stagger is set on each card itself.
    expect(items.map((item) => (item as HTMLElement).style.getPropertyValue('--step-delay'))).toEqual(['0ms', '120ms', '240ms', '360ms']);
  });

  it('stays lit and static without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    mockMatchMedia(false);
    const { container } = render(<ProcessSteps />);
    container.querySelectorAll('li.step').forEach((item) => {
      expect(item).not.toHaveAttribute('data-armed');
      expect(item).not.toHaveAttribute('data-lit');
    });
  });

  it('stays lit and static with reduced motion', () => {
    mockIntersectionObserver(true);
    mockMatchMedia(true);
    const { container } = render(<ProcessSteps />);
    container.querySelectorAll('li.step').forEach((item) => {
      expect(item).not.toHaveAttribute('data-armed');
      expect(item).not.toHaveAttribute('data-lit');
    });
    expect(observers).toHaveLength(0);
  });

  it('arms the cards and keeps them dark until they cross the middle band', () => {
    mockIntersectionObserver(false);
    mockMatchMedia(false);
    const { container } = render(<ProcessSteps />);
    container.querySelectorAll('li.step').forEach((item) => {
      expect(item).toHaveAttribute('data-armed', 'true');
      expect(item).not.toHaveAttribute('data-lit');
    });
    expect(observers[0].options).toMatchObject({ rootMargin: '-30% 0px -30% 0px', threshold: 0 });
  });

  it('lights each card when it intersects, then stops watching it', () => {
    mockIntersectionObserver(true);
    mockMatchMedia(false);
    const { container } = render(<ProcessSteps />);
    container.querySelectorAll('li.step').forEach((item) => {
      expect(item).toHaveAttribute('data-armed', 'true');
      expect(item).toHaveAttribute('data-lit', 'true');
    });
    expect(observers).toHaveLength(4);
    observers.forEach((observer) => expect(observer.disconnect).toHaveBeenCalled());
  });

  it('disconnects the observers on unmount', () => {
    mockIntersectionObserver(false);
    mockMatchMedia(false);
    const { unmount } = render(<ProcessSteps />);
    observers.forEach((observer) => expect(observer.disconnect).not.toHaveBeenCalled());
    unmount();
    expect(observers).toHaveLength(4);
    observers.forEach((observer) => expect(observer.disconnect).toHaveBeenCalled());
  });
});
