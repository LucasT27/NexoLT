import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { Screenshot } from '@/content/projects';
import { autoScrollDuration, scrollPositionAt } from './auto-scroll';
import { BrowserFrame, PhoneFrame } from './device-frames';
import { ScrollScreen } from './scroll-screen';

const shot: Screenshot = { src: '/projects/demo/desktop.webp', width: 1440, height: 6000 };
const label = 'Captura de Demo en compu';

// jsdom ships its own matchMedia; each test replaces it and afterEach puts it back.
const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

function stubReducedMotion(reduce: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches:
        (query === '(prefers-reduced-motion: reduce)' && reduce) ||
        (query === '(prefers-reduced-motion: no-preference)' && !reduce),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {}
    })
  });
}

/** A frame queue in place of the browser's: frames run only when a test says so. */
function stubFrames() {
  let callbacks = new Map<number, FrameRequestCallback>();
  let nextId = 1;
  const request = vi.fn((callback: FrameRequestCallback) => {
    callbacks.set(nextId, callback);
    return nextId++;
  });
  const cancel = vi.fn((id: number) => {
    callbacks.delete(id);
  });
  vi.stubGlobal('requestAnimationFrame', request);
  vi.stubGlobal('cancelAnimationFrame', cancel);
  return {
    request,
    cancel,
    pending: () => callbacks.size,
    run(time: number) {
      const due = [...callbacks.values()];
      callbacks = new Map();
      due.forEach((callback) => callback(time));
    }
  };
}

/** jsdom lays nothing out: give the screen its geometry and a working scrollTop. */
function renderScreen({ scrollHeight, clientHeight }: { scrollHeight: number; clientHeight: number }) {
  const view = render(<ScrollScreen shot={shot} label={label} sizes="(min-width: 1024px) 50vw, 100vw" />);
  const region = screen.getByRole('region', { name: label });
  let top = 0;
  Object.defineProperties(region, {
    scrollHeight: { configurable: true, value: scrollHeight },
    clientHeight: { configurable: true, value: clientHeight },
    scrollTop: {
      configurable: true,
      get: () => top,
      set: (value: number) => {
        top = value;
      }
    }
  });
  const scrollTo = vi.fn();
  region.scrollTo = scrollTo as typeof region.scrollTo;
  return { ...view, region, scrollTo };
}

const tall = { scrollHeight: 1400, clientHeight: 500 };

describe('auto-scroll timing', () => {
  it('autoScrollDuration is proportional and never negative', () => {
    expect(autoScrollDuration(900)).toBe(2000);
    expect(autoScrollDuration(0)).toBe(0);
    expect(autoScrollDuration(-50)).toBe(0);
  });

  it('scrollPositionAt moves linearly and clamps', () => {
    expect(scrollPositionAt(1000, 0, 900, 2000)).toBe(450);
    expect(scrollPositionAt(5000, 0, 900, 2000)).toBe(900);
    expect(scrollPositionAt(10, 0, 900, 0)).toBe(900);
  });
});

describe('ScrollScreen', () => {
  beforeEach(() => stubReducedMotion(false));

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    else Reflect.deleteProperty(window, 'matchMedia');
  });

  it('names the screen and lets the keyboard reach it', () => {
    renderScreen(tall);
    const region = screen.getByRole('region', { name: 'Captura de Demo en compu' });
    expect(region.tabIndex).toBe(0);
  });

  it('holds the screenshot as a lazy, decorative image at its own size', () => {
    const { region } = renderScreen(tall);
    const img = region.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('width', '1440');
    expect(img).toHaveAttribute('height', '6000');
    expect(img).toHaveAttribute('sizes', '(min-width: 1024px) 50vw, 100vw');
  });

  it('scrolls to the bottom under the mouse and back to the top when it leaves', () => {
    const frames = stubFrames();
    const { region, scrollTo } = renderScreen(tall);

    fireEvent.pointerEnter(region, { pointerType: 'mouse' });
    expect(frames.request).toHaveBeenCalledTimes(1);

    // 900 px to travel at 450 px/s: two seconds from the first frame.
    frames.run(100);
    expect(region.scrollTop).toBe(0);
    frames.run(1100);
    expect(region.scrollTop).toBe(450);
    frames.run(2100);
    expect(region.scrollTop).toBe(900);
    expect(frames.pending()).toBe(0);

    fireEvent.pointerLeave(region, { pointerType: 'mouse' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('hands control back on wheel, key or press during the scroll, and stops on unmount', () => {
    const takeovers = [
      (el: HTMLElement) => fireEvent.wheel(el, { deltaY: 40 }),
      (el: HTMLElement) => fireEvent.keyDown(el, { key: 'Escape' }),
      (el: HTMLElement) => fireEvent.pointerDown(el, { pointerType: 'mouse' })
    ];
    for (const takeover of takeovers) {
      const frames = stubFrames();
      const { region, unmount } = renderScreen(tall);
      fireEvent.pointerEnter(region, { pointerType: 'mouse' });
      frames.run(0);
      frames.run(500);
      expect(region.scrollTop).toBe(225);

      takeover(region);
      expect(frames.pending()).toBe(0);
      frames.run(1000);
      expect(region.scrollTop).toBe(225);
      unmount();
    }

    const frames = stubFrames();
    const { region, unmount } = renderScreen(tall);
    fireEvent.pointerEnter(region, { pointerType: 'mouse' });
    unmount();
    expect(frames.cancel).toHaveBeenCalled();
    expect(frames.pending()).toBe(0);
  });

  it('does not auto-scroll for touch', () => {
    const frames = stubFrames();
    const { region } = renderScreen(tall);
    fireEvent.pointerEnter(region, { pointerType: 'touch' });
    expect(frames.request).not.toHaveBeenCalled();
  });

  it('leaves a screen scrolled by the finger where the finger left it', () => {
    stubFrames();
    const { region, scrollTo } = renderScreen(tall);
    fireEvent.pointerEnter(region, { pointerType: 'touch' });
    region.scrollTop = 600;
    // A touch pan ends with pointercancel, then pointerleave.
    fireEvent.pointerLeave(region, { pointerType: 'touch' });
    expect(scrollTo).not.toHaveBeenCalled();
    expect(region.scrollTop).toBe(600);
  });

  it('scrolls with the arrow, page, Home and End keys, and leaves other keys alone', () => {
    stubFrames();
    const { region } = renderScreen(tall);
    expect(fireEvent.keyDown(region, { key: 'ArrowDown' })).toBe(false);
    expect(region.scrollTop).toBe(60);
    fireEvent.keyDown(region, { key: 'End' });
    expect(region.scrollTop).toBe(900);
    fireEvent.keyDown(region, { key: 'PageUp' });
    expect(region.scrollTop).toBe(450);
    fireEvent.keyDown(region, { key: 'ArrowUp' });
    expect(region.scrollTop).toBe(390);
    fireEvent.keyDown(region, { key: 'Home' });
    expect(region.scrollTop).toBe(0);
    fireEvent.keyDown(region, { key: 'ArrowUp' });
    expect(region.scrollTop).toBe(0);
    // Tab and the rest go on as usual.
    expect(fireEvent.keyDown(region, { key: 'Tab' })).toBe(true);
  });

  it('a tap runs the screen down, a second tap stops it, and at the bottom a tap brings it back up', () => {
    const frames = stubFrames();
    const { region, scrollTo } = renderScreen(tall);
    const tap = () => {
      fireEvent.pointerDown(region, { pointerType: 'touch' });
      fireEvent.click(region);
    };

    tap();
    expect(frames.request).toHaveBeenCalledTimes(1);
    frames.run(0);
    frames.run(500);
    expect(region.scrollTop).toBe(225);

    tap();
    expect(frames.pending()).toBe(0);
    expect(region.scrollTop).toBe(225);

    region.scrollTop = 900;
    tap();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('a mouse click adds nothing to the hover run', () => {
    const frames = stubFrames();
    const { region } = renderScreen(tall);
    fireEvent.pointerDown(region, { pointerType: 'mouse' });
    fireEvent.click(region);
    expect(frames.request).not.toHaveBeenCalled();
  });

  it('with reduced motion a tap jumps one screen instead of running', () => {
    stubReducedMotion(true);
    const frames = stubFrames();
    const { region } = renderScreen(tall);
    fireEvent.pointerDown(region, { pointerType: 'touch' });
    fireEvent.click(region);
    expect(frames.request).not.toHaveBeenCalled();
    expect(region.scrollTop).toBe(500);
  });

  it('does not auto-scroll when there is nothing to scroll', () => {
    const frames = stubFrames();
    const { region, scrollTo } = renderScreen({ scrollHeight: 500, clientHeight: 500 });
    expect(() => fireEvent.pointerEnter(region, { pointerType: 'mouse' })).not.toThrow();
    expect(frames.request).not.toHaveBeenCalled();
    expect(region.scrollTop).toBe(0);
    fireEvent.pointerLeave(region, { pointerType: 'mouse' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('does not auto-scroll with reduced motion', () => {
    stubReducedMotion(true);
    expect(window.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
    const frames = stubFrames();
    const { region, scrollTo } = renderScreen(tall);
    fireEvent.pointerEnter(region, { pointerType: 'mouse' });
    expect(frames.request).not.toHaveBeenCalled();
    fireEvent.pointerLeave(region, { pointerType: 'mouse' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});

describe('device frames', () => {
  it('keeps the browser chrome out of the accessibility tree and the screen in it', () => {
    const { container } = render(
      <BrowserFrame address="demo.com.ar">
        <ScrollScreen shot={shot} label={label} sizes="100vw" />
      </BrowserFrame>
    );
    const address = screen.getByText('demo.com.ar');
    expect(address.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelectorAll('.browser-frame__dot')).toHaveLength(3);
    expect(screen.getByRole('region', { name: label })).not.toHaveAttribute('aria-hidden');
  });

  it('holds the phone screen inside the bezel', () => {
    render(
      <PhoneFrame>
        <ScrollScreen shot={shot} label="Captura de Demo en celular" sizes="12rem" />
      </PhoneFrame>
    );
    expect(screen.getByRole('region', { name: 'Captura de Demo en celular' }).closest('.phone-frame')).not.toBeNull();
  });
});
