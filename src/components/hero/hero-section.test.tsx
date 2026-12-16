import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { HeroSection } from './hero-section';

const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

function stubMotion(noPreference: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: () => ({
      matches: noPreference,
      addEventListener: () => {},
      removeEventListener: () => {}
    })
  });
}

// getByLabelText: a hidden slide has no accessible name, but keeps its aria-label.
const slide = (n: 1 | 2) => screen.getByLabelText(`${n} de 2`);
const isShown = (el: HTMLElement) => el.getAttribute('aria-hidden') !== 'true' && !el.hasAttribute('inert');
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  stubMotion(true);
});

afterEach(() => {
  vi.useRealTimers();
  if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  else Reflect.deleteProperty(window, 'matchMedia');
});

describe('HeroSection', () => {
  it('names the page with the first slide as the only h1', () => {
    render(<HeroSection />);
    expect(screen.getByRole('heading', { level: 1, name: 'Dejá las planillas. Tu negocio en un solo sistema.' })).toHaveAttribute('id', 'hero-title');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('hides the second slide from everyone until it is shown', () => {
    render(<HeroSection />);
    expect(slide(1)).toHaveAttribute('aria-roledescription', 'diapositiva');
    expect(slide(2)).toHaveAttribute('aria-hidden', 'true');
    expect(slide(2)).toHaveAttribute('inert');
    expect(slide(1)).not.toHaveAttribute('aria-hidden', 'true');
    expect(slide(1)).not.toHaveAttribute('inert');
  });

  it('switches slides from the indicators', () => {
    render(<HeroSection />);
    const first = screen.getByRole('button', { name: 'Diapositiva 1 de 2' });
    const second = screen.getByRole('button', { name: 'Diapositiva 2 de 2' });
    expect(first).toHaveAttribute('aria-current', 'true');
    fireEvent.click(second);
    expect(second).toHaveAttribute('aria-current', 'true');
    expect(isShown(slide(2))).toBe(true);
    expect(slide(1)).toHaveAttribute('aria-hidden', 'true');
    expect(slide(1)).toHaveAttribute('inert');
  });

  it('advances every 7 seconds and wraps, when motion is allowed', () => {
    render(<HeroSection />);
    advance(7000);
    expect(isShown(slide(2))).toBe(true);
    advance(7000);
    expect(isShown(slide(1))).toBe(true);
  });

  it('stops advancing from the pause button, and resumes', () => {
    render(<HeroSection />);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar el carrusel' }));
    advance(14000);
    expect(isShown(slide(1))).toBe(true);
    const play = screen.getByRole('button', { name: 'Reanudar el carrusel' });
    fireEvent.click(play);
    advance(7000);
    expect(isShown(slide(2))).toBe(true);
  });

  it('pauses while the pointer or the focus is inside', () => {
    const { container } = render(<HeroSection />);
    const section = container.querySelector('section')!;

    fireEvent.pointerEnter(section);
    advance(14000);
    expect(isShown(slide(1))).toBe(true);
    fireEvent.pointerLeave(section);
    advance(7000);
    expect(isShown(slide(2))).toBe(true);

    fireEvent.focusIn(section);
    advance(14000);
    expect(isShown(slide(2))).toBe(true);
    fireEvent.focusOut(section);
    advance(7000);
    expect(isShown(slide(1))).toBe(true);
  });

  it('tells screen readers about changes only while autoplay is off', () => {
    const { container } = render(<HeroSection />);
    const wrapper = container.querySelector('[aria-live]')!;
    expect(wrapper).toHaveAttribute('aria-live', 'off');
    fireEvent.click(screen.getByRole('button', { name: 'Pausar el carrusel' }));
    expect(wrapper).toHaveAttribute('aria-live', 'polite');
  });

  it('never advances and shows no pause button with reduced motion', () => {
    stubMotion(false);
    render(<HeroSection />);
    advance(21000);
    expect(isShown(slide(1))).toBe(true);
    expect(screen.queryByRole('button', { name: 'Pausar el carrusel' })).toBeNull();
  });

  it('links the first slide actions to the contact form and the services', () => {
    render(<HeroSection />);
    const first = within(slide(1));
    expect(first.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '#contacto');
    expect(first.getByRole('link', { name: 'Ver servicios' })).toHaveAttribute('href', '#servicios');
  });

  it('loads only the first photo with priority', () => {
    render(<HeroSection />);
    expect(slide(1).querySelector('img')).toHaveAttribute('fetchpriority', 'high');
    expect(slide(2).querySelector('img')).not.toHaveAttribute('fetchpriority', 'high');
  });
});
