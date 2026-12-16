import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import type { Project } from '@/content/projects';
import { ProjectShowcase } from './project-showcase';

// Test fixtures only.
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

describe('ProjectShowcase', () => {
  it('shows the story: rubro, name, problem, solution, solution types and the visit link', () => {
    render(<ProjectShowcase project={taller} />);

    expect(region('Captura de Taller en compu')).toBeInTheDocument();
    expect(region('Captura de Taller en celular')).toBeInTheDocument();
    expect(addressBar('Taller').getByText('taller.com.ar')).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 3, name: 'Taller' })).toBeInTheDocument();
    expect(screen.getByText('Taller mecánico')).toBeInTheDocument();
    expect(screen.getByText('Problema')).toBeInTheDocument();
    expect(screen.getByText('Los turnos se anotaban en papel y se perdían.')).toBeInTheDocument();
    expect(screen.getByText('Solución')).toBeInTheDocument();
    expect(screen.getByText('Los turnos y los trabajos quedaron en un solo lugar, con su estado.')).toBeInTheDocument();
    expect(screen.getByText('Tipos de solución')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sistemas de gestión' })).toHaveAttribute('href', '/soluciones/sistemas-de-gestion');
    expect(screen.getByRole('link', { name: 'Automatizaciones' })).toHaveAttribute('href', '/soluciones/automatizaciones');
    // No tags and no technology lists: the only list items are the solution pills.
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Sistemas de gestión', 'Automatizaciones']);

    const visit = screen.getByRole('link', { name: `Visitar Taller ${newTab}` });
    expect(visit).toHaveAttribute('href', 'https://www.taller.com.ar');
    expect(visit).toHaveAttribute('target', '_blank');
    expect(visit).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders the heading at the level it is given', () => {
    render(<ProjectShowcase project={taller} headingLevel="h2" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Taller' })).toBeInTheDocument();
  });

  it('labels a single solution in the singular', () => {
    render(<ProjectShowcase project={erp} />);
    expect(screen.getByText('Tipo de solución')).toBeInTheDocument();
  });

  it('a project without url has no visit link and shows its name as the address', () => {
    render(<ProjectShowcase project={erp} />);
    expect(screen.queryByRole('link', { name: /Visitar/ })).toBeNull();
    expect(addressBar('ERP').getByText('ERP')).toBeInTheDocument();
  });

  it('without a phone screenshot shows the browser alone', () => {
    const { container } = render(<ProjectShowcase project={{ ...erp, screenshots: { desktop: erp.screenshots.desktop } }} />);
    expect(region('Captura de ERP en compu')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Captura de ERP en celular' })).toBeNull();
    expect(container.querySelector('.phone-frame')).toBeNull();
  });

  it('gives each screenshot the sizes of its frame', () => {
    render(<ProjectShowcase project={taller} />);

    const img = (name: string) => region(name).querySelector('img');
    expect(img('Captura de Taller en compu')).toHaveAttribute('sizes', '(min-width: 1024px) 640px, 100vw');
    expect(img('Captura de Taller en celular')).toHaveAttribute('sizes', '(min-width: 1024px) 200px, 45vw');
  });
});
