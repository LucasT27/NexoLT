'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { navItems } from '@/content/site';
import { publishedProjects } from '@/content/projects';
import { solutionPath, solutions } from '@/content/solutions';
import { Logo } from './logo';

const PANEL_ID = 'menu-principal';
const SUBMENU_ID = 'submenu-soluciones';
const SCROLLED_AFTER = 24;

/**
 * A fragment on this page stays a plain anchor, so the URL (and its
 * ?problema=) is left as it is. A link to another page goes through
 * next/link: a client-side navigation that keeps the shared state (chosen
 * problem, modules, origin) instead of reloading the site.
 */
function HeaderLink({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  return href.startsWith('#') ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}

/** Pages that render the contact section themselves (id "contacto"). */
export function hasContactSection(pathname: string): boolean {
  return pathname === '/' || pathname === '/contacto' || pathname === '/proyectos' || pathname.startsWith('/soluciones/');
}

const overlayPaths: ReadonlySet<string> = new Set(['/', '/contacto', '/proyectos', ...solutions.map((s) => solutionPath(s.slug))]);

/**
 * Pages whose first block is a dark band: the header floats transparent over
 * it. Anywhere else (unknown paths included) it is solid, so the white logo
 * never lands on a white page.
 */
export function headerOverlaysPage(pathname: string): boolean {
  return overlayPaths.has(pathname);
}

export function SiteHeader({ showProjects = publishedProjects().length > 0 }: { showProjects?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const submenuButtonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // The section anchors live on the home; elsewhere they lead back to it.
  // Pages with their own contact section keep the contact link on the page.
  const onHome = pathname === '/';
  const overlays = headerOverlaysPage(pathname);
  const solid = !overlays || scrolled || open;
  const toSection = (hash: '#inicio' | '#servicios' | '#contacto') => (hash === '#inicio' ? (onHome ? hash : '/') : onHome ? hash : `/${hash}`);
  const contactHref = hasContactSection(pathname) ? '#contacto' : '/#contacto';

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SCROLLED_AFTER);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open && !submenuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      // One level per press: the submenu first, then the drawer.
      if (submenuOpen) {
        setSubmenuOpen(false);
        submenuButtonRef.current?.focus();
      } else {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (submenuOpen && !dropdownRef.current?.contains(event.target as Node)) setSubmenuOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, submenuOpen]);

  // Keyboard focus must not slip behind the opaque drawer: once it lands on
  // something outside the drawer (and not on the Menú button), close it.
  useEffect(() => {
    if (!open) return;
    function onFocusIn(event: FocusEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || menuButtonRef.current?.contains(target)) return;
      setOpen(false);
      setSubmenuOpen(false);
    }
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [open]);

  const close = () => {
    setOpen(false);
    setSubmenuOpen(false);
  };

  return (
    <>
      <header className="site-header on-dark" data-solid={solid}>
        <div className="site-header__inner shell">
          <HeaderLink className="site-header__brand" href={toSection('#inicio')} aria-label="SDT, inicio">
            <Logo />
          </HeaderLink>

          {/* Before the panel in the DOM so Tab moves from the button into the open menu. */}
          <button
            ref={menuButtonRef}
            type="button"
            className="site-header__menu"
            aria-label="Menú"
            aria-expanded={open}
            aria-controls={PANEL_ID}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={22} strokeWidth={1.75} aria-hidden="true" />}
          </button>

          <div ref={panelRef} id={PANEL_ID} className="site-header__panel" data-open={open}>
            <nav aria-label="Principal">
              <ul className="site-nav__list">
                {navItems(showProjects).map((item) =>
                  item.kind === 'solutions' ? (
                    <li key={item.label} ref={dropdownRef} className="site-nav__item site-nav__item--dropdown" data-open={submenuOpen}>
                      <button
                        ref={submenuButtonRef}
                        type="button"
                        className="site-nav__link site-nav__toggle"
                        aria-expanded={submenuOpen}
                        aria-controls={SUBMENU_ID}
                        onClick={() => setSubmenuOpen((value) => !value)}
                      >
                        {item.label}
                        <ChevronDown className="site-nav__chevron" size={16} strokeWidth={2} aria-hidden="true" />
                      </button>
                      <ul id={SUBMENU_ID} className="site-nav__submenu">
                        <li>
                          <HeaderLink className="site-nav__sublink" href={toSection('#servicios')} onClick={close}>
                            Todas las soluciones
                          </HeaderLink>
                        </li>
                        {solutions.map((solution) => (
                          <li key={solution.slug}>
                            <HeaderLink className="site-nav__sublink" href={solutionPath(solution.slug)} onClick={close}>
                              {solution.title}
                            </HeaderLink>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={item.href} className="site-nav__item">
                      <HeaderLink className="site-nav__link" href={item.href === '#contacto' ? contactHref : item.href === '/proyectos' ? item.href : toSection(item.href)} onClick={close}>
                        {item.label}
                      </HeaderLink>
                    </li>
                  )
                )}
              </ul>
            </nav>
          </div>
        </div>
        <div className="site-header__scrim" data-open={open} aria-hidden="true" onClick={close} />
      </header>
      {overlays ? null : <div className="site-header__spacer" aria-hidden="true" />}
    </>
  );
}
