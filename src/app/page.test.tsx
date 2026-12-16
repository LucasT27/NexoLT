import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProblemProvider } from '@/lib/problem-state';
import HomePage from './page';

describe('HomePage', () => {
  it('says who reads the inquiry in exactly two places: in the about section and closing the contact section', () => {
    const { container } = render(
      <ProblemProvider>
        <HomePage />
      </ProblemProvider>
    );
    const mentions = screen.getAllByText(/misma persona/);
    expect(mentions).toHaveLength(2);
    expect(container.querySelector('#que-hace')).toContainElement(mentions[0]);
    expect(container.querySelector('#contacto')).toContainElement(mentions[1]);
  });

  it('orders the home sections', () => {
    // Launch state: no published project, no client and no WhatsApp number,
    // so the portfolio and the logos are absent.
    const { container } = render(
      <ProblemProvider>
        <HomePage />
      </ProblemProvider>
    );
    const ids = Array.from(container.querySelectorAll(':scope > section'), (section) => section.id);
    expect(ids).toEqual(['inicio', 'que-hace', 'servicios', 'contacto']);
    expect(container.querySelector('#problemas')).toBeNull();
    expect(screen.queryByText('Dudas antes de escribir')).toBeNull();
    expect(container.querySelector('#clientes')).toBeNull();
    expect(screen.queryByText('Escribir por WhatsApp')).toBeNull();
  });

  it('shows no portfolio while no project is published', () => {
    const { container } = render(
      <ProblemProvider>
        <HomePage />
      </ProblemProvider>
    );
    expect(container.querySelector('#proyectos')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Proyectos' })).toBeNull();
  });
});
