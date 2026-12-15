import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProblem, heroProblemIds } from '@/content/problems';
import { heroHeadlineLines, illustrativeNote, onePersonLine } from '@/content/site';
import type { Project } from '@/content/projects';
import { ProblemProvider } from '@/lib/problem-state';
import { FlowDiagram2D } from './flow-diagram-2d';
import { HeroSection } from './hero-section';

// Test fixture only: the real catalog ships empty (src/content/projects.ts).
const taller: Project = {
  slug: 'taller',
  name: 'Taller',
  rubro: 'Taller mecánico',
  summary: 'Turnos y órdenes de trabajo.',
  tags: [],
  solutions: [],
  screenshots: {
    desktop: { src: '/projects/taller/desktop.webp', width: 1440, height: 5200 },
    mobile: { src: '/projects/taller/mobile.webp', width: 390, height: 3400 }
  },
  published: true
};

function renderHero(featured: Project | null = null) {
  return render(
    <ProblemProvider>
      <HeroSection featured={featured} />
    </ProblemProvider>
  );
}

const chipGroup = () => screen.getByRole('group', { name: 'Elegí lo que te pasa hoy' });
const diagram = () => screen.getByRole('group', { name: /lo que entra/i });

describe('HeroSection', () => {
  it('draws the 2D diagram with no canvas', () => {
    const { container } = renderHero();
    expect(diagram()).toBeInTheDocument();
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('clicking a hero chip selects that problem and the diagram shows its inputs and outputs', async () => {
    const user = userEvent.setup();
    renderHero();

    const chip = within(chipGroup()).getByRole('button', { name: 'Turnos y órdenes de trabajo en papel' });
    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    // jsdom reports no reduced-motion preference, so the labels crossfade:
    // wait for the new ones to settle and the old ones to leave.
    const turnos = getProblem('turnos');
    await waitFor(() => {
      for (const label of [...turnos.inputs, ...turnos.outputs]) {
        expect(within(diagram()).getByText(label)).toBeVisible();
      }
      expect(within(diagram()).queryByText('Planilla de stock')).not.toBeInTheDocument();
    });
  });

  it('renders exactly the five hero chips', () => {
    renderHero();
    const group = chipGroup();
    const pressed = within(group).queryAllByRole('button', { pressed: true });
    const notPressed = within(group).queryAllByRole('button', { pressed: false });

    expect(pressed.length + notPressed.length).toBe(5);
    expect(within(group).getAllByRole('button').map((chip) => chip.textContent)).toEqual(
      heroProblemIds.map((id) => getProblem(id).phrase)
    );
    // Before any choice the diagram shows the default problem, and its chip says so.
    expect(pressed).toHaveLength(1);
    expect(pressed[0]).toHaveTextContent('El stock nunca coincide');
  });

  it('leads with the owner headline and the two actions', () => {
    renderHero();
    const headline = 'Dejá las planillas. Tu negocio en un solo sistema.';
    const h1 = screen.getByRole('heading', { level: 1, name: headline });
    expect(h1.textContent).toBe(headline);
    // The social card draws the same lines (src/app/opengraph-image.tsx).
    expect(heroHeadlineLines.join(' ')).toBe(headline);
    expect(screen.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '#contacto');
    expect(screen.getByRole('link', { name: /ver cómo se resuelve/i })).toHaveAttribute('href', '#problemas');
  });

  it('says right under the actions who reads the inquiry and builds the solution', () => {
    renderHero();
    const line = screen.getByText(onePersonLine);
    const cta = screen.getByRole('link', { name: 'Contá tu problema' });
    expect(cta.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Plain text in the copy column, before the diagram: nothing loads into it later.
    expect(line.compareDocumentPosition(screen.getByRole('figure')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(line.textContent).not.toMatch(/\b(yo|nosotros)\b/i);
  });

  it('captions the diagram as an illustrative example', () => {
    renderHero();
    const figure = screen.getByRole('figure');
    expect(figure).toContainElement(diagram());
    expect(within(figure).getByText(illustrativeNote).tagName).toBe('FIGCAPTION');
  });

  it('reads the diagram before the chips, the order wide screens show', () => {
    renderHero();
    const figure = screen.getByRole('figure');
    expect(figure.compareDocumentPosition(chipGroup()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('HeroSection with a featured project', () => {
  it('shows the featured project instead of the diagram and chips', () => {
    renderHero(taller);
    expect(screen.getByRole('region', { name: 'Captura de Taller en compu' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Elegí lo que te pasa hoy' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Ejemplo ilustrativo/)).not.toBeInTheDocument();
  });

  it('keeps the headline as the first heading either way', () => {
    for (const featured of [taller, null]) {
      const { container, unmount } = renderHero(featured);
      expect(container.querySelector('h1')).toBe(container.querySelector('#hero-title'));
      unmount();
    }
  });

  it('does not nest a figure inside a figure', () => {
    const { container } = renderHero(taller);
    expect(container.querySelectorAll('figure')).toHaveLength(1);
    expect(container.querySelector('figure figure')).toBeNull();
  });
});

describe('FlowDiagram2D', () => {
  const stock = getProblem('stock');
  const turnos = getProblem('turnos');

  it('draws three inputs, the core and three outputs', () => {
    render(<FlowDiagram2D problem={stock} animated={false} />);
    const flow = diagram();
    expect(within(flow).getByText('Tu sistema a medida')).toBeInTheDocument();
    expect(within(within(flow).getByRole('list', { name: 'Entra' })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(stock.inputs);
    expect(within(within(flow).getByRole('list', { name: 'Sale' })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(stock.outputs);
  });

  it('moves pulses along the paths only when animated', () => {
    const { container, rerender } = render(<FlowDiagram2D problem={stock} animated />);
    expect(container.querySelectorAll('animateMotion')).toHaveLength(6);

    rerender(<FlowDiagram2D problem={stock} animated={false} />);
    expect(container.querySelectorAll('animateMotion')).toHaveLength(0);
    expect(container.querySelectorAll('animate')).toHaveLength(0);
  });

  it('crossfades to the new labels when the problem changes', async () => {
    const { rerender } = render(<FlowDiagram2D problem={stock} animated />);
    rerender(<FlowDiagram2D problem={turnos} animated />);

    for (const label of [...turnos.inputs, ...turnos.outputs]) {
      expect(within(diagram()).getByText(label)).toBeInTheDocument();
    }
    await waitFor(() => expect(within(diagram()).queryByText('Planilla de stock')).not.toBeInTheDocument());
  });
});
