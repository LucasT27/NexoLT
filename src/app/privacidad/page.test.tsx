import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AAIP_LEGEND } from '@/content/legal';
import PrivacidadPage, { metadata } from './page';

describe('/privacidad', () => {
  it('covers what Ley 25.326 art. 6 asks the notice to say', () => {
    render(<PrivacidadPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacidad' })).toBeInTheDocument();
    const sections = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(sections).toEqual([
      'Quién es responsable',
      'Qué datos se piden',
      'Para qué se usan',
      'Quién más los recibe',
      'Cuánto tiempo se guardan',
      'Tus derechos',
      'Cookies'
    ]);
    expect(screen.getByText(/Formspree, Inc\., un servicio de Estados Unidos/)).toBeInTheDocument();
    expect(screen.getByText(AAIP_LEGEND)).toBeInTheDocument();
  });

  it('has its own canonical', () => {
    expect(metadata.alternates?.canonical).toBe('/privacidad');
  });
});
