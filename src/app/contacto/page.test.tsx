import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProblemProvider } from '@/lib/problem-state';
import ContactoPage from './page';

describe('/contacto', () => {
  it('opens with a band and the form, under one h1', () => {
    const { container } = render(
      <ProblemProvider>
        <ContactoPage />
      </ProblemProvider>
    );
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent('Contacto');
    expect(h1s[0]).toHaveAttribute('id', 'contacto-page-title');
    expect(container.querySelector('#contacto')).toHaveAttribute('aria-labelledby', 'contacto-page-title');
    expect(screen.getByRole('button', { name: 'Enviar consulta' })).toBeInTheDocument();
  });
});
