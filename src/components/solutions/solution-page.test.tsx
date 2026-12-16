import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import SolutionRoute, { dynamicParams, generateStaticParams } from '@/app/soluciones/[slug]/page';
import { getProblem } from '@/content/problems';
import type { Project } from '@/content/projects';
import { getModule } from '@/content/modules';
import { getSolution, solutionModules, solutionPath, solutions, type Solution, type SolutionSlug } from '@/content/solutions';
import { ProblemProvider, useProblemState } from '@/lib/problem-state';
import { SolutionPage } from './solution-page';

// Test fixture only: the real catalog ships empty (src/content/projects.ts).
const conector: Project = {
  slug: 'conector',
  name: 'Conector',
  rubro: 'Distribuidora',
  summary: 'Ventas de MercadoLibre, cobros y planilla en un solo lugar.',
  tags: ['MercadoLibre', 'MercadoPago'],
  solutions: ['integraciones'],
  screenshots: {
    desktop: { src: '/projects/conector/desktop.webp', width: 1440, height: 4200 },
    mobile: { src: '/projects/conector/mobile.webp', width: 390, height: 3000 }
  },
  published: true
};

const solution = (slug: SolutionSlug): Solution => {
  const found = getSolution(slug);
  if (!found) throw new Error(`Missing solution: ${slug}`);
  return found;
};

function OriginProbe() {
  const { state } = useProblemState();
  return <p>{`origin:${state.origin}`}</p>;
}

function renderPage(slug: SolutionSlug, projects: readonly Project[] = []) {
  return render(
    <ProblemProvider>
      <SolutionPage solution={solution(slug)} projects={projects} />
      <OriginProbe />
    </ProblemProvider>
  );
}

const problemSelect = () => screen.getByLabelText(/¿Qué te pasa\?/) as HTMLSelectElement;

afterEach(() => window.history.replaceState(null, '', '/'));

describe('SolutionPage', () => {
  it('opens with a photo band: its tagline, its title as the only h1 and its intro', () => {
    const { container } = renderPage('integraciones');
    const integraciones = solution('integraciones');

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent('Integraciones');
    expect(h1).toHaveAttribute('id', 'solucion-title');
    expect(screen.getByText(integraciones.tagline)).toBeInTheDocument();
    expect(screen.getByText(integraciones.intro)).toBeInTheDocument();

    const band = container.querySelector('.page-band') as HTMLElement;
    const photos = band.querySelectorAll('img');
    expect(photos).toHaveLength(1);
    expect(photos[0].getAttribute('src')).toContain('integraciones');
  });

  it('lists what usually gets stuck as cards, each phrase with its answer', () => {
    renderPage('sistemas-de-gestion');
    const sistemas = solution('sistemas-de-gestion');

    expect(screen.getByRole('heading', { level: 2, name: '¿Te pasa algo de esto?' })).toBeInTheDocument();
    const region = screen.getByRole('region', { name: '¿Te pasa algo de esto?' });
    for (const id of sistemas.problemIds) {
      const problem = getProblem(id);
      const card = within(region).getByRole('heading', { level: 3, name: problem.phrase }).closest('li') as HTMLElement;
      expect(within(card).getByText(problem.outcome)).toBeInTheDocument();
    }
    expect(within(region).getAllByRole('listitem')).toHaveLength(sistemas.problemIds.length);
  });

  it('shows what gets built as module cards', () => {
    renderPage('integraciones');

    expect(screen.getByRole('heading', { level: 2, name: 'Qué se construye' })).toBeInTheDocument();
    const region = screen.getByRole('region', { name: 'Qué se construye' });
    const ids = solutionModules(solution('integraciones'));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const module = getModule(id);
      const card = within(region).getByRole('heading', { level: 3, name: module.label }).closest('li') as HTMLElement;
      expect(within(card).getByText(module.summary)).toBeInTheDocument();
    }
  });

  it('offers the other three solutions as cards, and the way back to all solutions', () => {
    const { container } = renderPage('integraciones');

    expect(screen.getByRole('heading', { level: 2, name: 'Otras soluciones' })).toBeInTheDocument();
    const region = screen.getByRole('region', { name: 'Otras soluciones' });
    const others = solutions.filter(({ slug }) => slug !== 'integraciones');
    expect(within(region).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      others.map(({ title }) => title)
    );
    for (const other of others) {
      expect(
        within(region).getByRole('link', { name: `Ver más sobre ${other.title.toLowerCase()}` })
      ).toHaveAttribute('href', solutionPath(other.slug));
    }
    expect(within(region).getByRole('link', { name: 'Ver todas las soluciones' })).toHaveAttribute('href', '/#servicios');

    // No published project of its kind: no block, no "próximamente".
    expect(container.querySelector('#proyectos')).toBeNull();
    expect(container.querySelector('#contacto')).toBeInTheDocument();
  });

  it('preselects the page problem in the contact form', () => {
    renderPage('integraciones');
    expect(problemSelect().value).toBe('integraciones');
    expect(screen.getByText('origin:integraciones')).toBeInTheDocument();
  });

  it('sistemas de gestión preselects nothing', () => {
    renderPage('sistemas-de-gestion');
    expect(problemSelect().value).toBe('');
    expect(screen.getByText('origin:sistemas-de-gestion')).toBeInTheDocument();

    // Its five problems, in the visitor's words.
    const problems = within(screen.getByRole('region', { name: '¿Te pasa algo de esto?' })).getAllByRole('heading', { level: 3 });
    expect(problems.map((item) => item.textContent)).toEqual([
      'El stock nunca coincide con lo que hay.',
      'Tengo los datos repartidos entre planillas, cuadernos y WhatsApp.',
      'No sé bien cuánto vendí ni cuánto entró este mes.',
      'Los pedidos, turnos o trabajos se anotan en papel y se pierden.',
      'Los reclamos y consultas de los clientes se pierden entre mensajes.'
    ]);
  });

  // The provider lives in the layout, so its state survives client-side
  // navigation; the same tree re-rendered with another solution stands in for it.
  it('the contact form follows the page when the visitor moves to another solution', () => {
    const page = (slug: SolutionSlug) => (
      <ProblemProvider>
        <SolutionPage solution={solution(slug)} projects={[]} />
        <OriginProbe />
      </ProblemProvider>
    );
    const { rerender } = render(page('integraciones'));
    expect(problemSelect().value).toBe('integraciones');

    rerender(page('webs-y-tiendas'));
    expect(problemSelect().value).toBe('online');
    expect(screen.getByText('origin:webs-y-tiendas')).toBeInTheDocument();

    rerender(page('sistemas-de-gestion'));
    expect(problemSelect().value).toBe('');
    expect(screen.getByText('origin:sistemas-de-gestion')).toBeInTheDocument();
  });

  it('shows its published projects under a title of its own, before the other solutions', () => {
    const { container } = renderPage('integraciones', [conector]);

    const portfolio = screen.getByRole('region', { name: 'Proyectos de integraciones' });
    expect(portfolio).toHaveAttribute('id', 'proyectos');

    const outline = Array.from(container.querySelectorAll('h1, h2'), (heading) => heading.textContent);
    expect(outline).toEqual([
      'Integraciones',
      '¿Te pasa algo de esto?',
      'Qué se construye',
      'Proyectos de integraciones',
      'Otras soluciones',
      'Contá qué se traba en tu negocio'
    ]);
  });

  it('speaks to the visitor, never as "nosotros", on every page', () => {
    for (const { slug } of solutions) {
      const { container, unmount } = renderPage(slug);
      expect(container.textContent ?? '').not.toMatch(/\b(nosotros|nuestr[oa]s?|podemos|hacemos|contanos)\b/i);
      unmount();
    }
  });
});

describe('/soluciones/[slug] route', () => {
  it('prerenders the four solutions and nothing else', async () => {
    expect(await generateStaticParams()).toEqual(solutions.map(({ slug }) => ({ slug })));
    expect(dynamicParams).toBe(false);
  });

  it('renders the page of the slug', async () => {
    const page = await SolutionRoute({ params: Promise.resolve({ slug: 'webs-y-tiendas' }) });
    render(<ProblemProvider>{page}</ProblemProvider>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Webs y tiendas');
    expect(problemSelect().value).toBe('online');
  });

  it('is a 404 for an unknown slug', async () => {
    await expect(SolutionRoute({ params: Promise.resolve({ slug: 'nope' }) })).rejects.toMatchObject({
      digest: expect.stringContaining('404')
    });
  });
});
