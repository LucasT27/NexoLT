import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { SiteHeader, hasContactSection } from './site-header';

vi.mock('next/navigation', () => ({ usePathname: vi.fn(() => '/') }));

const navLinks = [
  ['Servicios', 'servicios'],
  ['Proceso', 'proceso'],
  ['Contacto', 'contacto']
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

  it('on /contacto keeps the contact action and item on the page, which holds the form', () => {
    vi.mocked(usePathname).mockReturnValue('/contacto');
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '#contacto');
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '#contacto');
    expect(screen.getByRole('link', { name: 'Servicios' })).toHaveAttribute('href', '/#servicios');
    expect(screen.getByRole('link', { name: 'Proceso' })).toHaveAttribute('href', '/#proceso');
  });

  it('hides Proyectos until a project is published', () => {
    const names = () =>
      screen.getAllByRole('link', { name: /^(Servicios|Proyectos|Proceso|Contacto)$/ }).map((a) => a.textContent);
    const { unmount } = render(<SiteHeader />);
    expect(names()).toEqual(['Servicios', 'Proceso', 'Contacto']);
    unmount();
    render(<SiteHeader showProjects />);
    expect(names()).toEqual(['Servicios', 'Proyectos', 'Proceso', 'Contacto']);
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '#proyectos');
  });

  it('keeps the contact action on a solution page', () => {
    vi.mocked(usePathname).mockReturnValue('/soluciones/integraciones');
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Contá tu problema' })).toHaveAttribute('href', '#contacto');
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '#contacto');
    expect(screen.getByRole('link', { name: 'Servicios' })).toHaveAttribute('href', '/#servicios');
  });

  it('knows which pages hold the contact section', () => {
    expect(hasContactSection('/')).toBe(true);
    expect(hasContactSection('/contacto')).toBe(true);
    expect(hasContactSection('/soluciones/webs-y-tiendas')).toBe(true);
    expect(hasContactSection('/otra')).toBe(false);
    expect(hasContactSection('/soluciones')).toBe(false);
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
