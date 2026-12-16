import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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

  it('lists the solutions, and Proyectos only when one is published', () => {
    const { unmount } = render(<SiteFooter showProjects={false} />);
    let nav = screen.getByRole('navigation', { name: 'Soluciones' });
    expect(solutions).toHaveLength(4);
    for (const solution of solutions) {
      expect(within(nav).getByRole('link', { name: solution.title })).toHaveAttribute('href', solutionPath(solution.slug));
    }
    expect(screen.queryByRole('link', { name: 'Proyectos' })).not.toBeInTheDocument();
    unmount();
    render(<SiteFooter showProjects />);
    nav = screen.getByRole('navigation', { name: 'Soluciones' });
    expect(within(nav).getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '/proyectos');
  });

  it('lists the ways to get in touch', () => {
    const { unmount } = render(<SiteFooter whatsapp={null} />);
    let nav = screen.getByRole('navigation', { name: 'Contacto' });
    expect(within(nav).getByRole('link', { name: 'Formulario de contacto' })).toHaveAttribute('href', '/contacto');
    for (const label of ['LinkedIn', 'Instagram']) {
      const link = within(nav).getByRole('link', { name: `${label} (se abre en una pestaña nueva)` });
      expect(link).toHaveAttribute('target', '_blank');
    }
    expect(within(nav).queryByRole('link', { name: /WhatsApp/ })).not.toBeInTheDocument();
    unmount();
    render(<SiteFooter whatsapp="https://wa.me/5491100000000" />);
    nav = screen.getByRole('navigation', { name: 'Contacto' });
    expect(within(nav).getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/5491100000000');
  });

  it('closes with the slogan, a call to write and the copyright line', () => {
    render(<SiteFooter />);
    expect(screen.getByText('¿Algo se traba en tu negocio?')).toBeInTheDocument();
    expect(screen.getByText('Si tiene solución, no es un problema.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contá qué te pasa' })).toHaveAttribute('href', '/contacto');
    expect(screen.getByText(`© ${new Date().getFullYear()} SDT. Todos los derechos reservados.`)).toBeInTheDocument();
  });
});
