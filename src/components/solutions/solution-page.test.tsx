import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import SolutionRoute, { dynamicParams, generateStaticParams } from '@/app/soluciones/[slug]/page';
import { getProblem } from '@/content/problems';
import type { Project } from '@/content/projects';
import { getSolution, solutions, type Solution, type SolutionSlug } from '@/content/solutions';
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
  it('renders the integraciones page', () => {
    const { container } = renderPage('integraciones');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Integraciones');
    expect(screen.getByText(solution('integraciones').intro)).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Lo que se suele trabar' })).toBeInTheDocument();
    const problems = screen.getByRole('list', { name: 'Lo que se suele trabar' });
    expect(within(problems).getByText('Mis herramientas no se hablan')).toBeInTheDocument();
    expect(within(problems).getByText(getProblem('integraciones').solution)).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Qué se construye' })).toBeInTheDocument();
    const modules = within(screen.getByRole('list', { name: 'Qué se construye' })).getAllByRole('listitem');
    expect(modules.map((item) => item.textContent)).toEqual(['Stock', 'Ventas', 'Integraciones']);
    for (const item of modules) {
      expect(item.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }

    // No published project of its kind: no block, no "próximamente".
    expect(container.querySelector('#proyectos')).toBeNull();

    const others = within(screen.getByRole('navigation', { name: 'Otras soluciones' })).getAllByRole('link');
    expect(others.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Sistemas de gestión', '/soluciones/sistemas-de-gestion'],
      ['Webs y tiendas', '/soluciones/webs-y-tiendas'],
      ['Automatizaciones', '/soluciones/automatizaciones'],
      ['Ver todos los servicios', '/#servicios']
    ]);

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

    // Its four problems, in the visitor's words.
    const problems = within(screen.getByRole('list', { name: 'Lo que se suele trabar' })).getAllByRole('listitem');
    expect(problems.map((item) => item.querySelector('p')?.textContent)).toEqual([
      'El stock nunca coincide',
      'Todo vive en planillas y WhatsApp',
      'Turnos y órdenes de trabajo en papel',
      'Expensas y reclamos por todos lados'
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
      'Lo que se suele trabar',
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
