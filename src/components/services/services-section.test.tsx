import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { getProblem } from '@/content/problems';
import { solutions } from '@/content/solutions';
import { ServicesSection } from './services-section';

describe('ServicesSection', () => {
  it('is the #servicios landmark, named by its heading', () => {
    render(<ServicesSection />);
    const section = screen.getByRole('region', { name: 'Qué se puede resolver' });
    expect(section).toHaveAttribute('id', 'servicios');
    expect(within(section).getByRole('heading', { level: 2, name: 'Qué se puede resolver' })).toHaveAttribute(
      'id',
      'servicios-title'
    );
  });

  it('links each of the four solutions with its problems', () => {
    render(<ServicesSection />);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Sistemas de gestión', '/soluciones/sistemas-de-gestion'],
      ['Integraciones', '/soluciones/integraciones'],
      ['Webs y tiendas', '/soluciones/webs-y-tiendas'],
      ['Automatizaciones', '/soluciones/automatizaciones']
    ]);

    // The title is the link: each link sits in its own h3, and nothing else does.
    for (const link of links) {
      const heading = screen.getByRole('heading', { level: 3, name: link.textContent ?? '' });
      expect(heading).toContainElement(link);
      expect(heading.textContent).toBe(link.textContent);
    }

    expect(within(screen.getByRole('list', { name: 'Sistemas de gestión' })).getByText('El stock nunca coincide')).toBeInTheDocument();

    // Every solution lists its own problems, in the visitor's words.
    for (const solution of solutions) {
      const problems = screen.getByRole('list', { name: solution.title });
      expect(within(problems).getAllByRole('listitem').map((item) => item.textContent)).toEqual(
        solution.problemIds.map((id) => getProblem(id).phrase)
      );
    }
  });
});
