import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import type { Client } from '@/content/clients';
import { ClientsMarquee, logoHeight } from './clients-marquee';

// Test fixtures only.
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

describe('ClientsMarquee', () => {
  it('renders nothing without clients', () => {
    const { container } = render(<ClientsMarquee clients={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('titles the strip and names each logo once for screen readers', () => {
    render(<ClientsMarquee clients={[norte, sur]} />);

    const section = screen.getByRole('region', { name: 'clientes' });
    expect(within(section).getByRole('heading', { level: 2 })).toHaveAttribute('id', 'clientes-title');

    const named = within(section).getAllByRole('img');
    expect(named.map((img) => img.getAttribute('alt'))).toEqual(['Ferretería Norte', 'Taller Sur']);
    expect(named[0]).toHaveAttribute('width', '320');
    expect(named[0]).toHaveAttribute('height', '96');
  });

  it('repeats the logos into two equal halves, every copy hidden', () => {
    const { container } = render(<ClientsMarquee clients={[norte, sur]} />);

    const items = [...container.querySelectorAll('.clients__item')];
    // 18 per half at least: 2 logos repeated 9 times, twice.
    expect(items).toHaveLength(36);
    expect(items.slice(0, 2).every((li) => !li.hasAttribute('aria-hidden'))).toBe(true);
    expect(items.slice(2).every((li) => li.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(items.slice(2).every((li) => li.classList.contains('clients__item--copy'))).toBe(true);
    expect(items.slice(2).every((li) => li.querySelector('img')?.getAttribute('alt') === '')).toBe(true);
  });

  it('sizes each logo by area: a wide one lower, a square one taller', () => {
    expect(logoHeight(240, 240)).toBe(69);
    expect(logoHeight(720, 240)).toBe(40);
    const { container } = render(<ClientsMarquee clients={[norte]} />);
    const img = container.querySelector<HTMLElement>('.clients__logo');
    expect(img?.style.getPropertyValue('--logo-h')).toBe(`${logoHeight(320, 96)}px`);
  });

  it('keeps the speed per logo, whatever the count', () => {
    const { container } = render(<ClientsMarquee clients={[norte, sur]} />);
    const track = container.querySelector<HTMLElement>('.clients__track');
    expect(track?.style.animationDuration).toBe('81s');
  });
});
