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
  summary: 'Turnos y órdenes de trabajo en un solo lugar.',
  tags: ['Turnos', 'Órdenes de trabajo'],
  solutions: ['sistemas-de-gestion'],
  screenshots: shots('taller'),
  published: true
};

const erp: Project = {
  slug: 'erp',
  name: 'ERP',
  rubro: 'Distribuidora',
  summary: 'Stock, ventas y caja conectados.',
  tags: ['Stock', 'Ventas', 'Caja'],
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
    const { container } = render(<PortfolioSection projects={[]} title="Proyectos" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows one project without a list', () => {
    const { container } = render(
      <PortfolioSection projects={[taller]} title="Proyectos" intro="Trabajos entregados, con el permiso de cada cliente." />
    );

    const section = screen.getByRole('region', { name: 'Proyectos' });
    expect(section).toHaveAttribute('id', 'proyectos');
    expect(screen.getByRole('heading', { level: 2, name: 'Proyectos' })).toHaveAttribute('id', 'proyectos-title');
    expect(container.querySelectorAll('[aria-pressed]')).toHaveLength(0);

    expect(region('Captura de Taller en compu')).toBeInTheDocument();
    expect(region('Captura de Taller en celular')).toBeInTheDocument();
    expect(addressBar('Taller').getByText('taller.com.ar')).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3, name: 'Taller' })).toBeInTheDocument();
    expect(screen.getByText('Taller mecánico')).toBeInTheDocument();
    expect(screen.getByText('Turnos y órdenes de trabajo en un solo lugar.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Turnos', 'Órdenes de trabajo']);

    const visit = screen.getByRole('link', { name: `Visitar Taller ${newTab}` });
    expect(visit).toHaveAttribute('href', 'https://www.taller.com.ar');
    expect(visit).toHaveAttribute('target', '_blank');
    expect(visit).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('switches projects from the list', async () => {
    const user = userEvent.setup();
    render(<PortfolioSection projects={[taller, erp]} title="Proyectos" />);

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

  it('an internal system has no visit link and shows its name as the address', () => {
    render(<PortfolioSection projects={[erp]} title="Proyectos" />);

    expect(screen.queryByRole('link', { name: /Visitar/ })).toBeNull();
    expect(addressBar('ERP').getByText('ERP')).toBeInTheDocument();
  });
});

describe('ProjectShowcase', () => {
  it('the hero variant captions the frames with name and rubro, and nothing else', () => {
    render(<ProjectShowcase project={taller} variant="hero" />);

    expect(screen.getByRole('figure')).toContainElement(screen.getByText('Taller · Taller mecánico'));
    expect(screen.getByText('Taller · Taller mecánico').tagName).toBe('FIGCAPTION');
    expect(region('Captura de Taller en compu')).toBeInTheDocument();
    expect(region('Captura de Taller en celular')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('gives each screenshot the sizes of its frame', () => {
    render(<ProjectShowcase project={taller} variant="portfolio" />);

    const img = (name: string) => region(name).querySelector('img');
    expect(img('Captura de Taller en compu')).toHaveAttribute('sizes', '(min-width: 1024px) 640px, 100vw');
    expect(img('Captura de Taller en celular')).toHaveAttribute('sizes', '(min-width: 1024px) 200px, 45vw');
  });

  it('gives the hero screenshots their own, narrower sizes', () => {
    render(<ProjectShowcase project={taller} variant="hero" />);

    const img = (name: string) => region(name).querySelector('img');
    expect(img('Captura de Taller en compu')).toHaveAttribute('sizes', '(min-width: 1024px) 520px, (min-width: 768px) 560px, 100vw');
    expect(img('Captura de Taller en celular')).toHaveAttribute('sizes', '(min-width: 768px) 160px, 120px');
  });
});
