'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { navItems } from '@/content/site';
import { publishedProjects } from '@/content/projects';
import { Logo } from './logo';

const PANEL_ID = 'menu-principal';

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
  return pathname === '/' || pathname === '/contacto' || pathname.startsWith('/soluciones/');
}

export function SiteHeader({ showProjects = publishedProjects().length > 0 }: { showProjects?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // The section anchors live on the home; elsewhere they lead back to it.
  // Pages with their own contact section keep both contact links on the page.
  const onHome = pathname === '/';
  const toSection = (hash: string) => (onHome ? hash : `/${hash}`);
  const contactHref = hasContactSection(pathname) ? '#contacto' : '/#contacto';

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuButtonRef.current?.focus();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="site-header__inner shell">
        <HeaderLink className="site-header__brand" href={onHome ? '#inicio' : '/'} aria-label="SDT, inicio">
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
          {open ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
        </button>

        <div id={PANEL_ID} className="site-header__panel" data-open={open}>
          <nav aria-label="Principal">
            <ul className="site-nav__list">
              {navItems(showProjects).map((item) => (
                <li key={item.href}>
                  <HeaderLink className="site-nav__link" href={item.href === '#contacto' ? contactHref : toSection(item.href)} onClick={close}>
                    {item.label}
                  </HeaderLink>
                </li>
              ))}
            </ul>
          </nav>
          <HeaderLink className="btn btn--primary site-header__cta" href={contactHref} onClick={close}>
            Contá tu problema
          </HeaderLink>
        </div>
      </div>
    </header>
  );
}
