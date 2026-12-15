'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { navItems } from '@/content/site';
import { Logo } from './logo';

const PANEL_ID = 'menu-principal';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // On the home, plain fragments keep the current URL (and its ?problema=)
  // intact; anywhere else the anchors lead back to the home sections.
  const onHome = pathname === '/';
  const toSection = (hash: string) => (onHome ? hash : `/${hash}`);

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
        <a className="site-header__brand" href={onHome ? '#inicio' : '/'} aria-label="NexoLT, inicio">
          <Logo />
        </a>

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
              {navItems.map((item) => (
                <li key={item.href}>
                  <a className="site-nav__link" href={toSection(item.href)} onClick={close}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a className="btn btn--primary site-header__cta" href={toSection('#contacto')} onClick={close}>
            Contá tu problema
          </a>
        </div>
      </div>
    </header>
  );
}
