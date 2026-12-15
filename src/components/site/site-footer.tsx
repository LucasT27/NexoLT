import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { slogan, socialLinks } from '@/content/site';
import { Logo } from './logo';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner shell">
        <div className="site-footer__brand">
          <Link href="/" aria-label="NexoLT, inicio">
            <Logo />
          </Link>
          <p className="site-footer__slogan">{slogan}</p>
        </div>

        <nav aria-label="Contacto y redes">
          <ul className="site-footer__links">
            <li>
              <Link href="/contacto">Contacto</Link>
            </li>
            {socialLinks.map(([label, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="site-footer__meta">Soluciones IT a medida para negocios de Argentina.</p>
      </div>
    </footer>
  );
}
