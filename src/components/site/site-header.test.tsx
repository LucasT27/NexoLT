import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePathname } from 'next/navigation';
import { navItems } from '@/content/site';
import { SiteHeader, hasContactSection, headerOverlaysPage } from './site-header';

vi.mock('next/navigation', () => ({ usePathname: vi.fn(() => '/') }));

describe('SiteHeader', () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue('/');
    window.scrollY = 0;
  });

  it('lists Inicio, Soluciones and Contacto, plus Proyectos when one is published', () => {
    expect(navItems(false).map((i) => i.label)).toEqual(['Inicio', 'Soluciones', 'Contacto']);
    expect(navItems(true).map((i) => i.label)).toEqual(['Inicio', 'Soluciones', 'Proyectos', 'Contacto']);
  });

  it('links to the home sections on the home, and back to the home elsewhere', () => {
    const { unmount } = render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '#inicio');
    expect(screen.queryByRole('link', { name: 'Servicios' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Todas las soluciones' })).toHaveAttribute('href', '#servicios');
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '#contacto');
    expect(screen.getByRole('link', { name: 'SDT, inicio' })).toHaveAttribute('href', '#inicio');
    unmount();

    vi.mocked(usePathname).mockReturnValue('/otra');
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Todas las soluciones' })).toHaveAttribute('href', '/#servicios');
    expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '/#contacto');
    expect(screen.getByRole('link', { name: 'SDT, inicio' })).toHaveAttribute('href', '/');
  });

  it('shows Proyectos only when one is published', () => {
    const { unmount } = render(<SiteHeader showProjects={false} />);
    expect(screen.queryByRole('link', { name: 'Proyectos' })).toBeNull();
    unmount();
    render(<SiteHeader showProjects />);
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('href', '/proyectos');
  });

  it('on /contacto and solution pages keeps the contact item on the page, which holds the form', () => {
    for (const path of ['/contacto', '/soluciones/integraciones']) {
      vi.mocked(usePathname).mockReturnValue(path);
      const { unmount } = render(<SiteHeader />);
      expect(screen.getByRole('link', { name: 'Contacto' })).toHaveAttribute('href', '#contacto');
      expect(screen.getByRole('link', { name: 'Todas las soluciones' })).toHaveAttribute('href', '/#servicios');
      unmount();
    }
  });

  it('brands the home link with the SDT logo file, named SDT, and leaves the id "top" to the body', () => {
    const { container } = render(<SiteHeader />);
    const home = screen.getByRole('link', { name: 'SDT, inicio' });
    expect(home).toHaveAttribute('href', '#inicio');
    const logo = screen.getByRole('img', { name: 'SDT' });
    expect(home).toContainElement(logo);
    expect(logo).toHaveAttribute('src', '/brand/sdt-logo.svg');
    // #top lives on <body> (layout.tsx): scrolling a fixed header into view does nothing.
    expect(container.querySelector('header')).not.toHaveAttribute('id');
  });

  it('has no call-to-action button in the header', () => {
    render(<SiteHeader />);
    expect(screen.queryByRole('link', { name: 'Contá qué te pasa' })).toBeNull();
  });

  it('knows which pages hold the contact section', () => {
    expect(hasContactSection('/')).toBe(true);
    expect(hasContactSection('/contacto')).toBe(true);
    expect(hasContactSection('/proyectos')).toBe(true);
    expect(hasContactSection('/soluciones/webs-y-tiendas')).toBe(true);
    expect(hasContactSection('/otra')).toBe(false);
    expect(hasContactSection('/soluciones')).toBe(false);
  });

  it('opens the Soluciones submenu with the four solution pages, and Escape closes it back on its button', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const button = screen.getByRole('button', { name: 'Soluciones' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const links = [
      ['Todas las soluciones', '#servicios'],
      ['Sistemas de gestión', '/soluciones/sistemas-de-gestion'],
      ['Integraciones', '/soluciones/integraciones'],
      ['Webs y tiendas', '/soluciones/webs-y-tiendas'],
      ['Automatizaciones', '/soluciones/automatizaciones']
    ] as const;
    for (const [name, href] of links) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
    screen.getByRole('link', { name: 'Integraciones' }).focus();
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  it('closes the submenu on a pointerdown outside and on following a link', async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const button = screen.getByRole('button', { name: 'Soluciones' });
    await user.click(button);
    await user.click(document.body);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    await user.click(screen.getByRole('link', { name: 'Integraciones' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('overlays only the pages that open with a dark band', () => {
    for (const path of ['/', '/contacto', '/proyectos', '/soluciones/integraciones']) expect(headerOverlaysPage(path)).toBe(true);
    for (const path of ['/soluciones/foo', '/soluciones', '/otra']) expect(headerOverlaysPage(path)).toBe(false);
  });

  it('turns solid after scrolling on the home, and is solid from the start elsewhere', () => {
    const { container, unmount } = render(<SiteHeader />);
    const header = container.querySelector('header');
    expect(header).toHaveAttribute('data-solid', 'false');
    expect(container.querySelector('.site-header__spacer')).toBeNull();
    window.scrollY = 100;
    fireEvent.scroll(window);
    expect(header).toHaveAttribute('data-solid', 'true');
    unmount();

    window.scrollY = 0;
    vi.mocked(usePathname).mockReturnValue('/otra');
    const other = render(<SiteHeader />);
    expect(other.container.querySelector('header')).toHaveAttribute('data-solid', 'true');
    expect(other.container.querySelector('.site-header__spacer')).not.toBeNull();
  });

  it('opens the drawer from the menu button, stays solid while open, and closes on Escape and on a link', async () => {
    const user = userEvent.setup();
    const { container } = render(<SiteHeader />);
    const header = container.querySelector('header');
    const button = screen.getByRole('button', { name: 'Menú' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(header).toHaveAttribute('data-solid', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(header).toHaveAttribute('data-solid', 'true');

    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
    expect(header).toHaveAttribute('data-solid', 'false');

    await user.click(button);
    await user.click(screen.getByRole('link', { name: 'Inicio' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the drawer when keyboard focus lands outside it, but not on the Menú button or inside the panel', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SiteHeader />
        <button type="button">Fuera</button>
      </>
    );
    const button = screen.getByRole('button', { name: 'Menú' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    act(() => screen.getByRole('link', { name: 'Inicio' }).focus());
    expect(button).toHaveAttribute('aria-expanded', 'true');
    act(() => button.focus());
    expect(button).toHaveAttribute('aria-expanded', 'true');
    act(() => screen.getByRole('button', { name: 'Fuera' }).focus());
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
