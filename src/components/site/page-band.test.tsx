import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageBand } from './page-band';

describe('PageBand', () => {
  it('titles the page with one h1, its kicker and intro', () => {
    render(<PageBand headingId="page-title" title="Contacto" kicker="contacto" intro="Contá qué se traba." />);
    const h1 = screen.getByRole('heading', { level: 1, name: 'Contacto' });
    expect(h1).toHaveAttribute('id', 'page-title');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('contacto')).toBeInTheDocument();
    expect(screen.getByText('Contá qué se traba.')).toBeInTheDocument();
  });

  it('draws the photo behind the title only when given, eagerly', () => {
    const { container, rerender } = render(<PageBand headingId="t" title="Contacto" />);
    expect(container.querySelector('img')).toBeNull();

    rerender(<PageBand headingId="t" title="Contacto" photo="/photos/hero-1.jpg" />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('fetchpriority', 'high');
  });
});
