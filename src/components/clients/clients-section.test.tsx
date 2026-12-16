import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import type { Client } from '@/content/clients';
import { ClientsSection } from './clients-section';

// Test fixtures only: the real catalog ships empty (src/content/clients.ts).
const norte: Client = {
  name: 'Ferretería Norte',
  logo: { src: '/clients/norte.png', width: 320, height: 96 },
  published: true
};

const sur: Client = {
  name: 'Taller Sur',
  logo: { src: '/clients/sur.png', width: 240, height: 120 },
  published: true
};

describe('ClientsSection', () => {
  it('renders nothing without published clients', () => {
    const { container } = render(<ClientsSection clients={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('titles the band and lists each logo by name', () => {
    render(<ClientsSection clients={[norte, sur]} />);

    const section = screen.getByRole('region', { name: 'Empresas que trabajan con sistemas de SDT' });
    expect(section).toHaveAttribute('id', 'clientes');
    expect(
      within(section).getByRole('heading', { level: 2, name: 'Empresas que trabajan con sistemas de SDT' })
    ).toHaveAttribute('id', 'clientes-title');
    expect(
      within(section).getByText('Negocios que usan todos los días un sistema armado a su medida.')
    ).toBeInTheDocument();

    const logos = within(section).getAllByRole('img');
    expect(logos.map((img) => img.getAttribute('alt'))).toEqual(['Ferretería Norte', 'Taller Sur']);
    expect(logos[0]).toHaveAttribute('width', '320');
    expect(logos[0]).toHaveAttribute('height', '96');
    expect(logos[0]).toHaveAttribute('loading', 'lazy');
  });

  it('closes the grid with a call to write', () => {
    render(<ClientsSection clients={[norte]} />);

    const section = screen.getByRole('region', { name: 'Empresas que trabajan con sistemas de SDT' });
    expect(within(section).getByText('¿Tu negocio necesita su propio sistema?')).toBeInTheDocument();
    expect(within(section).getByRole('link', { name: 'Contá tu caso' })).toHaveAttribute('href', '#contacto');
  });
});
