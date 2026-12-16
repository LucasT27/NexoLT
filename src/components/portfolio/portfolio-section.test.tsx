import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Project } from '@/content/projects';
import { PortfolioSection } from './portfolio-section';
import { ProjectShowcase } from './project-showcase';

// Test fixtures only: the real catalog ships empty (src/content/projects.ts).
const shots = (slug: string): Project['screenshots'] => ({
  desktop: { src: `/projects/${slug}/desktop.webp`, width: 1440, height: 5200 },
  mobile: { src: `/projects/${slug}/mobile.webp`, width: 390, height: 3400 }
});

const taller: Project = {
  slug: 'taller',
  name: 'Taller',
  rubro: 'Taller mecánico',
  url: 'https://www.taller.com.ar',
  challenge: 'Los turnos se anotaban en papel y se perdían.',
  done: 'Los turnos y los trabajos quedaron en un solo lugar, con su estado.',
  solutions: ['sistemas-de-gestion', 'automatizaciones'],
  screenshots: shots('taller'),
  published: true
};

const erp: Project = {
  slug: 'erp',
  name: 'ERP',
  rubro: 'Distribuidora',
  challenge: 'El stock nunca coincidía con lo que había.',
  done: 'Stock, ventas y caja conectados.',
  solutions: ['sistemas-de-gestion'],
  screenshots: shots('erp'),
  published: true
};

const newTab = '(se abre en una pestaña nueva)';
const region = (name: string) => screen.getByRole('region', { name });
/** The browser frame's toolbar is decorative (aria-hidden): reach it through the frame. */
const addressBar = (projectName: string) => {
  const frame = region(`Captura de ${projectName} en compu`).closest('.browser-frame');
  expect(frame).not.toBeNull();
  return within(frame as HTMLElement);
};

describe('PortfolioSection', () => {
  it('renders nothing without projects', () => {
    const { container } = render(<PortfolioSection projects={[]} title="Trabajos realizados" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows one project without a list', () => {
    const { container } = render(
      <PortfolioSection projects={[taller]} title="Trabajos realizados" intro="Algunos trabajos entregados, con el permiso de cada cliente." />
    );

    const section = screen.getByRole('region', { name: 'Trabajos realizados' });
    expect(section).toHaveAttribute('id', 'proyectos');
    expect(screen.getByRole('heading', { level: 2, name: 'Trabajos realizados' })).toHaveAttribute('id', 'proyectos-title');
    expect(container.querySelectorAll('[aria-pressed]')).toHaveLength(0);

    expect(region('Captura de Taller en compu')).toBeInTheDocument();
    expect(region('Captura de Taller en celular')).toBeInTheDocument();
    expect(addressBar('Taller').getByText('taller.com.ar')).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3, name: 'Taller' })).toBeInTheDocument();
    expect(screen.getByText('Taller mecánico')).toBeInTheDocument();
    expect(screen.getByText('Qué había que resolver')).toBeInTheDocument();
    expect(screen.getByText('Los turnos se anotaban en papel y se perdían.')).toBeInTheDocument();
    expect(screen.getByText('Qué se hizo')).toBeInTheDocument();
    expect(screen.getByText('Los turnos y los trabajos quedaron en un solo lugar, con su estado.')).toBeInTheDocument();
    expect(screen.getByText('Soluciones')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sistemas de gestión' })).toHaveAttribute('href', '/soluciones/sistemas-de-gestion');
    expect(screen.getByRole('link', { name: 'Automatizaciones' })).toHaveAttribute('href', '/soluciones/automatizaciones');
    // No tags and no technology lists: the only list items are the solution pills.
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Sistemas de gestión', 'Automatizaciones']);

    const visit = screen.getByRole('link', { name: `Visitar Taller ${newTab}` });
    expect(visit).toHaveAttribute('href', 'https://www.taller.com.ar');
    expect(visit).toHaveAttribute('target', '_blank');
    expect(visit).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('switches projects from the list', async () => {
    const user = userEvent.setup();
    render(<PortfolioSection projects={[taller, erp]} title="Trabajos realizados" />);

    const tallerButton = screen.getByRole('button', { name: /^Taller/ });
    const erpButton = screen.getByRole('button', { name: /^ERP/ });
    expect(tallerButton).toHaveAttribute('aria-pressed', 'true');
    expect(erpButton).toHaveAttribute('aria-pressed', 'false');

    // Both buttons drive the one showcase.
    const showcaseId = tallerButton.getAttribute('aria-controls');
    expect(showcaseId).toBeTruthy();
    expect(erpButton).toHaveAttribute('aria-controls', showcaseId);
    const showcase = document.getElementById(showcaseId as string);
    expect(showcase).toContainElement(region('Captura de Taller en compu'));

    await user.click(erpButton);
    expect(erpButton).toHaveAttribute('aria-pressed', 'true');
    expect(tallerButton).toHaveAttribute('aria-pressed', 'false');
    expect(showcase).toContainElement(region('Captura de ERP en compu'));
    expect(region('Captura de ERP en celular')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Captura de Taller en compu' })).toBeNull();
    expect(screen.getByRole('heading', { level: 3, name: 'ERP' })).toBeInTheDocument();
  });

  it('counts the projects above the list when there are several', () => {
    const { container } = render(<PortfolioSection projects={[taller, erp]} title="Trabajos realizados" />);

    const count = screen.getByText('2 trabajos');
    expect(count).toHaveClass('portfolio__count');
    const list = screen.getByRole('group', { name: 'Elegí un trabajo' });
    expect(count.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('section')).toHaveClass('section', 'section--tint');
  });

  it('labels a single solution in the singular', () => {
    render(<ProjectShowcase project={erp} />);
    expect(screen.getByText('Solución')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sistemas de gestión' })).toHaveAttribute('href', '/soluciones/sistemas-de-gestion');
  });

  it('shows no count for a single project', () => {
    render(<PortfolioSection projects={[taller]} title="Trabajos realizados" />);
    expect(screen.queryByText(/trabajos$/)).toBeNull();
  });

  it('an internal system has no visit link and shows its name as the address', () => {
    render(<PortfolioSection projects={[erp]} title="Trabajos realizados" />);

    expect(screen.queryByRole('link', { name: /Visitar/ })).toBeNull();
    expect(addressBar('ERP').getByText('ERP')).toBeInTheDocument();
  });
});

describe('ProjectShowcase', () => {
  it('gives each screenshot the sizes of its frame', () => {
    render(<ProjectShowcase project={taller} />);

    const img = (name: string) => region(name).querySelector('img');
    expect(img('Captura de Taller en compu')).toHaveAttribute('sizes', '(min-width: 1024px) 640px, 100vw');
    expect(img('Captura de Taller en celular')).toHaveAttribute('sizes', '(min-width: 1024px) 200px, 45vw');
  });
});
