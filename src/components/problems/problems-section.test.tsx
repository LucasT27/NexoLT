import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { HeroChips } from '@/components/hero/hero-chips';
import { getModule } from '@/content/modules';
import { getProblem } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { ProblemProvider, useProblemState } from '@/lib/problem-state';
import { ProblemsSection } from './problems-section';
import { EVENT_STEP_MS, SystemMockup } from './system-mockup';

function Probe() {
  const { state } = useProblemState();
  return <p data-testid="probe">{`${state.problemId} ${state.problemChosen ? 'chosen' : 'default'}`}</p>;
}

function renderSection(extra?: ReactNode) {
  return render(
    <ProblemProvider>
      {extra}
      <ProblemsSection />
      <Probe />
    </ProblemProvider>
  );
}

const picker = () => screen.getByRole('radiogroup', { name: '¿Qué te pasa hoy?' });
const option = (name: string) => within(picker()).getByRole('radio', { name });
const modeButton = (name: 'Antes' | 'Con sistema') => screen.getByRole('button', { name });
const mockup = () => screen.getByRole('figure');
const probe = () => screen.getByTestId('probe');

const stock = getProblem('stock');

afterEach(() => window.history.replaceState(null, '', '/'));

describe('ProblemsSection', () => {
  it('arrow keys move selection through the radiogroup and update shared state', async () => {
    const user = userEvent.setup();
    renderSection();

    const first = option('El stock nunca coincide');
    expect(first).toHaveAttribute('aria-checked', 'true');
    // Roving tabindex: only the checked option sits in the tab order.
    expect(within(picker()).getAllByRole('radio').filter((radio) => radio.tabIndex === 0)).toEqual([first]);

    act(() => first.focus());
    await user.keyboard('{ArrowDown}');
    const planillas = option('Todo vive en planillas y WhatsApp');
    expect(planillas).toHaveAttribute('aria-checked', 'true');
    expect(planillas).toHaveFocus();
    expect(planillas).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('aria-checked', 'false');
    expect(first).toHaveAttribute('tabindex', '-1');
    expect(probe()).toHaveTextContent('planillas chosen');

    await user.keyboard('{End}');
    const last = option('Expensas y reclamos por todos lados');
    expect(last).toHaveAttribute('aria-checked', 'true');
    expect(last).toHaveFocus();

    // Arrows wrap around both ends; Home jumps back to the first problem.
    await user.keyboard('{ArrowRight}');
    expect(first).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowUp}');
    expect(last).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(option('Turnos y órdenes de trabajo en papel')).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Home}');
    expect(first).toHaveFocus();
    expect(probe()).toHaveTextContent('stock chosen');
  });

  it('shares the chosen problem with the hero chips, both ways', async () => {
    const user = userEvent.setup();
    renderSection(<HeroChips />);

    await user.click(option('Turnos y órdenes de trabajo en papel'));
    expect(screen.getByRole('button', { name: 'Turnos y órdenes de trabajo en papel' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Pierdo horas en tareas repetitivas' }));
    expect(option('Pierdo horas en tareas repetitivas')).toHaveAttribute('aria-checked', 'true');
  });

  it('the toggle switches between chaos and system views', async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(modeButton('Antes'));
    expect(modeButton('Antes')).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(within(mockup()).getByText(stock.chaos[0].text)).toBeVisible());

    await user.click(modeButton('Con sistema'));
    expect(modeButton('Con sistema')).toHaveAttribute('aria-pressed', 'true');
    expect(modeButton('Antes')).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(within(mockup()).getByText(stock.events[0])).toBeVisible());
    // The sidebar lists the problem's modules, and the chaos leaves.
    for (const id of stock.modules) expect(within(mockup()).getByText(getModule(id).label)).toBeInTheDocument();
    await waitFor(() => expect(within(mockup()).queryByText(stock.chaos[0].text)).not.toBeInTheDocument());

    await user.click(modeButton('Antes'));
    await waitFor(() => expect(within(mockup()).getByText(stock.chaos[0].text)).toBeVisible());
  });

  it('shows the chaos of the problem picked in the simulator', async () => {
    const user = userEvent.setup();
    renderSection();
    const turnos = getProblem('turnos');

    await user.click(option(turnos.phrase));
    await waitFor(() => {
      for (const item of turnos.chaos) expect(within(mockup()).getByText(item.text)).toBeVisible();
    });
    expect(within(mockup()).queryByText(stock.chaos[0].text)).not.toBeInTheDocument();
  });

  it('always shows the illustrative note', async () => {
    const user = userEvent.setup();
    renderSection();
    expect(within(mockup()).getByText(illustrativeNote)).toBeVisible();

    await user.click(modeButton('Con sistema'));
    expect(within(mockup()).getByText(illustrativeNote)).toBeVisible();
  });

  it('"Me pasa esto" points to #contacto and marks the problem as chosen', async () => {
    const user = userEvent.setup();
    renderSection();

    const cta = screen.getByRole('link', { name: 'Me pasa esto' });
    expect(cta).toHaveAttribute('href', '#contacto');
    expect(probe()).toHaveTextContent('stock default');

    await user.click(cta);
    expect(probe()).toHaveTextContent('stock chosen');
  });

  it('"Me pasa esto" keeps the modules the visitor already edited', async () => {
    function ModulesProbe() {
      const { state, toggleModule } = useProblemState();
      return (
        <>
          <button type="button" onClick={() => toggleModule('reportes')}>
            Sumar reportes
          </button>
          <p data-testid="modules">{state.modules.join(',')}</p>
        </>
      );
    }
    const user = userEvent.setup();
    renderSection(<ModulesProbe />);

    await user.click(screen.getByRole('button', { name: 'Sumar reportes' }));
    const edited = [...stock.modules, 'reportes'].join(',');
    expect(screen.getByTestId('modules')).toHaveTextContent(edited);

    await user.click(screen.getByRole('link', { name: 'Me pasa esto' }));
    expect(probe()).toHaveTextContent('stock chosen');
    expect(screen.getByTestId('modules')).toHaveTextContent(edited);
  });
});

/** Stands in for the browser's IntersectionObserver (jsdom has none): a test
 *  reports how much of the observed element is visible. */
class FakeObserver {
  static instances: FakeObserver[] = [];
  static latest(): FakeObserver {
    const observer = FakeObserver.instances.at(-1);
    if (!observer) throw new Error('No IntersectionObserver was created');
    return observer;
  }

  readonly thresholds: number[];
  targets: Element[] = [];
  disconnected = false;

  constructor(
    private readonly callback: IntersectionObserverCallback,
    options: IntersectionObserverInit = {}
  ) {
    const { threshold = 0 } = options;
    this.thresholds = Array.isArray(threshold) ? threshold : [threshold];
    FakeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.targets.push(target);
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true;
  }
  takeRecords() {
    return [];
  }

  report(ratio: number) {
    if (this.disconnected) return;
    const entries = this.targets.map((target) => ({ target, intersectionRatio: ratio, isIntersecting: ratio > 0 }) as IntersectionObserverEntry);
    act(() => this.callback(entries, this as unknown as IntersectionObserver));
  }
}

describe('ProblemsSection autoplay', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  beforeEach(() => {
    FakeObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  });

  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  const expectMode = (name: 'Antes' | 'Con sistema') => expect(modeButton(name)).toHaveAttribute('aria-pressed', 'true');

  it('starts on "Antes" and switches to "Con sistema" once, 2500 ms after the mockup is 40% visible', () => {
    renderSection();
    expectMode('Antes');

    const observer = FakeObserver.latest();
    expect(observer.thresholds).toContain(0.4);
    observer.report(0.2);
    advance(5000);
    expectMode('Antes');

    observer.report(0.5);
    advance(2499);
    expectMode('Antes');
    advance(1);
    expectMode('Con sistema');
    expect(observer.disconnected).toBe(true);

    // Once only: back on "Antes", it stays there.
    fireEvent.click(modeButton('Antes'));
    observer.report(0.8);
    advance(5000);
    expectMode('Antes');
  });

  it('restarts the countdown if the mockup leaves the screen before the switch', () => {
    renderSection();
    const observer = FakeObserver.latest();

    observer.report(0.5);
    advance(2000);
    observer.report(0.1);
    advance(5000);
    expectMode('Antes');

    observer.report(0.5);
    advance(2500);
    expectMode('Con sistema');
  });

  it('does not autoplay once the visitor touched the picker or the toggle', () => {
    const touches = [
      () => fireEvent.click(option('Pierdo horas en tareas repetitivas')),
      () => fireEvent.click(modeButton('Antes'))
    ];
    for (const touch of touches) {
      const { unmount } = renderSection();
      const observer = FakeObserver.latest();
      observer.report(0.5);
      advance(1000);
      touch();
      advance(5000);
      expectMode('Antes');
      unmount();
    }
  });

  it('with reduced motion starts on "Con sistema" with every event visible at once', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {}
      })
    });
    renderSection();

    expectMode('Con sistema');
    for (const event of stock.events) expect(within(mockup()).getByText(event)).toBeVisible();
    expect(FakeObserver.instances).toHaveLength(0);
  });
});

describe('SystemMockup', () => {
  afterEach(() => vi.useRealTimers());

  it('plays the events in order, one at a time, and stops once all have played', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    const turnos = getProblem('turnos');
    render(<SystemMockup problem={turnos} mode="con-sistema" onModeChange={() => {}} />);
    const event = (i: number) => within(mockup()).getByText(turnos.events[i]);

    expect(event(0)).toBeVisible();
    expect(event(1)).not.toBeVisible();

    act(() => vi.advanceTimersByTime(EVENT_STEP_MS));
    expect(event(1)).toBeVisible();
    expect(event(2)).not.toBeVisible();

    act(() => vi.advanceTimersByTime(EVENT_STEP_MS * 10));
    turnos.events.forEach((_, i) => expect(event(i)).toBeVisible());
    expect(vi.getTimerCount()).toBe(0);
  });

  it('lists the problem modules beside the events and the chaos in "Antes"', () => {
    const integraciones = getProblem('integraciones');
    const { rerender } = render(<SystemMockup problem={integraciones} mode="antes" onModeChange={() => {}} />);
    for (const item of integraciones.chaos) expect(within(mockup()).getByText(item.text)).toBeInTheDocument();

    rerender(<SystemMockup problem={integraciones} mode="con-sistema" onModeChange={() => {}} />);
    const modules = within(mockup()).getByRole('list', { name: 'Módulos' });
    expect(within(modules).getAllByRole('listitem').map((li) => li.textContent)).toEqual(
      integraciones.modules.map((id) => getModule(id).label)
    );
  });

  it('reports the visitor’s choice through onModeChange', () => {
    const onModeChange = vi.fn();
    render(<SystemMockup problem={stock} mode="antes" onModeChange={onModeChange} />);
    fireEvent.click(modeButton('Con sistema'));
    expect(onModeChange).toHaveBeenCalledWith('con-sistema');
  });
});
