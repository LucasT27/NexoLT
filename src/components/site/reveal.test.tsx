import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Reveal } from './reveal';

type Callback = (entries: { isIntersecting: boolean }[]) => void;

let callback: Callback | undefined;
const disconnect = vi.fn();

function motion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: !reduce && query.includes('no-preference'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }))
  );
}

function observer() {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: Callback) {
        callback = cb;
      }
      observe = vi.fn();
      disconnect = disconnect;
    }
  );
}

/** Where the box sits, from the top of the viewport. */
function top(value: number) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: value } as DOMRect);
  vi.stubGlobal('innerHeight', 800);
}

beforeEach(() => {
  callback = undefined;
  disconnect.mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Reveal', () => {
  it('leaves content visible when IntersectionObserver is missing', () => {
    motion(false);
    vi.stubGlobal('IntersectionObserver', undefined);
    top(1200);
    render(<Reveal>Contenido</Reveal>);
    expect(screen.getByText('Contenido')).not.toHaveAttribute('data-reveal');
  });

  it('never hides anything with reduced motion', () => {
    motion(true);
    observer();
    top(1200);
    render(<Reveal>Contenido</Reveal>);
    expect(screen.getByText('Contenido')).not.toHaveAttribute('data-reveal');
  });

  it('does not hide content already on screen at mount', () => {
    motion(false);
    observer();
    top(100);
    render(<Reveal>Contenido</Reveal>);
    expect(screen.getByText('Contenido')).not.toHaveAttribute('data-reveal');
  });

  it('hides content below the fold, then shows it when it scrolls in', () => {
    motion(false);
    observer();
    top(1200);
    render(<Reveal className="extra">Contenido</Reveal>);
    const box = screen.getByText('Contenido');
    expect(box).toHaveAttribute('data-reveal', 'hidden');
    expect(box).toHaveClass('reveal', 'extra');
    act(() => callback?.([{ isIntersecting: true }]));
    expect(box).toHaveAttribute('data-reveal', 'shown');
    expect(disconnect).toHaveBeenCalled();
  });
});
