import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { solutions, solutionPath } from '@/content/solutions';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('links home through the SDT logo, named SDT', () => {
    render(<SiteFooter />);
    const home = screen.getByRole('link', { name: 'SDT, inicio' });
    expect(home).toHaveAttribute('href', '/');
    const logo = screen.getByRole('img', { name: 'SDT' });
    expect(home).toContainElement(logo);
    expect(logo).toHaveAttribute('src', '/brand/sdt-logo.svg');
  });

  it('never names the previous brand', () => {
    const { container } = render(<SiteFooter />);
    expect(container.textContent).not.toMatch(/nexo/i);
    for (const element of container.querySelectorAll('[aria-label], [alt]')) {
      expect(`${element.getAttribute('aria-label') ?? ''} ${element.getAttribute('alt') ?? ''}`).not.toMatch(/nexo/i);
    }
  });

  it('lists the four solution pages', () => {
    render(<SiteFooter />);
    expect(solutions).toHaveLength(4);
    for (const solution of solutions) {
      expect(screen.getByRole('link', { name: solution.title })).toHaveAttribute('href', solutionPath(solution.slug));
    }
    expect(screen.getByText('Servicios')).toBeInTheDocument();
  });

  it('hides Proyectos until a project is published', () => {
    const { unmount } = render(<SiteFooter />);
    expect(screen.queryByRole('link', { name: 'Proyectos' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '/contacto');
    unmount();
    render(<SiteFooter showProjects />);
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '/#proyectos');
  });

  it('names the second nav after what it holds', () => {
    const { unmount } = render(<SiteFooter showProjects={false} />);
    expect(screen.getByRole('navigation', { name: 'Contacto y redes' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Proyectos, contacto y redes' })).not.toBeInTheDocument();
    unmount();
    render(<SiteFooter showProjects />);
    const nav = screen.getByRole('navigation', { name: 'Proyectos, contacto y redes' });
    expect(nav).toContainElement(screen.getByRole('link', { name: 'Proyectos' }));
    expect(screen.queryByRole('navigation', { name: 'Contacto y redes' })).not.toBeInTheDocument();
  });
});
