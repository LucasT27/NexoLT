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
  it('renders nothing without clients', () => {
    const { container } = render(<ClientsSection clients={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('names each logo', () => {
    render(<ClientsSection clients={[norte, sur]} />);

    const section = screen.getByRole('region', { name: 'Con quiénes se trabajó' });
    expect(section).toHaveAttribute('id', 'clientes');
    expect(within(section).getByRole('heading', { level: 2, name: 'Con quiénes se trabajó' })).toHaveAttribute(
      'id',
      'clientes-title'
    );

    const items = within(within(section).getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    const logos = within(section).getAllByRole('img');
    expect(logos.map((img) => img.getAttribute('alt'))).toEqual(['Ferretería Norte', 'Taller Sur']);
    expect(logos[0]).toHaveAttribute('width', '320');
    expect(logos[0]).toHaveAttribute('height', '96');
    expect(logos[0]).toHaveAttribute('loading', 'lazy');
  });
});
