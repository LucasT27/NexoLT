import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { projects, type Project } from '@/content/projects';
import { ProjectsPage } from '@/components/portfolio/projects-page';
import { ProblemProvider } from '@/lib/problem-state';
import ProyectosPage, { metadata } from './page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  }
}));

// Test fixtures only.
const shots = (slug: string): Project['screenshots'] => ({
  desktop: { src: `/projects/${slug}/desktop.jpg`, width: 1440, height: 900 }
});
const make = (slug: string, name: string): Project => ({
  slug,
  name,
  rubro: `Rubro ${name}`,
  challenge: `Problema de ${name}.`,
  done: `Solución de ${name}.`,
  solutions: ['sistemas-de-gestion'],
  screenshots: shots(slug),
  published: true
});
const a = make('uno', 'Uno');
const b = make('dos', 'Dos');

describe('/proyectos', () => {
  it('shows every published project and none of the unpublished ones', () => {
    render(
      <ProblemProvider>
        <ProyectosPage />
      </ProblemProvider>
    );
    for (const project of projects) {
      const heading = screen.queryByRole('heading', { level: 2, name: project.name });
      if (project.published) expect(heading).toBeInTheDocument();
      else expect(heading).not.toBeInTheDocument();
    }
  });

  it('has its own metadata', () => {
    expect(metadata.title).toBe('Proyectos · SDT');
    expect(metadata.description).toBe('Sistemas en uso, mostrados con datos ficticios.');
    expect(metadata.alternates).toEqual({ canonical: '/proyectos' });
    expect(metadata.openGraph).toMatchObject({ url: '/proyectos', title: 'Proyectos · SDT' });
  });

  it('opens with the band, an index of pills and one block per project', () => {
    const { container } = render(<ProjectsPage projects={[a, b]} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Proyectos' })).toBeInTheDocument();

    const index = screen.getByRole('navigation', { name: 'Índice de proyectos' });
    expect(within(index).getByRole('link', { name: 'Uno' })).toHaveAttribute('href', '#uno');
    expect(within(index).getByRole('link', { name: 'Dos' })).toHaveAttribute('href', '#dos');

    const blocks = Array.from(container.querySelectorAll('article'));
    expect(blocks.map((block) => block.id)).toEqual(['uno', 'dos']);
    expect(blocks[0]).not.toHaveClass('projects__block--flip');
    expect(blocks[1]).toHaveClass('projects__block--flip');
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Uno', 'Dos']);
  });

  it('shows a project without a phone screenshot as the browser alone', () => {
    const { container } = render(<ProjectsPage projects={[a]} />);
    expect(screen.queryByRole('navigation', { name: 'Índice de proyectos' })).toBeNull();
    expect(container.querySelector('.phone-frame')).toBeNull();
    expect(container.querySelector('.showcase__devices--solo')).not.toBeNull();
  });
});
