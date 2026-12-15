import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getModule, modules, type ModuleId } from '@/content/modules';
import { boardState, getProblem } from '@/content/problems';
import { illustrativeNote } from '@/content/site';
import { ProblemProvider, useProblemState } from '@/lib/problem-state';
import { AssembledMockup } from './assembled-mockup';
import { CustomBuilderSection } from './custom-builder-section';
import { ModuleToggles } from './module-toggles';

const EMPTY_TEXT = 'Prendé un módulo para ver cómo se arma tu sistema.';

/** Stands in for section 01/02: picks a problem from elsewhere on the page. */
function ProblemProbe() {
  const { selectProblem } = useProblemState();
  return (
    <>
      <button type="button" onClick={() => selectProblem('consorcios')}>
        Elegir consorcios
      </button>
      <button type="button" onClick={() => selectProblem('stock')}>
        Elegir stock
      </button>
    </>
  );
}

function renderSection() {
  return render(
    <ProblemProvider>
      <ProblemProbe />
      <CustomBuilderSection />
    </ProblemProvider>
  );
}

const toggles = () => screen.getByRole('group', { name: 'Elegí los módulos' });
const toggle = (label: string) => within(toggles()).getByRole('button', { name: label });
const mockup = () => screen.getByRole('figure');
const sidebar = () => within(mockup()).getByRole('list', { name: 'Módulos' });
const board = () => within(mockup()).getByRole('list', { name: 'Tablero' });
const sidebarLabels = () => within(sidebar()).getAllByRole('listitem').map((li) => li.textContent);
const label = (id: ModuleId) => getModule(id).label;

describe('CustomBuilderSection', () => {
  it('starts with the current problem suggested modules pressed', () => {
    renderSection();
    for (const id of getProblem('stock').modules) expect(toggle(label(id))).toHaveAttribute('aria-pressed', 'true');
    expect(toggle('Turnos')).toHaveAttribute('aria-pressed', 'false');
    // One toggle per module of the catalog.
    expect(within(toggles()).getAllByRole('button')).toHaveLength(modules.length);
    expect(sidebarLabels()).toEqual(['Stock', 'Ventas', 'Caja']);
  });

  it('toggling a module adds or removes it from the mockup', async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(toggle('Turnos'));
    expect(toggle('Turnos')).toHaveAttribute('aria-pressed', 'true');
    expect(within(sidebar()).getByText('Turnos')).toBeInTheDocument();
    expect(within(board()).getByText(boardState(getProblem('stock'), 'turnos'))).toBeInTheDocument();

    await user.click(toggle('Turnos'));
    expect(toggle('Turnos')).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(within(sidebar()).queryByText('Turnos')).not.toBeInTheDocument());
    await waitFor(() => expect(within(board()).queryByText(boardState(getProblem('stock'), 'turnos'))).not.toBeInTheDocument());
  });

  it('toggles work from the keyboard', async () => {
    const user = userEvent.setup();
    renderSection();

    act(() => toggle('Reportes').focus());
    await user.keyboard('{Enter}');
    expect(toggle('Reportes')).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard(' ');
    expect(toggle('Reportes')).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows the empty state when every module is off', async () => {
    const user = userEvent.setup();
    renderSection();
    expect(within(mockup()).queryByText(EMPTY_TEXT)).not.toBeInTheDocument();

    for (const id of getProblem('stock').modules) await user.click(toggle(label(id)));
    expect(within(mockup()).getByText(EMPTY_TEXT)).toBeInTheDocument();
    expect(within(mockup()).getByText(illustrativeNote)).toBeInTheDocument();
  });

  it('selecting another problem elsewhere resets to its suggestions', async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(toggle('Turnos'));
    await user.click(screen.getByRole('button', { name: 'Elegir consorcios' }));
    expect(toggle('Expensas')).toHaveAttribute('aria-pressed', 'true');
    expect(toggle('Reclamos')).toHaveAttribute('aria-pressed', 'true');
    expect(toggle('Stock')).toHaveAttribute('aria-pressed', 'false');
    expect(toggle('Turnos')).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(sidebarLabels()).toEqual(getProblem('consorcios').modules.map(label)));
    // The board now answers the consorcio chaos.
    await waitFor(() => expect(within(board()).getByText('6 unidades identificadas')).toBeInTheDocument());
  });

  it('after switching everything off, picking a problem brings its suggestions back', async () => {
    const user = userEvent.setup();
    renderSection();

    for (const id of getProblem('stock').modules) await user.click(toggle(label(id)));
    expect(within(mockup()).getByText(EMPTY_TEXT)).toBeInTheDocument();

    // Even the problem already shown: an empty list restores its suggestions.
    await user.click(screen.getByRole('button', { name: 'Elegir stock' }));
    for (const id of getProblem('stock').modules) expect(toggle(label(id))).toHaveAttribute('aria-pressed', 'true');
    expect(within(mockup()).queryByText(EMPTY_TEXT)).not.toBeInTheDocument();
  });

  it('closes with the example line and a link to the contact section', () => {
    renderSection();
    expect(screen.getByText('Esto es un ejemplo. El tuyo se diseña con vos.')).toBeInTheDocument();
    const cta = screen.getByRole('link', { name: 'Contá qué necesitás' });
    expect(cta).toHaveAttribute('href', '#contacto');
    expect(within(mockup()).getByText(illustrativeNote)).toBeInTheDocument();
  });
});

describe('CustomBuilderSection with reduced motion', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  beforeEach(() => {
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
  });

  afterEach(() => {
    if (originalMatchMedia) Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  });

  it('tiles appear whole and leave at once, with no layout animation', async () => {
    const user = userEvent.setup();
    renderSection();
    const tileOf = (id: ModuleId) => within(board()).queryByText(boardState(getProblem('stock'), id))?.closest('li') ?? null;

    await user.click(toggle('Turnos'));
    const tile = tileOf('turnos');
    expect(tile).not.toBeNull();
    // Rendered straight in its final state: no sweep from the left, no fade.
    expect(tile).toHaveStyle({ opacity: '1' });
    expect(tile?.style.clipPath).not.toContain('100%');

    await user.click(toggle('Turnos'));
    await waitFor(() => expect(tileOf('turnos')).toBeNull(), { timeout: 100 });
  });
});

describe('AssembledMockup', () => {
  it('lists the modules in catalog order with a tile showing each state for the chosen problem', () => {
    render(<AssembledMockup problemId="stock" moduleIds={['whatsapp', 'stock', 'turnos']} />);
    expect(sidebarLabels()).toEqual(['Stock', 'Turnos', 'Avisos por WhatsApp']);

    const tiles = within(board()).getAllByRole('listitem');
    expect(tiles).toHaveLength(3);
    // Stock answers the problem's chaos; the others are not part of it and show their own state.
    expect(within(tiles[0]).getByText('Stock: 9 · sincronizado')).toBeInTheDocument();
    expect(within(tiles[1]).getByText(getModule('turnos').state)).toBeInTheDocument();
    expect(within(tiles[2]).getByText(getModule('whatsapp').state)).toBeInTheDocument();
    tiles.forEach((tile, index) => expect(tile).toHaveTextContent(label((['stock', 'turnos', 'whatsapp'] as const)[index])));
    expect(within(mockup()).getByText(illustrativeNote)).toBeInTheDocument();
  });

  it('shows the empty state with no modules', () => {
    render(<AssembledMockup problemId="stock" moduleIds={[]} />);
    expect(within(mockup()).getByText(EMPTY_TEXT)).toBeInTheDocument();
    expect(within(mockup()).queryByRole('list', { name: 'Tablero' })).not.toBeInTheDocument();
    expect(within(mockup()).getByText(illustrativeNote)).toBeInTheDocument();
  });
});

describe('ModuleToggles', () => {
  it('renders one pressed-state button per module and reports clicks', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<ModuleToggles active={['caja']} onToggle={onToggle} />);

    const buttons = within(toggles()).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(modules.map((m) => m.label));
    expect(toggle('Caja')).toHaveAttribute('aria-pressed', 'true');
    expect(toggle('Stock')).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggle('Facturación'));
    expect(onToggle).toHaveBeenCalledWith('facturacion');
  });
});
