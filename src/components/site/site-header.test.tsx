import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { SiteHeader } from './site-header';

vi.mock('next/navigation', () => ({ usePathname: vi.fn(() => '/') }));

const navLinks = [
  ['Problemas', 'problemas'],
  ['A medida', 'a-medida'],
  ['Proceso', 'proceso'],
  ['Rubros', 'rubros']
] as const;

describe('SiteHeader', () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue('/');
  });

  it('shows anchor navigation and the primary action', () => {
    render(<SiteHeader />);
    for (const [name, anchor] of navLinks) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', `#${anchor}`);
    }
    expect(screen.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '#contacto');
  });

  it('points the anchors back to the home when rendered on another page', () => {
    vi.mocked(usePathname).mockReturnValue('/otra');
    render(<SiteHeader />);
    for (const [name, anchor] of navLinks) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', `/#${anchor}`);
    }
    expect(screen.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '/#contacto');
    expect(screen.getByRole('link', { name: 'SDT, inicio' })).toHaveAttribute('href', '/');
  });

  it('brands the home link with the SDT logo file, named SDT', () => {
    render(<SiteHeader />);
    const home = screen.getByRole('link', { name: 'SDT, inicio' });
    expect(home).toHaveAttribute('href', '#inicio');
    const logo = screen.getByRole('img', { name: 'SDT' });
    expect(home).toContainElement(logo);
    expect(logo).toHaveAttribute('src', '/brand/sdt-logo.svg');
  });

  it('on /contacto keeps the action on the page, which holds the form', () => {
    vi.mocked(usePathname).mockReturnValue('/contacto');
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '#contacto');
    for (const [name, anchor] of navLinks) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', `/#${anchor}`);
    }
  });

  it('mobile menu button toggles aria-expanded', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const button = screen.getByRole('button', { name: /menú/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the mobile menu on Escape and on link click', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const button = screen.getByRole('button', { name: /menú/i });

    await user.click(button);
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await user.click(button);
    await user.click(screen.getByRole('link', { name: 'Proceso' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
