import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AboutSection } from './about-section';

describe('AboutSection', () => {
  it('says what SDT does and its three points', () => {
    const { container } = render(<AboutSection />);
    expect(container.querySelector('section')).toHaveAttribute('id', 'que-hace');
    expect(screen.getByRole('heading', { level: 2, name: 'Qué hace SDT' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Desarrollo de software a la medida de cada proyecto');
    expect(screen.getByText(/^SDT desarrolla soluciones IT a medida/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Análisis a medida',
      'Entregas por etapas',
      'Soporte continuo'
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
