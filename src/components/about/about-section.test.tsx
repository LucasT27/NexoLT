import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AboutSection } from './about-section';

describe('AboutSection', () => {
  it('says what SDT does and its three points', () => {
    const { container } = render(<AboutSection />);
    expect(container.querySelector('section')).toHaveAttribute('id', 'que-hace');
    expect(screen.getByRole('heading', { level: 2, name: 'Qué hace SDT' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Sistemas hechos a la medida de tu negocio');
    expect(screen.getByText(/^SDT diseña y construye sistemas, integraciones/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Una sola persona de punta a punta',
      'Entregado por etapas',
      'Se sigue ajustando con el uso'
    ]);
    // Spec: three points with a tick icon, decorative.
    const icons = container.querySelectorAll('.about__point svg');
    expect(icons).toHaveLength(3);
    icons.forEach((icon) => {
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toHaveClass('lucide-check');
    });
  });
});
