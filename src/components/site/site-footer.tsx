import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { slogan, socialLinks } from '@/content/site';
import { solutionPath, solutions } from '@/content/solutions';
import { publishedProjects } from '@/content/projects';
import { Logo } from './logo';

export function SiteFooter({ showProjects = publishedProjects().length > 0 }: { showProjects?: boolean }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner shell">
        <div className="site-footer__brand">
          <Link href="/" aria-label="SDT, inicio">
            <Logo />
          </Link>
          <p className="site-footer__slogan">{slogan}</p>
        </div>

        <nav className="site-footer__services" aria-labelledby="footer-servicios">
          <p id="footer-servicios" className="group-label">
            Servicios
          </p>
          <ul className="site-footer__links site-footer__links--stacked">
            {solutions.map((solution) => (
              <li key={solution.slug}>
                <Link href={solutionPath(solution.slug)}>{solution.title}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={showProjects ? 'Proyectos, contacto y redes' : 'Contacto y redes'}>
          <ul className="site-footer__links">
            {showProjects && (
              <li>
                <Link href="/#proyectos">Proyectos</Link>
              </li>
            )}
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
