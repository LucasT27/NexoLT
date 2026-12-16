import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SectionHeading } from './section-heading';

describe('SectionHeading', () => {
  it('is the title and its intro, with no tag beside or above it', () => {
    const { container } = render(<SectionHeading id="demo-title" title="Título de prueba" intro="Bajada de prueba." />);
    expect(screen.getByRole('heading', { level: 2, name: 'Título de prueba' })).toHaveAttribute('id', 'demo-title');
    expect(screen.getByText('Bajada de prueba.')).toBeInTheDocument();
    // Nothing else is printed: no technical label hanging off the title.
    expect(container.textContent).toBe('Título de pruebaBajada de prueba.');
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('section-heading__title');
  });

  it('renders the intro only when given', () => {
    const { container } = render(<SectionHeading id="demo-title" title="Solo título" />);
    expect(container.querySelector('.section-heading__intro')).toBeNull();
  });

  it('renders the title as the h1 when the section is the page', () => {
    render(<SectionHeading id="demo-title" level={1} title="Título de prueba" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Título de prueba' })).toBeInTheDocument();
  });
});
