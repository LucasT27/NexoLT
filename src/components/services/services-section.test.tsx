import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { getModule, modules } from '@/content/modules';
import { solutions } from '@/content/solutions';
import { ServicesSection } from './services-section';

describe('ServicesSection', () => {
  it('shows the four solutions as photo cards that lead to their pages', () => {
    render(<ServicesSection />);
    const section = screen.getByRole('region', { name: 'Soluciones' });
    expect(section).toHaveAttribute('id', 'servicios');
    expect(within(section).getByRole('heading', { level: 2, name: 'Soluciones' })).toHaveAttribute('id', 'servicios-title');

    for (const solution of solutions) {
      expect(within(section).getByRole('heading', { level: 3, name: solution.title })).toBeInTheDocument();
      expect(within(section).getByText(solution.tagline)).toBeInTheDocument();
      expect(within(section).getByRole('link', { name: `Ver más sobre ${solution.title.toLowerCase()}` })).toHaveAttribute(
        'href',
        `/soluciones/${solution.slug}`
      );
    }
  });

  it('lists every module with its summary under "Algunos ejemplos de lo que se puede armar"', () => {
    const { container } = render(<ServicesSection />);
    const title = screen.getByRole('heading', { level: 3, name: 'Algunos ejemplos de lo que se puede armar' });
    const block = title.parentElement as HTMLElement;
    const labels = within(block).getAllByRole('heading', { level: 4 });
    expect(labels.map((h) => h.textContent)).toEqual(modules.map((m) => m.label));
    expect(within(block).getByText(getModule('stock').summary)).toBeInTheDocument();
    expect(container.querySelectorAll('.module-grid > li')).toHaveLength(14);
  });

  it('keeps the process anchor for /implementacion inside the services', () => {
    const { container } = render(<ServicesSection />);
    const anchor = container.querySelector('#servicios #proceso');
    expect(anchor).not.toBeNull();
    expect(within(anchor as HTMLElement).getByRole('heading', { level: 3, name: 'Cómo se trabaja' })).toBeInTheDocument();
  });
});
