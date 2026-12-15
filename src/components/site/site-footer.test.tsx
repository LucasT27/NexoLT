import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('links home through the SDT logo, named SDT', () => {
    render(<SiteFooter />);
    const home = screen.getByRole('link', { name: 'SDT, inicio' });
    expect(home).toHaveAttribute('href', '/');
    const logo = screen.getByRole('img', { name: 'SDT' });
    expect(home).toContainElement(logo);
    expect(logo).toHaveAttribute('src', '/brand/sdt-logo.svg');
  });

  it('never names the previous brand', () => {
    const { container } = render(<SiteFooter />);
    expect(container.textContent).not.toMatch(/nexo/i);
    for (const element of container.querySelectorAll('[aria-label], [alt]')) {
      expect(`${element.getAttribute('aria-label') ?? ''} ${element.getAttribute('alt') ?? ''}`).not.toMatch(/nexo/i);
    }
  });
});
